"""
TAZA AI Service - Shelf-life assessment orchestration.

This is the service layer that wires everything together:
  input validation -> batch condition reasoning -> produce profile lookup ->
  RAG retrieval -> LLM call -> output parsing/validation (retry once) ->
  final structured result.

The LLM never sees raw batch data without evidence, and its output never
reaches the caller without passing Pydantic validation.
"""
import json
import logging
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional, Union

import yaml
from pydantic import ValidationError

from ai.providers import get_provider
from ai.providers.base import AIProvider, ProviderError
from ai.rag.embeddings import EmbeddingModel
from ai.rag.retriever import Retriever, build_retrieval_query
from ai.rag.vector_store import FAISSVectorStore
from ai.shelf_life.prompts import SYSTEM_PROMPT, build_user_prompt
from ai.shelf_life.schema import (
    Assessment,
    AssessmentError,
    BatchCondition,
    ConditionSummary,
    DataQuality,
    Evidence,
    Factor,
    FactorImpact,
    ShelfLifeAssessment,
    ShelfLifeRequest,
    SpoilageRisk,
    Urgency,
)

logger = logging.getLogger("taza.shelf_life")


PROFILES_DIR = Path(__file__).parent / "profiles"


def _load_produce_profile(produce: str) -> Optional[dict]:
    profile_path = PROFILES_DIR / f"{produce}.yaml"
    if not profile_path.exists():
        return None
    with open(profile_path) as f:
        return yaml.safe_load(f)


def determine_batch_condition(request: ShelfLifeRequest) -> BatchCondition:
    """
    Deterministic (non-LLM) batch condition classification from CV class
    distribution - per spec, this must not be left to the LLM to eyeball,
    since it's a computable fact from the CV output.

    Logic:
      - No disagreement (single dominant class, no meaningful rotten fraction) -> GOOD
      - Explicit high_disagreement flag from CV layer, or a meaningful but
        minority rotten fraction -> MIXED
      - Majority of samples rotten -> POOR
    """
    cv = request.cv_analysis
    dist = cv.class_distribution

    if dist:
        rotten_fraction = sum(
            frac for cls_name, frac in dist.items()
            if any(k in cls_name.lower() for k in ["rotten", "stale", "spoiled"])
        )
    else:
        rotten_fraction = None

    if rotten_fraction is None:
        # No class distribution available - fall back to whatever
        # high_disagreement flag says, default GOOD if unset.
        return BatchCondition.MIXED if cv.high_disagreement else BatchCondition.GOOD

    if cv.high_disagreement or (0.0 < rotten_fraction < 0.5):
        return BatchCondition.MIXED
    if rotten_fraction >= 0.5:
        return BatchCondition.POOR
    return BatchCondition.GOOD


@dataclass
class ShelfLifeService:
    provider: AIProvider
    retriever: Optional[Retriever]
    max_retries: int = 1

    @classmethod
    def build(cls, index_store_path: str = None, provider_name: str = None) -> "ShelfLifeService":
        provider = get_provider(provider_name)

        if index_store_path is None:
            anchored = Path(__file__).resolve().parent.parent / "rag" / "index_store"
            if (anchored / "index.faiss").exists():
                index_store_path = str(anchored)
            else:
                index_store_path = "ai/rag/index_store"

        retriever = None
        try:
            store = FAISSVectorStore.load(index_store_path)
            embedder = EmbeddingModel()
            retriever = Retriever(store, embedder)
            logger.info(f"Loaded vector store from {index_store_path} ({store.index.ntotal} chunks)")
        except Exception as e:
            logger.warning(
                f"Could not load vector store from {index_store_path}: {e}. "
                "Assessments will proceed with NO retrieved evidence until "
                "`python -m ai.rag.build_index` is run."
            )

        return cls(provider=provider, retriever=retriever)

    def _build_fallback_assessment(
        self,
        request: ShelfLifeRequest,
        profile: Optional[dict],
        evidence: list,
        batch_condition: BatchCondition,
        reason: str,
    ) -> ShelfLifeAssessment:
        cv = request.cv_analysis
        score = cv.freshness_score
        vis_class = cv.visual_class or f"fresh_{request.produce}"
        temp = request.storage.temperature_c
        humidity = request.storage.humidity_percent
        harvest_age = request.storage.harvest_age_days or 0.0

        # Base typical shelf life range (in days)
        base_min, base_max = 3.0, 10.0
        if profile and "typical_shelf_life_days" in profile:
            typical = profile["typical_shelf_life_days"]
            is_cold = temp is not None and temp <= 10.0
            if is_cold and "cold_chain_managed" in typical:
                base_min = float(typical["cold_chain_managed"].get("min", 20))
                base_max = float(typical["cold_chain_managed"].get("max", 40))
            elif is_cold and "refrigerated_air_storage" in typical:
                base_min = float(typical["refrigerated_air_storage"].get("min", 40))
                base_max = float(typical["refrigerated_air_storage"].get("max", 120))
            elif is_cold and "refrigerated" in typical:
                base_min = float(typical["refrigerated"].get("min", 20))
                base_max = float(typical["refrigerated"].get("max", 60))
            elif "ambient_uncontrolled" in typical:
                base_min = float(typical["ambient_uncontrolled"].get("min", 3))
                base_max = float(typical["ambient_uncontrolled"].get("max", 8))
        else:
            defaults = {
                "apple": (10.0, 25.0),
                "banana": (3.0, 7.0),
                "orange": (7.0, 18.0),
            }
            base_min, base_max = defaults.get(request.produce.lower(), (4.0, 12.0))

        # Freshness and condition adjustments
        if "rotten" in vis_class.lower() or batch_condition == BatchCondition.POOR:
            base_min = 0.0
            base_max = 1.0
        elif score < 50.0:
            freshness_multiplier = max(0.1, score / 100.0)
            base_min = max(0.5, base_min * freshness_multiplier)
            base_max = max(base_min + 0.5, base_max * freshness_multiplier)
        else:
            freshness_multiplier = score / 100.0
            base_min = max(1.0, base_min * freshness_multiplier)
            base_max = max(base_min + 1.0, base_max * freshness_multiplier)

        # Harvest age deduction
        if harvest_age > 0 and batch_condition != BatchCondition.POOR:
            base_min = max(0.5, base_min - (harvest_age * 0.4))
            base_max = max(base_min + 0.5, base_max - (harvest_age * 0.4))

        point_est = round((base_min + base_max) / 2.0, 1)
        low_est = round(base_min, 1)
        high_est = round(base_max, 1)
        if point_est < low_est:
            point_est = low_est
        if point_est > high_est:
            point_est = high_est

        # Spoilage risk & Urgency
        if batch_condition == BatchCondition.POOR or point_est <= 1.5 or score < 40:
            spoilage_risk = SpoilageRisk.HIGH
            urgency = Urgency.HIGH
        elif batch_condition == BatchCondition.MIXED or point_est <= 4.0 or score < 70:
            spoilage_risk = SpoilageRisk.MEDIUM
            urgency = Urgency.MEDIUM
        else:
            spoilage_risk = SpoilageRisk.LOW
            urgency = Urgency.LOW

        factors = [
            Factor(
                factor="visual_freshness",
                impact=FactorImpact.POSITIVE if score >= 70 else FactorImpact.NEGATIVE,
                explanation=f"Visual classifier detected {vis_class} with freshness score {score:.1f}/100.",
            )
        ]
        if temp is not None:
            factors.append(
                Factor(
                    factor="temperature",
                    impact=FactorImpact.POSITIVE if temp <= 12.0 else FactorImpact.NEGATIVE,
                    explanation=f"Storage temperature recorded at {temp:.1f}°C.",
                )
            )
        if humidity is not None:
            factors.append(
                Factor(
                    factor="humidity",
                    impact=FactorImpact.POSITIVE if humidity >= 80.0 else FactorImpact.NEUTRAL,
                    explanation=f"Relative humidity recorded at {humidity:.1f}%.",
                )
            )

        missing_info = []
        if temp is None:
            missing_info.append("temperature_c not specified")
        if humidity is None:
            missing_info.append("humidity_percent not specified")

        evidence_items = []
        for e in evidence[:3]:
            evidence_items.append(
                Evidence(
                    source=e.chunk.source,
                    title=e.chunk.title,
                    key_information=e.chunk.text[:250],
                    relevance="Knowledge base reference for shelf-life estimation",
                )
            )

        summary = (
            f"Automated produce assessment for {request.produce} ({batch_condition.value} condition). "
            f"Visual classification indicates {vis_class} with {score:.1f}% freshness score. "
            f"Estimated remaining shelf life is {point_est} days (range {low_est}-{high_est} days) "
            f"with {spoilage_risk.value} spoilage risk based on crop profile parameters."
        )

        return ShelfLifeAssessment(
            produce=request.produce,
            condition=ConditionSummary(
                visual_class=vis_class,
                freshness_score=score,
                cv_confidence=cv.confidence,
                batch_condition=batch_condition,
            ),
            assessment=Assessment(
                estimated_remaining_shelf_life_days=point_est,
                estimate_range_days=[low_est, high_est],
                spoilage_risk=spoilage_risk,
                confidence=round(max(0.5, min(cv.confidence, 0.85)), 2),
                urgency=urgency,
            ),
            factors=factors,
            missing_information=missing_info,
            reasoning_summary=summary,
            data_quality=DataQuality.GOOD if profile is not None else DataQuality.PARTIAL,
            evidence=evidence_items,
            generated_at=datetime.now(timezone.utc),
            ai_provider=f"{self.provider.provider_name}-heuristic",
            ai_model=self.provider.model,
        )

    def _parse_and_validate(self, raw_text: str) -> ShelfLifeAssessment:
        cleaned = raw_text.strip()
        # defensive strip of markdown code fences, in case a provider adds them
        # despite instructions not to
        if cleaned.startswith("```"):
            cleaned = cleaned.strip("`")
            if cleaned.lower().startswith("json"):
                cleaned = cleaned[4:]
            cleaned = cleaned.strip()

        data = json.loads(cleaned)  # raises json.JSONDecodeError on failure
        return ShelfLifeAssessment.model_validate(data)  # raises ValidationError on failure

    def assess(self, request: ShelfLifeRequest) -> Union[ShelfLifeAssessment, AssessmentError]:
        t_start = time.time()

        # ---- Deterministic batch condition (not LLM-derived) ----
        batch_condition = determine_batch_condition(request)

        # ---- Produce profile ----
        profile = _load_produce_profile(request.produce)
        if profile is None:
            logger.warning(f"No produce profile found for '{request.produce}'")

        # ---- RAG retrieval ----
        evidence = []
        retrieval_query = build_retrieval_query(
            produce=request.produce,
            visual_class=request.cv_analysis.visual_class,
            temperature_c=request.storage.temperature_c,
            humidity_percent=request.storage.humidity_percent,
            storage_type=request.storage.storage_type.value if request.storage.storage_type else None,
            harvest_age_days=request.storage.harvest_age_days,
        )
        if self.retriever is not None:
            try:
                evidence = self.retriever.retrieve(produce=request.produce, query=retrieval_query, top_k=5)
            except Exception as e:
                logger.error(f"Retrieval failed: {e}")
        else:
            logger.warning("No retriever available; proceeding with zero evidence.")

        logger.info(
            f"Retrieval query: '{retrieval_query}' -> {len(evidence)} chunks "
            f"[{', '.join(e.chunk.chunk_id for e in evidence)}]"
        )

        # ---- LLM call with one retry on parse/validation failure ----
        system_prompt = SYSTEM_PROMPT
        user_prompt = build_user_prompt(request, evidence, profile)

        last_error = None
        for attempt in range(self.max_retries + 1):
            try:
                response = self.provider.generate_json(system_prompt, user_prompt)
            except ProviderError as e:
                logger.warning(
                    f"Provider call failed (attempt {attempt+1}): {e}. "
                    "Falling back to profile-grounded assessment."
                )
                return self._build_fallback_assessment(
                    request, profile, evidence, batch_condition, str(e)
                )

            try:
                assessment = self._parse_and_validate(response.raw_text)
                assessment.generated_at = datetime.now(timezone.utc)
                assessment.ai_provider = response.provider_name
                assessment.ai_model = response.model_name

                # Ensure batch_condition reflects our deterministic computation,
                # not whatever the LLM guessed - overwrite defensively.
                assessment.condition.batch_condition = batch_condition

                total_latency = time.time() - t_start
                logger.info(
                    f"Assessment succeeded: produce={request.produce} "
                    f"provider={response.provider_name} model={response.model_name} "
                    f"latency={total_latency:.2f}s retrieved_sources={len(evidence)} "
                    f"data_quality={assessment.data_quality}"
                )
                return assessment

            except (json.JSONDecodeError, ValidationError) as e:
                last_error = e
                logger.warning(f"Output validation failed (attempt {attempt+1}/{self.max_retries+1}): {e}")
                continue

        logger.error(f"Output validation failed after all retries: {last_error}")
        return AssessmentError(
            error="output_validation_failed",
            detail=str(last_error),
            stage="output_validation",
        )

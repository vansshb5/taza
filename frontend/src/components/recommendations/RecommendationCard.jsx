import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check, ArrowRight, MapPin, Sparkles, AlertCircle } from "lucide-react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ActionBadge from "./ActionBadge";
import { formatKg } from "../../utils/formatting";

const PRODUCE_ICONS = {
  apple: "🍎",
  banana: "🍌",
  orange: "🍊",
  mango: "🥭",
  tomato: "🍅",
  potato: "🥔",
  capsicum: "🫑",
  onion: "🧅",
  grapes: "🍇",
  papaya: "🍈",
};

export default function RecommendationCard({ rec, onExecute, isExecuted }) {
  const { t } = useTranslation();
  const produceKey = (rec.produce || "").toLowerCase();
  const icon = PRODUCE_ICONS[produceKey] || "📦";

  return (
    <Card className="flex flex-col justify-between h-full hover:shadow-pop transition-all duration-200 border-border">
      <div className="space-y-3.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-base">{icon}</span>
              <Link
                to={`/batches/${rec.batchId}`}
                className="font-mono text-sm font-bold text-ink hover:text-brand-700 transition-colors truncate"
              >
                {rec.batchId}
              </Link>
            </div>
            <p className="text-xs text-muted mt-1 font-medium capitalize">
              {rec.produce} · {formatKg(rec.quantityKg)}
            </p>
          </div>

          <Badge tone={rec.urgency}>
            {t(`common.urgency.${rec.urgency}`, rec.urgency)}
          </Badge>
        </div>

        {/* Action Badge */}
        <div className="flex items-center gap-2 flex-wrap">
          <ActionBadge action={rec.action} />
          {rec.targetMarket && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted bg-bg px-2.5 py-0.5 rounded-full border border-border">
              <MapPin size={11} /> {rec.targetMarket}
            </span>
          )}
        </div>

        {/* Reason / Strategy */}
        <p className="text-xs text-ink/80 leading-relaxed bg-bg/60 p-3 rounded-xl border border-border/50">
          {rec.reason}
        </p>

        {/* Metadata info pill */}
        <div className="grid grid-cols-2 gap-2 text-[11px] text-muted pt-1">
          <div>
            <span className="block text-muted">{t("recommendations.card.confidence", "AI Confidence")}</span>
            <span className="font-semibold text-ink font-mono">
              {rec.confidence ? `${Math.round(rec.confidence * 100)}%` : "High"}
            </span>
          </div>
          <div>
            <span className="block text-muted">{t("recommendations.card.expectedWaste", "Potential Waste")}</span>
            <span className="font-semibold text-ink font-mono">
              {rec.expectedWasteKg != null ? `${rec.expectedWasteKg} kg` : "Minimal"}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-border">
        <div className="flex items-center gap-2">
          <Link
            to={`/batches/${rec.batchId}`}
            className="text-xs font-semibold text-muted hover:text-ink transition-colors"
          >
            {t("recommendations.card.viewBatch", "View Batch")}
          </Link>
          <span className="text-border">·</span>
          <Link
            to={`/analyze?batch=${rec.batchId}`}
            className="text-xs font-semibold text-brand-700 hover:text-brand-900 transition-colors inline-flex items-center gap-0.5"
          >
            {t("recommendations.card.inspect", "Inspect")} <ArrowRight size={11} />
          </Link>
        </div>

        <Button
          size="sm"
          variant={isExecuted ? "secondary" : "primary"}
          icon={isExecuted ? Check : Sparkles}
          disabled={isExecuted}
          onClick={() => onExecute && onExecute(rec)}
        >
          {isExecuted
            ? t("recommendations.card.executed", "Action Scheduled")
            : t("recommendations.card.execute", "Execute Action")}
        </Button>
      </div>
    </Card>
  );
}

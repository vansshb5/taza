/**
 * Ops Agent Controller
 *
 * POST /api/agent/query   { question: string }
 *
 * Answers inventory questions using the REAL batch data in MongoDB (no
 * invented numbers). It is deterministic: it ranks batches by the stored
 * shelf-life / spoilage fields written by the analyze pipeline. Batches that
 * have not been analyzed are reported as such rather than guessed at.
 */
import { getActiveBatchesByUrgency } from "../services/batch.service.js";
import { computeWasteMetrics } from "../services/waste.service.js";
import { sendSuccess, sendError } from "../utils/response.js";

const label = (b) => `${b.productName || b.produceType} (${b.batchCode || b._id})`;
const analyzed = (b) =>
    b.latestShelfLifeDays !== null && b.latestShelfLifeDays !== undefined;

const describe = (b) => {
    const days = `${Number(b.latestShelfLifeDays).toFixed(1)} day(s) of shelf life`;
    // The stored probability is a coarse proxy of the AI's LOW/MEDIUM/HIGH category.
    const p = b.latestSpoilageProbability;
    const cat = p == null ? null : p >= 0.7 ? "high" : p >= 0.3 ? "medium" : "low";
    const risk = cat ? `, ${cat} spoilage risk` : "";
    return `${label(b)} — ${b.quantity} kg, ${days}${risk}`;
};

export const buildAgentAnswer = async (question) => {
    const q = String(question || "").toLowerCase();
    const batches = await getActiveBatchesByUrgency();

    if (batches.length === 0) {
        return "There are no active batches yet. Create a batch and run an analysis first.";
    }

    const withData = batches.filter(analyzed);
    const withoutData = batches.filter((b) => !analyzed(b));

    if (/(sell first|highest risk|priorit|urgent|first)/.test(q)) {
        if (withData.length === 0) {
            return `None of your ${batches.length} active batch(es) has been analyzed yet, so I can't rank them. Run "Inspect Produce" on a batch first.`;
        }
        const top = withData.slice(0, 3).map(describe).map((s, i) => `${i + 1}. ${s}`);
        return `Prioritize these first:\n${top.join("\n")}`;
    }

    if (/(travel|ship|farther|further|distance|move)/.test(q)) {
        if (withData.length === 0) {
            return "No analyzed batches yet, so I can't tell which can travel. Analyze a batch first.";
        }
        const best = [...withData].sort((a, b) => b.latestShelfLifeDays - a.latestShelfLifeDays)[0];
        return `${describe(best)} has the longest remaining shelf life, so it is the best candidate to send farther.`;
    }

    if (/(waste|loss|spoil)/.test(q)) {
        const m = await computeWasteMetrics();
        if (!m.batchesWithPredictions) {
            return "I can't estimate waste yet — no batch has been analyzed.";
        }
        return `${m.atRiskBatchCount} batch(es) (${m.atRiskInventoryKg} kg) are at risk. Estimated spoilage is ${m.estimatedSpoilageKg} kg (${m.estimatedSpoilagePercent}% of inventory). This is a coarse estimate based on risk categories.`;
    }

    const lines = [`You have ${batches.length} active batch(es); ${withData.length} analyzed.`];
    if (withData.length) lines.push(`Most urgent: ${describe(withData[0])}.`);
    if (withoutData.length) lines.push(`${withoutData.length} batch(es) still need analysis.`);
    return lines.join(" ");
};

export const agentQueryController = async (req, res, next) => {
    try {
        const { question } = req.body || {};
        if (!question || !String(question).trim()) {
            return sendError(res, 422, "A question is required.");
        }
        const answer = await buildAgentAnswer(question);
        return sendSuccess(res, 200, { answer });
    } catch (error) {
        next(error);
    }
};

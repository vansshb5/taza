import apiClient from "./client";

export async function getBatchPassport(batchId) {
  const response = await apiClient.get(`/traceability/${batchId}`);
  const data = response.data?.data || response.data;
  if (!data) throw new Error("No traceability data returned for this batch.");

  return {
    ...data,
    batchId: data.batchCode || data.batchId || batchId,
    produce: data.productName || data.produceType || "Produce",
    freshness: data.currentFreshness?.freshnessScore ?? data.freshness ?? null,
    shelfLifeDays: data.currentFreshness?.shelfLifeDays ?? data.shelfLifeDays ?? null,
    spoilageRisk:
      data.currentFreshness?.spoilageProbability != null
        ? Math.round(data.currentFreshness.spoilageProbability * 100)
        : null,
    stages: data.supplyChainStages || data.stages || [],
    timeline: data.timeline || [],
  };
}

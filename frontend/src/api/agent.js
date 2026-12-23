import apiClient from "./client";

/**
 * Ask the Ops Agent a question about current inventory.
 * POST /api/agent/query  { question }  ->  { data: { answer } }
 */
export async function askAgent(question) {
  const response = await apiClient.post("/agent/query", { question });
  const data = response?.data?.data ?? response?.data;
  return data?.answer ?? "";
}

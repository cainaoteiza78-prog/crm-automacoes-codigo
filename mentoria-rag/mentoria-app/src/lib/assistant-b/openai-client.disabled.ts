// Private source slice: provider cannot be enabled at runtime.
export const ASSISTANT_B_EMBEDDING_MODEL = "portfolio-placeholder-model";
export interface EmbeddingPort { embeddings: { create(input: Record<string, unknown>): Promise<{ data: { embedding: number[] }[] }> } }
export function getOpenAI(): EmbeddingPort { throw new Error("PORTFOLIO_PROVIDER_DISABLED") }

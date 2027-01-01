import { getOpenAI, ASSISTANT_B_EMBEDDING_MODEL } from './openai-client.disabled'

/**
 * Gera embeddings em lotes. A API da OpenAI aceita até 2048 inputs por
 * chamada, mas usamos 96 pra controlar latência e payload.
 *
 * Custo (text-embedding-3-small): ~$0.02 / 1M tokens.
 */
export async function embedBatch(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return []
  const client = getOpenAI()
  const BATCH = 96
  const out: number[][] = []
  for (let i = 0; i < texts.length; i += BATCH) {
    const slice = texts.slice(i, i + BATCH)
    const res = await client.embeddings.create({
      model: ASSISTANT_B_EMBEDDING_MODEL,
      input: slice,
    })
    for (const item of res.data) {
      out.push(item.embedding)
    }
  }
  return out
}

export async function embedQuery(text: string): Promise<number[]> {
  const [vec] = await embedBatch([text])
  return vec
}

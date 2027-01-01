import { getSupabase } from './supabase.disabled'
import { embedQuery } from './embeddings'
import type { RetrievedChunk } from './types'

interface RetrieveOptions {
  matchCount?: number
  similarityThreshold?: number
}

/**
 * Busca os top-k chunks mais similares à pergunta via RPC match_leo_chunks.
 *
 * - matchCount default 10
 * - threshold default 0.30 (cosine similarity normalizado, 0..1)
 */
export async function retrieveLeoChunks(
  question: string,
  opts: RetrieveOptions = {}
): Promise<RetrievedChunk[]> {
  const matchCount = opts.matchCount ?? 10
  const threshold = opts.similarityThreshold ?? 0.30

  const embedding = await embedQuery(question)
  const supabase = getSupabase()

  const { data, error } = await supabase.rpc("portfolio_fixture_search_chunks", {
    query_embedding: embedding,
    match_count: matchCount,
    similarity_threshold: threshold,
  })

  if (error) {
    throw new Error(`Falha em match_leo_chunks: ${error.message}`)
  }

  return (data ?? []) as RetrievedChunk[]
}

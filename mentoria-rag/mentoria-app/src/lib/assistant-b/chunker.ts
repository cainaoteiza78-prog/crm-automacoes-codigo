/**
 * Chunker para transcrições de calls do assistant-b.
 *
 * Estratégia:
 * 1. Detecta turnos de fala via regex `^Nome: `. Se houver turnos, agrupa
 *    turnos consecutivos até atingir o tamanho-alvo.
 * 2. Se não houver turnos detectáveis (transcrição corrida), usa sliding
 *    window por parágrafo/sentença com overlap.
 *
 * Contagem de tokens: estimativa por chars (~4 chars/token). Aproximação
 * suficiente pra cumprir o limite de 8191 tokens do embedding e pra
 * orçar tamanho de contexto no LLM. Não precisa de tiktoken/WASM.
 */

export interface Chunk {
  text: string
  index: number
  approxTokens: number
}

interface ChunkOptions {
  targetTokens?: number
  overlapTokens?: number
}

const DEFAULT_TARGET = 650
const DEFAULT_OVERLAP = 130
const CHARS_PER_TOKEN = 4

export function approxTokens(text: string): number {
  return Math.ceil(text.length / CHARS_PER_TOKEN)
}

const TURN_REGEX = /^([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][^:\n]{1,40}):\s/m

function detectTurns(text: string): string[] | null {
  if (!TURN_REGEX.test(text)) return null
  // Split mantendo o nome no início do bloco.
  const split = text.split(/(?=^[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][^:\n]{1,40}:\s)/m)
  const turns = split.map(s => s.trim()).filter(Boolean)
  // Se detectou menos de 3 turnos, prob. é falso positivo (sigla, título).
  if (turns.length < 3) return null
  return turns
}

function chunkByTurns(turns: string[], target: number, overlap: number): Chunk[] {
  const chunks: Chunk[] = []
  let buf: string[] = []
  let bufTokens = 0
  let idx = 0

  const flush = () => {
    if (buf.length === 0) return
    const text = buf.join('\n\n').trim()
    if (text.length > 0) {
      chunks.push({ text, index: idx++, approxTokens: approxTokens(text) })
    }
    // Overlap: mantém os últimos turnos até cobrir overlap tokens
    const keep: string[] = []
    let keepTokens = 0
    for (let i = buf.length - 1; i >= 0 && keepTokens < overlap; i--) {
      keep.unshift(buf[i])
      keepTokens += approxTokens(buf[i])
    }
    buf = keep
    bufTokens = keepTokens
  }

  for (const turn of turns) {
    const tTokens = approxTokens(turn)
    if (tTokens > target * 2) {
      // Turno enorme — primeiro flush do buffer, depois divide o turno
      flush()
      buf = []
      bufTokens = 0
      const sub = chunkByParagraphs(turn, target, overlap)
      for (const s of sub) {
        chunks.push({ ...s, index: idx++ })
      }
      continue
    }
    if (bufTokens + tTokens > target && buf.length > 0) {
      flush()
    }
    buf.push(turn)
    bufTokens += tTokens
  }
  flush()
  return chunks
}

function splitByChars(text: string, target: number): string[] {
  // Último recurso pra texto sem pontuação/quebra (ex: transcrição corrida).
  const charSize = target * CHARS_PER_TOKEN
  const out: string[] = []
  for (let i = 0; i < text.length; i += charSize) {
    out.push(text.slice(i, i + charSize))
  }
  return out
}

function chunkByParagraphs(text: string, target: number, overlap: number): Chunk[] {
  // Split por parágrafo; fallback por sentença; último recurso por chars.
  const paragraphs = text
    .split(/\n{2,}/)
    .map(p => p.trim())
    .filter(Boolean)

  const units: string[] = []
  for (const p of paragraphs) {
    if (approxTokens(p) <= target * 2) {
      units.push(p)
      continue
    }
    // Tenta sentença
    const sentences = p
      .split(/(?<=[.!?])\s+(?=[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ])/)
      .map(s => s.trim())
      .filter(Boolean)
    for (const s of sentences) {
      if (approxTokens(s) <= target * 2) {
        units.push(s)
      } else {
        // Texto corrido sem pontuação — split por chars
        units.push(...splitByChars(s, target))
      }
    }
  }

  const chunks: Chunk[] = []
  let buf: string[] = []
  let bufTokens = 0
  let idx = 0

  const flush = () => {
    if (buf.length === 0) return
    const t = buf.join(' ').trim()
    if (t.length > 0) {
      chunks.push({ text: t, index: idx++, approxTokens: approxTokens(t) })
    }
    const keep: string[] = []
    let keepTokens = 0
    for (let i = buf.length - 1; i >= 0 && keepTokens < overlap; i--) {
      keep.unshift(buf[i])
      keepTokens += approxTokens(buf[i])
    }
    buf = keep
    bufTokens = keepTokens
  }

  for (const u of units) {
    const ut = approxTokens(u)
    if (bufTokens + ut > target && buf.length > 0) flush()
    buf.push(u)
    bufTokens += ut
  }
  flush()
  return chunks
}

export function chunkTranscript(
  text: string,
  opts: ChunkOptions = {}
): Chunk[] {
  const target = opts.targetTokens ?? DEFAULT_TARGET
  const overlap = opts.overlapTokens ?? DEFAULT_OVERLAP
  const cleaned = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  if (cleaned.length === 0) return []

  const turns = detectTurns(cleaned)
  if (turns) return chunkByTurns(turns, target, overlap)
  return chunkByParagraphs(cleaned, target, overlap)
}

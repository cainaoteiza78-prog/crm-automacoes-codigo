/**
 * Chunker do corpus do assistant-a.
 *
 * POR QUE NÃO REUSAR O DO assistant-b: o chunker do assistant-b é feito pra transcrição
 * corrida, e detecta turno de fala por `^Nome: `. O corpus do assistant-a é markdown
 * estruturado — cada call é um documento com `##` de tema e `###` de subtema,
 * mais um bloco de FAQ no fim. Cortar isso por parágrafo joga fora a estrutura
 * que mais ajuda o retrieval.
 *
 * Estratégia daqui:
 *   1. Corta nos headings, mantendo o CAMINHO do heading em cada pedaço
 *      ("Como Testar, Validar e Escalar Criativos › Critérios para Pausar
 *      Campanhas › Regra dos 3x CPA Máximo"). Uma pergunta como "quando eu
 *      paro a campanha?" casa com o caminho, não só com o corpo do texto.
 *   2. Cada par pergunta/resposta do FAQ vira um chunk próprio — são as
 *      respostas mais diretas do corpus e se diluiriam num chunk grande.
 *   3. Seção que passa do alvo é dividida por parágrafo, repetindo o caminho
 *      em cada parte.
 *
 * Alvo menor que o do assistant-b (450 vs 650 tokens) porque cada call do assistant-a tem
 * ~1.400 tokens no total: com 650 sairiam 2 ou 3 chunks por call, grandes
 * demais pra discriminar assunto dentro de uma mesma call.
 */

export interface Chunk {
  text: string
  index: number
  approxTokens: number
  /** Caminho de heading que originou o chunk — vai pro metadata. */
  section: string | null
}

interface ChunkOptions {
  targetTokens?: number
  docTitle?: string
}

const DEFAULT_TARGET = 450
const CHARS_PER_TOKEN = 4

export function approxTokens(text: string): number {
  return Math.ceil(text.length / CHARS_PER_TOKEN)
}

interface Section {
  path: string[]
  body: string
}

/** Quebra o markdown em seções, carregando a hierarquia de headings. */
function splitSections(md: string): Section[] {
  const lines = md.split('\n')
  const sections: Section[] = []
  const stack: string[] = []
  let buffer: string[] = []

  const flush = () => {
    const body = buffer.join('\n').trim()
    if (body.length > 0) sections.push({ path: [...stack], body })
    buffer = []
  }

  for (const line of lines) {
    const heading = line.match(/^(#{1,6})\s+(.*)$/)
    if (heading) {
      flush()
      const level = heading[1].length
      const title = heading[2].trim()
      stack.length = Math.max(0, level - 1)
      stack[level - 1] = title
      continue
    }
    buffer.push(line)
  }
  flush()

  return sections
}

/** Detecta o bloco de FAQ pelo caminho do heading. */
function isFaqSection(path: string[]): boolean {
  return path.some(p => /^FAQ\b|perguntas e respostas/i.test(p))
}

/**
 * Quebra o FAQ em um chunk por par pergunta/resposta.
 * Formato do corpus: `**Pergunta:** ...` seguido de `**Resposta:** ...`.
 */
function splitFaqPairs(body: string): string[] {
  const parts = body
    .split(/(?=\*\*Pergunta:\*\*)/)
    .map(s => s.trim())
    .filter(s => /\*\*Pergunta:\*\*/.test(s))
  return parts.length > 0 ? parts : [body]
}

/** Divide um texto grande em blocos de parágrafo até o alvo de tokens. */
function splitByParagraph(body: string, target: number): string[] {
  const paragraphs = body
    .split(/\n{2,}/)
    .map(p => p.trim())
    .filter(Boolean)

  const out: string[] = []
  let buf: string[] = []
  let bufTokens = 0

  for (const p of paragraphs) {
    const t = approxTokens(p)
    if (bufTokens + t > target && buf.length > 0) {
      out.push(buf.join('\n\n'))
      buf = []
      bufTokens = 0
    }
    buf.push(p)
    bufTokens += t
  }
  if (buf.length > 0) out.push(buf.join('\n\n'))
  return out
}

function renderPath(docTitle: string | undefined, path: string[]): string {
  const parts = [docTitle, ...path].filter(Boolean) as string[]
  // Remove repetição quando o H1 do arquivo já é o título do documento.
  const dedup = parts.filter((p, i) => i === 0 || p !== parts[i - 1])
  return dedup.join(' › ')
}

export function chunkMarkdown(md: string, opts: ChunkOptions = {}): Chunk[] {
  const target = opts.targetTokens ?? DEFAULT_TARGET
  const cleaned = md.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  if (cleaned.length === 0) return []

  const sections = splitSections(cleaned)
  const chunks: Chunk[] = []
  let index = 0

  const push = (section: string, body: string) => {
    const text = section ? `[${section}]\n\n${body}` : body
    chunks.push({
      text,
      index: index++,
      approxTokens: approxTokens(text),
      section: section || null,
    })
  }

  /**
   * Seções consecutivas são agrupadas até o alvo. Um chunk de 70 tokens é
   * pequeno demais pra carregar contexto: a busca até acha, mas o modelo
   * recebe uma frase solta sem o entorno que explica ela. O grupo fecha
   * quando encher o alvo, ou quando trocar de tema (heading de nível 2) e o
   * acumulado já tiver massa suficiente pra valer como chunk sozinho.
   */
  const MIN_TOKENS = 180

  let pending: { paths: string[][]; parent: string; parts: string[]; tokens: number } | null = null

  /**
   * Rótulo de um grupo: o caminho comum a todas as seções que ele juntou.
   * Um grupo que atravessa dois temas não pode ser rotulado com o nome do
   * primeiro — o rótulo é o que a busca lê como assunto do chunk, e apontar
   * pro tema errado é pior do que apontar pro tema genérico.
   */
  const commonPath = (paths: string[][]): string[] => {
    const [first, ...rest] = paths
    let len = first.length
    for (const p of rest) {
      let i = 0
      while (i < len && i < p.length && p[i] === first[i]) i++
      len = i
    }
    return first.slice(0, len)
  }

  const flushPending = () => {
    if (!pending) return
    push(renderPath(opts.docTitle, commonPath(pending.paths)), pending.parts.join('\n\n'))
    pending = null
  }

  const addPart = (path: string[], parent: string, body: string, tokens: number) => {
    const sameTheme = pending?.parent === parent
    const fits = pending !== null && pending.tokens + tokens <= target
    const tooSmallToStandAlone = pending !== null && pending.tokens < MIN_TOKENS

    if (pending && fits && (sameTheme || tooSmallToStandAlone)) {
      pending.paths.push(path)
      pending.parts.push(body)
      pending.tokens += tokens
      return
    }
    flushPending()
    pending = { paths: [path], parent, parts: [body], tokens }
  }

  for (const sec of sections) {
    const path = renderPath(opts.docTitle, sec.path)
    const parent = sec.path.slice(0, 2).join(' › ')

    if (isFaqSection(sec.path)) {
      flushPending()
      for (const pair of splitFaqPairs(sec.body)) push(path, pair)
      continue
    }

    // Cada parte carrega seu caminho relativo ao documento. Duas razões: marca
    // a fronteira entre um subtema e o seguinte dentro de um chunk agrupado, e
    // preserva o tema no texto embedado mesmo quando o rótulo do grupo sobe pro
    // ancestral comum — sem isso, "Regra dos 3x CPA Máximo" perde o "Critérios
    // para Pausar Campanhas" que faz a pergunta "quando eu paro?" casar.
    const relPath = sec.path.slice(1).filter(Boolean)
    const body = relPath.length > 0 ? `${relPath.join(' › ')}\n${sec.body}` : sec.body
    const tokens = approxTokens(body)

    if (tokens > target) {
      flushPending()
      for (const part of splitByParagraph(body, target)) push(path, part)
      continue
    }

    addPart(sec.path, parent, body, tokens)
  }
  flushPending()

  return chunks
}

/**
 * O grafo de um quadro do Estúdio — tipos, validação e as regras de ligação.
 *
 * Puro (sem banco, sem React): roda no server pra montar o contexto de uma
 * geração e no client pra recusar uma ligação inválida antes de ela existir.
 *
 * TRÊS ESPÉCIES DE NÓ NO CANVAS
 *   entrada   → fornece dado (loja, briefing, perfume, referência, vídeo bruto)
 *   gerador   → o "booster": treinamento + o que estiver ligado nele → resultado
 *   resultado → nasce da geração; pode ser editado, regerado, variado e ligado
 *
 * Um GERADOR também pode ser ligado direto em outro gerador (é assim que os
 * templates vêm encadeados): o que trafega é o RESULTADO ATIVO dele
 * (`data.resultadoId`), o último gerado ou o que o mentorado escolheu.
 */

import { z } from 'zod'
import { NOS, isTipoNo, aceitaEntrada, campoVisivel, type TipoNo, type TipoSaida } from './catalogo'

export const ESPECIES = ['entrada', 'gerador', 'resultado'] as const
export type Especie = (typeof ESPECIES)[number]

export const MAX_NOS = 150
export const MAX_LIGACOES = 400
export const MAX_CONTEUDO = 60_000
const MAX_VALOR = 8_000

const valoresSchema = z.record(z.string().max(60), z.string().max(MAX_VALOR)).default({})

export const noDataSchema = z.object({
  tipo: z.string().refine(isTipoNo, 'tipo de nó inválido'),
  valores: valoresSchema.optional(),
  /** Vídeo bruto / mídia de entrada: caminho no bucket estudio-midias. */
  midiaPath: z.string().max(400).nullish(),
  midiaNome: z.string().max(200).nullish(),
  /** Vídeo bruto com vários takes: nomes e durações, na mesma ordem de `midias`. */
  midiasNomes: z.array(z.string().max(200)).max(6).nullish(),
  midiasDuracoes: z.array(z.number().min(0).max(3600)).max(6).nullish(),
  /** Gerador: id do nó de resultado ativo. */
  resultadoId: z.string().max(80).nullish(),
  /** Gerador de vídeo: job em andamento. */
  jobId: z.string().max(80).nullish(),
  // ── Resultado ──
  origemId: z.string().max(80).nullish(),
  conteudo: z.string().max(MAX_CONTEUDO).nullish(),
  saida: z.enum(['texto', 'imagem', 'video']).nullish(),
  midias: z.array(z.string().max(400)).max(6).nullish(),
  variacao: z.string().max(30).nullish(),
  runId: z.string().max(80).nullish(),
  editadoManual: z.boolean().nullish(),
})
export type NoData = z.infer<typeof noDataSchema> & { tipo: TipoNo }

export const grafoNoSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.enum(ESPECIES),
  position: z.object({ x: z.number().finite(), y: z.number().finite() }),
  data: noDataSchema,
  width: z.number().optional(),
  height: z.number().optional(),
})

export const grafoLigacaoSchema = z.object({
  id: z.string().min(1).max(200),
  source: z.string().min(1).max(80),
  target: z.string().min(1).max(80),
})

export const grafoSchema = z.object({
  nodes: z.array(grafoNoSchema).max(MAX_NOS),
  edges: z.array(grafoLigacaoSchema).max(MAX_LIGACOES),
  viewport: z
    .object({ x: z.number().finite(), y: z.number().finite(), zoom: z.number().finite() })
    .default({ x: 0, y: 0, zoom: 1 }),
})

export type GrafoNo = Omit<z.infer<typeof grafoNoSchema>, 'data'> & { data: NoData }
export type GrafoLigacao = z.infer<typeof grafoLigacaoSchema>
export interface Grafo {
  nodes: GrafoNo[]
  edges: GrafoLigacao[]
  viewport: { x: number; y: number; zoom: number }
}

export const GRAFO_VAZIO: Grafo = { nodes: [], edges: [], viewport: { x: 0, y: 0, zoom: 1 } }

/** Valida e limpa um grafo vindo do cliente ou do banco. Ligação órfã é descartada. */
export function parseGrafo(raw: unknown): { ok: true; grafo: Grafo } | { ok: false; erro: string } {
  const r = grafoSchema.safeParse(raw)
  if (!r.success) return { ok: false, erro: r.error.issues[0]?.message ?? 'grafo inválido' }
  const ids = new Set(r.data.nodes.map(n => n.id))
  if (ids.size !== r.data.nodes.length) return { ok: false, erro: 'nó duplicado' }
  const edges = r.data.edges.filter(e => ids.has(e.source) && ids.has(e.target) && e.source !== e.target)
  return { ok: true, grafo: { nodes: r.data.nodes as GrafoNo[], edges, viewport: r.data.viewport } }
}

/** O que sai de um nó quando ele é ligado em outro. */
export function saidaDoNo(no: GrafoNo): TipoSaida {
  if (no.type === 'resultado') return no.data.saida ?? NOS[no.data.tipo].saida
  return NOS[no.data.tipo].saida
}

export type MotivoLigacao = 'mesmo_no' | 'alvo_sem_entrada' | 'tipo_incompativel' | 'ciclo' | 'duplicada' | 'no_inexistente'

export const TEXTO_MOTIVO: Record<MotivoLigacao, string> = {
  mesmo_no: 'Um nó não pode ser ligado nele mesmo.',
  alvo_sem_entrada: 'Esse nó não recebe ligação. Ligue a saída dele em outro nó.',
  tipo_incompativel: 'Esse nó não usa esse tipo de conteúdo.',
  ciclo: 'Essa ligação faria um nó depender dele mesmo.',
  duplicada: 'Esses dois nós já estão ligados.',
  no_inexistente: 'Nó não encontrado.',
}

/** Pode ligar a saída de `sourceId` na entrada de `targetId`? */
export function podeLigar(
  grafo: Pick<Grafo, 'nodes' | 'edges'>,
  sourceId: string,
  targetId: string,
): { ok: true } | { ok: false; motivo: MotivoLigacao } {
  if (sourceId === targetId) return { ok: false, motivo: 'mesmo_no' }
  const origem = grafo.nodes.find(n => n.id === sourceId)
  const alvo = grafo.nodes.find(n => n.id === targetId)
  if (!origem || !alvo) return { ok: false, motivo: 'no_inexistente' }
  if (alvo.type !== 'gerador') return { ok: false, motivo: 'alvo_sem_entrada' }
  if (!aceitaEntrada(NOS[alvo.data.tipo], saidaDoNo(origem))) return { ok: false, motivo: 'tipo_incompativel' }
  if (grafo.edges.some(e => e.source === sourceId && e.target === targetId)) return { ok: false, motivo: 'duplicada' }
  if (alcanca(grafo.edges, targetId, sourceId)) return { ok: false, motivo: 'ciclo' }
  return { ok: true }
}

/** Existe caminho de `de` até `ate` seguindo as ligações? */
function alcanca(edges: GrafoLigacao[], de: string, ate: string): boolean {
  const vistos = new Set<string>()
  const fila = [de]
  while (fila.length) {
    const atual = fila.shift()!
    if (atual === ate) return true
    if (vistos.has(atual)) continue
    vistos.add(atual)
    for (const e of edges) if (e.source === atual) fila.push(e.target)
  }
  return false
}

/** Uma entrada já resolvida, pronta pra virar contexto do prompt. */
export interface EntradaColetada {
  nodeId: string
  tipo: TipoNo
  rotulo: string
  saida: TipoSaida
  /** Texto (resultado, briefing, referência…). Loja vem vazia: o server resolve. */
  conteudo: string
  valores: Record<string, string>
  midias: string[]
}

export type ColetaResult =
  | { ok: true; entradas: EntradaColetada[] }
  | { ok: false; erro: string; pendente?: string }

/**
 * As entradas ligadas DIRETAMENTE no nó, de cima pra baixo no canvas
 * (mesma regra do Furion: o nó vê o que está ligado nele, não o grafo todo —
 * o contexto anterior já chega embutido nos resultados).
 */
export function coletarEntradas(grafo: Pick<Grafo, 'nodes' | 'edges'>, alvoId: string): ColetaResult {
  const porId = new Map(grafo.nodes.map(n => [n.id, n]))
  const alvo = porId.get(alvoId)
  if (!alvo) return { ok: false, erro: 'Nó não encontrado.' }

  const origens = grafo.edges
    .filter(e => e.target === alvoId)
    .map(e => porId.get(e.source))
    .filter((n): n is GrafoNo => !!n)
    .sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x)

  const entradas: EntradaColetada[] = []
  for (const origem of origens) {
    let fonte: GrafoNo = origem
    if (origem.type === 'gerador') {
      const ativo = origem.data.resultadoId ? porId.get(origem.data.resultadoId) : undefined
      if (!ativo || ativo.type !== 'resultado') {
        return {
          ok: false,
          erro: `Gere o nó "${NOS[origem.data.tipo].nome}" antes: o resultado dele entra aqui.`,
          pendente: origem.id,
        }
      }
      fonte = ativo
    }
    const def = NOS[fonte.data.tipo]
    const valores = fonte.data.valores ?? {}
    const midias = fonte.data.midias?.length ? fonte.data.midias : fonte.data.midiaPath ? [fonte.data.midiaPath] : []
    if (fonte.type === 'entrada' && def.id === 'video_bruto' && !midias.length) {
      return { ok: false, erro: 'O nó "Vídeo bruto" ainda não tem vídeo. Suba o arquivo nele.', pendente: fonte.id }
    }
    entradas.push({
      nodeId: fonte.id,
      tipo: def.id,
      rotulo: fonte.type === 'resultado' ? `${def.nome} (resultado)` : def.nome,
      saida: saidaDoNo(fonte),
      conteudo: fonte.type === 'resultado' ? (fonte.data.conteudo ?? '') : textoDosValores(def.id, valores),
      valores,
      midias,
    })
  }

  const exige = NOS[alvo.data.tipo].exige ?? []
  for (const t of exige) {
    if (!entradas.some(e => e.saida === t)) {
      return { ok: false, erro: t === 'video' ? 'Ligue um nó "Vídeo bruto" neste nó.' : `Este nó precisa de uma entrada do tipo ${t}.` }
    }
  }
  return { ok: true, entradas }
}

/**
 * Valores de um nó como texto rotulado ("Nome: …\nNotas: …"). Campo escondido
 * não entra; campo de estilo também não (vai no <ESTILO>, ver estilos.ts).
 */
export function textoDosValores(tipo: TipoNo, valores: Record<string, string>): string {
  const def = NOS[tipo]
  return def.campos
    .filter(c => !c.estilo && campoVisivel(c, def.campos, valores))
    .map(c => {
      const v = (valores[c.id] ?? '').trim()
      return v ? `${c.rotulo}: ${v}` : null
    })
    .filter(Boolean)
    .join('\n')
}

/** Campos obrigatórios do nó que estão vazios (nomes pra mostrar). */
export function camposFaltando(tipo: TipoNo, valores: Record<string, string> | undefined | null): string[] {
  const campos = NOS[tipo].campos
  return campos.filter(c => c.obrigatorio && campoVisivel(c, campos, valores) && !(valores?.[c.id] ?? '').trim()).map(c => c.rotulo)
}

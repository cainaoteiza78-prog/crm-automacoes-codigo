export type UserRole = 'mentorado' | 'mentor' | 'admin' | 'cs' | 'cx'

export type DocumentoTipo =
  | 'plano_acao'
  | 'dados_pessoais'
  | 'checklist_progresso'
  | 'controle_calls'
  | 'calculadora_precos'
  | 'registro_compras'
  | 'trafego_pago'
  | 'modelos_contratos'
  | 'checklist_acompanhamento'
  | 'pdf_boas_vindas'
  | 'video_boas_vindas'

export interface MentoradoProfile {
  id: string
  nome: string
  /** Usuário de login curto (primeiro nome padronizado). Null = ainda não gerado. */
  username: string | null
  /** Primeiro nome usado em automações de disparo ([first.name] em templates).
   *  Preenchido por CS/CX/admin. Null = ainda não preenchido (UI mostra fallback
   *  do split de `nome`, mas n8n só dispara quando preenchido explicitamente). */
  firstName: string | null
  /** Email do mentorado. OPCIONAL — null quando não foi informado (não há mais
   *  placeholder fabricado). Login é por username; email é só identificador extra. */
  email: string | null
  /** Código sequencial (0000, 0001, ...) dos mentorados SEM telefone. Senha inicial
   *  = este código; identificador interno permanente. Null para quem tem telefone. */
  codigoAcesso: string | null
  telefone: string
  instagram: string
  nicho: string
  produtoPrincipal: string
  fase: string
  dataInicioMentoria: string | null
  dataFimMentoria: string | null
  observacoes: string
  ativo: boolean
  /** Grupo WhatsApp 1:1 (mentoria.groups). Null se ainda não foi atribuído. */
  groupId: string | null
  /** Snapshot leve do grupo atribuído — preenchido pelo backend no GET. */
  group?: MentoradoGroupSummary | null
  createdAt: string
  updatedAt: string
}

export interface MentoradoGroupSummary {
  id: string
  name: string
  fupDay: number | null
  csResponsavel: string | null
}

export interface MentoradoDocument {
  id: string
  mentoradoId: string
  tipo: DocumentoTipo
  titulo: string
  conteudo: Record<string, unknown>
  arquivoUrl: string
  notas: string
  atualizadoPor: string | null
  createdAt: string
  updatedAt: string
}


// === Tarefas persistidas (uma por mentorado, salvas no Supabase) ===

export type TarefaStatus = 'pendente' | 'em_andamento' | 'concluida'
export type TarefaPrioridade = 'baixa' | 'media' | 'alta'
export type TarefaOrigem = 'primeira_semana' | 'custom'

export interface Tarefa {
  id: string
  mentoradoId: string
  titulo: string
  descricao: string
  categoria: string
  status: TarefaStatus
  prioridade: TarefaPrioridade
  ordem: number
  origem: TarefaOrigem
  criadaEm: string
  concluidaEm: string | null
}

// === Checklist System ===

export interface ChecklistItem {
  id: string
  texto: string
  concluido: boolean
  categoria: string
  /** URL opcional anexada ao item (link externo, arquivo no Drive/Dropbox, etc). */
  link?: string
}

export interface ChecklistTemplate {
  id: string
  nome: string
  descricao: string
  itens: Omit<ChecklistItem, 'id' | 'concluido'>[]
}

/** Template padrão: Checklist de Acompanhamento — Primeira Semana */
export const DEFAULT_CHECKLIST_TEMPLATE: ChecklistTemplate = { id: "fixture-checklist", nome: "Checklist de exemplo", descricao: "Etapas fictícias", itens: [{ texto: "Revise o exemplo", categoria: "Demo" }] }

export function getFaseColor(fase: string): string {
  if (fase === 'CANCELADOS') return 'bg-red-500/15 text-red-400 border-red-500/30'
  if (fase === 'ONBOARDING') return 'bg-blue-500/15 text-blue-400 border-blue-500/30'
  if (fase === 'BASE') return 'bg-purple-500/15 text-purple-400 border-purple-500/30'
  if (fase.startsWith('DIA')) return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
  // Meses
  return 'bg-green-500/15 text-green-400 border-green-500/30'
}

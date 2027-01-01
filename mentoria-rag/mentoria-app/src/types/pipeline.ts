export interface PipelineSection {
  id: string
  title: string
  position: number
  color: string
  cards: PipelineCard[]
}

export interface CrmPaymentEntry {
  method?: string
  amount?: number
  installments?: number
  noDownPayment?: boolean
  paymentDate?: string
  addedDate?: string
  appliedPercentFee?: number
  appliedFixedFee?: number
}

export interface PipelineCard {
  id: string
  sectionId: string
  mentoradoId: string | null
  title: string
  // Nome do grupo (mentoria.groups.name) do mentorado vinculado a este card,
  // sem o prefixo "Mentorado". Quando preenchido, a UI exibe este nome
  // em vez de `title` (que é o nome individual do mentorado).
  // Ex: card.title = "Isaac Souza" · card.groupName = "Isaac e Raissa".
  groupName: string | null
  description: string
  labels: string[]
  isTemplate: boolean
  position: number
  createdAt: string
  updatedAt: string
  // Campos vindos do CRM via webhook sale_completed (preenchidos pelo SDR + Closer)
  // -- Equipe / venda básica (já existiam) --
  sdr: string | null
  closer: string | null
  valorVenda: number | null
  metodoPg: string | null
  fonte: string | null
  mesFim: string | null
  crmLeadId: string | null
  instagram: string | null
  telefone: string | null
  email: string | null
  negociacao: string | null
  // -- Qualificação BANT/ICP (SDR) --
  icp: string | null
  budget: string | null
  authority: string | null
  needLevel: string | null
  urgencyLevel: string | null
  // -- Origem --
  funnel: string | null
  leadSource: string | null
  bookingDate: string | null
  // -- Observações --
  sdrObservation: string | null
  closerObservation: string | null
  // -- Venda detalhada --
  produtoVendido: string | null
  paymentMethods: CrmPaymentEntry[] | null
  // -- Mídia --
  callRecordingUrl: string | null
  // -- Demografia --
  sex: string | null
  isMarried: string | null
  // -- Tags + contato --
  crmTags: string[] | null
  leadContact: string | null
  // -- Histórico de funil --
  rescheduleCount: number | null
  rescheduleReason: string | null
  fupReason: string | null
  cancelReason: string | null
  // -- Status SQL --
  isSql: boolean | null
  sqlFailReasons: string[] | null
  sqlFailMoment: string | null
  sqlFailObservation: string | null
  // -- Snapshot bruto (fallback para campos não-tipados) --
  crmSnapshot: Record<string, unknown> | null
  /** Cláusula 2.2 do contrato (método de negociação) vinda do Win no CRM — o CS copia pro contrato. */
  clausulaPagamento: string | null
  // -- Atendente (CS/CX) responsável pelo mentorado vinculado --
  // Vem de mentoria_users.cs_id → resolve nome + role ('cs' | 'cx') do atendente.
  // Null quando o card não tem mentorado vinculado ou não há atribuição.
  csId: string | null
  csName: string | null
  csRole: string | null
}

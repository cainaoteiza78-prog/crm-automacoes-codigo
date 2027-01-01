export interface Meeting {
  id: string;
  // Lead
  leadName: string;
  leadContact: string;
  leadPhone: string;
  leadInstagram: string;
  icp: ICP;
  budget: string;
  authority: string;
  needLevel: Level;
  urgencyLevel: Level;
  // Evento
  funnel: Funnel;
  leadSource: LeadSource;
  scheduledDate: string;
  scheduledTime: string;
  /** Date (YYYY-MM-DD) when the SDR booked/scheduled this call. Defaults to "today" at creation; can be backdated by the SDR for retroactive entries. */
  bookingDate: string;
  /**
   * `false` quando `booking_date` não existe no banco e `bookingDate` foi
   * preenchido por fallback com a data da reunião — o caso de toda reunião
   * anterior à migration 20260417. Nessas, o intervalo entre agendar e
   * acontecer é DESCONHECIDO, não zero: quem mede esse gap tem que descartá-las
   * em vez de contá-las como "agendada no mesmo dia".
   */
  hasRealBookingDate: boolean;
  sdrObservation: string;
  // Atribuição
  sdrId: string;
  sdrName: string;
  closerId: string;
  closerName: string;
  // Status
  status: MeetingStatus;
  // Closer fields
  lossReasons: LossReason[];
  closerObservation: string;
  saleTotalValue: number;
  paymentMethods: PaymentEntry[];
  productSold: string;
  programEndMonth: string;
  /**
   * Vigência da mentoria vendida, em meses (1-12), escolhida pelo closer no Win.
   * 0 = venda anterior ao campo — nesses casos use `contractMonthsOf()` de
   * `@/lib/contract-utils`, que deriva o valor a partir de `programEndMonth`.
   */
  contractMonths: number;
  isSql: boolean;
  sqlFailReasons: SqlFailReason[];
  sqlFailMoment: string;
  sqlFailObservation: string;
  callRecordingUrl: string;
  // Demographics
  sex: 'Masculino' | 'Feminino' | '';
  isMarried: 'Sim' | 'Não' | '';
  // Reschedule / FUP / Cancel reasons
  /** Legado: um motivo só. Mantido para não perder o que já foi gravado. */
  rescheduleReason: string;
  /** Um motivo por remarcação — mesma ordem das remarcações. Fonte da KPI de motivos. */
  rescheduleReasons: string[];
  rescheduleCount: number;
  fupReason: string;
  cancelReason: string;
  // Refund / cancelamento de venda (admin-only). refundAmount > 0 = houve estorno.
  // Cancelamento integral: status = 'Venda cancelada' + refundAmount = saleTotalValue.
  // Reembolso parcial: status permanece 'Call realizada - Win' + refundAmount < total.
  // refundDate define o mês de competência do estorno (regime de caixa).
  refundAmount: number;
  refundDate: string;
  refundReason: string;
  /** Se true, a comissão do closer/SDR é mantida apesar do estorno (default false = comissão cai junto). */
  refundKeepCommission: boolean;
  refundBy: string;
  refundByName: string;
  refundAt: string;
  // Fim de semana — resposta de quem fez o trabalho. null = não respondido
  // (reuniões anteriores ao campo, criadas pelo closer ou pelo Calendly).
  /**
   * SDR, quando a Data de Agendamento cai no sáb/dom: "Você agendou essa reunião
   * TRABALHANDO em um final de semana?". null quando a data não é fim de semana.
   */
  bookedOnWeekend: boolean | null;
  /** Closer, ao classificar como Win: "Venda realizada no fim de semana?" (SIM pede 2ª confirmação). */
  soldOnWeekend: boolean | null;
  /** Sem uso: o fim de semana do SDR é automático (sem conferência do admin). */
  bookedOnWeekendConfirmed: boolean;
  /** Admin conferiu o SIM do closer — só então entra na comissão/bônus de fim de semana. */
  soldOnWeekendConfirmed: boolean;
  /**
   * Closer, no Win: "Algum pagamento pendente alinhado em contrato?". null = não
   * respondido (Win anterior à pergunta).
   */
  hasPendingPayment: boolean | null;
  /** Pagamentos combinados para depois (não entram no caixa; vão para o contrato). */
  pendingPayments: PendingPayment[];
  /**
   * Cláusula 2.2 (forma de pagamento) pronta para o contrato. Gerada pelo SERVIDOR a
   * partir da composição do pagamento e dos pendentes — o cliente nunca escreve aqui.
   * O mentoria-app mostra no card do mentorado com botão de copiar.
   */
  negotiationClause: string;
  // Tags
  tags: string[];
  // Archive
  isArchived: boolean;
  // Auto-agendamento (Calendly). Vazio em reuniões criadas manualmente pelo SDR.
  /** URI do scheduled_event no Calendly. Chave de idempotência do webhook. */
  calendlyEventUri: string;
  /** tracking_id gerado pelo quiz — correlaciona esta reunião com o lead no Clint. */
  calendlyTrackingId: string;
  // Meta
  createdAt: string;
  updatedAt: string;
}

/**
 * Taxa por número de parcelas (cartão de crédito tipicamente cobra mais em parcelas maiores).
 * Quando installments do PaymentEntry casa com `installments` desta linha, usa estas taxas
 * em vez de `percentFee`/`fixedFee` do PaymentMethodConfig pai.
 */
export interface InstallmentFee {
  /** Número exato de parcelas (1, 2, 3, ...). Match exato. */
  installments: number;
  /** Taxa percentual para esse número de parcelas. Se omitido, usa percentFee do config pai. */
  percentFee?: number;
  /** Taxa fixa (R$) para esse número de parcelas. Se omitido, usa fixedFee do config pai. */
  fixedFee?: number;
}

export interface PaymentMethodConfig {
  name: string;
  type: 'cartao' | 'pix' | 'boleto';
  fixedFee: number;
  percentFee: number;
  /** Taxas escalonadas por número de parcelas (apenas cartão). Se ausente/vazio, usa fixedFee/percentFee para qualquer parcela. */
  installmentFees?: InstallmentFee[];
  /**
   * Juros que a plataforma cobra do COMPRADOR no parcelamento, em % ao mês (Tabela Price).
   * Ausente/0 = sem juros (parcela = valor ÷ n). Só cartão e boleto. Ver `src/lib/juros.ts`.
   */
  buyerInterestRate?: number;
}

/** Pagamento combinado para depois da venda ("pagamento pendente alinhado em contrato"). */
export interface PendingPayment {
  amount: number;
  /** AAAA-MM-DD */
  dueDate: string;
  /** Forma combinada (ex.: "PIX na conta", "Cartão Zouti"). */
  method: string;
}

export interface PaymentEntry {
  method: string;
  amount: number;
  /** Parcelas (boleto e cartão parcelado). 1 ou undefined = à vista. */
  installments?: number;
  /** Boleto sem entrada: caixa do mês = 0; parcelas começam no mês seguinte como entries retroativas. */
  noDownPayment?: boolean;
  /**
   * Boleto COM entrada: valor da entrada informado pelo closer no popup. A entrada é a
   * parcela 1 e as demais dividem o resto: (amount − entrada) ÷ (installments − 1).
   * Vazio = a 1ª parcela é a entrada, com o mesmo valor das outras (amount ÷ installments).
   * Contrato vinculado à TMB usa sempre o valor de entrada da TMB.
   */
  downPaymentValue?: number;
  /** Data do pagamento (rastreio mensal de caixa). */
  paymentDate?: string;
  /** Negociação retroativa: data que esta entry foi adicionada (conta no mês desta data). */
  addedDate?: string;
  /**
   * Snapshot da taxa percentual aplicada no momento da venda. Travado para evitar recálculo
   * retroativo se o admin alterar PaymentMethodConfig.percentFee depois. Se ausente em vendas
   * antigas, o cálculo cai de volta para a config atual (com warning). Sempre preenchido em
   * vendas novas a partir desta migração.
   */
  appliedPercentFee?: number;
  /** Snapshot da taxa fixa aplicada no momento da venda. Mesma lógica de appliedPercentFee. */
  appliedFixedFee?: number;
  /**
   * Snapshot dos juros do comprador (% a.m.) no momento da venda — a parcela do contrato
   * não muda se o admin atualizar a taxa depois. Ausente = usa a config atual.
   */
  appliedInterestRate?: number;
  /** Valor de cada parcela que o comprador paga (com juros), travado junto do snapshot. */
  installmentValue?: number;
  /**
   * Boleto parcelado: parcelas efetivamente pagas (registradas pelo admin via Recebíveis).
   * Cada item: `idx` = nº da parcela (1-based), `paidDate` = data efetiva do pagamento (pode
   * ser anterior, igual ou posterior ao vencimento, suportando pagamento atrasado).
   *
   * Semântica de caixa:
   *  - VGV (faturamento bruto) NÃO é afetado por esse campo — continua atribuído ao mês da entry.
   *  - Caixa líquido da parcela `idx` conta no MÊS de `paidDate` (não no mês de vencimento).
   *  - Convenção da 1ª parcela com entrada (!noDownPayment): SEMPRE conta no mês da venda
   *    automaticamente, sem precisar estar em `paidParcelas`. Adicionar idx=1 aqui quando há
   *    entrada é redundante e duplicaria caixa — UI bloqueia.
   *  - Boleto sem entrada (noDownPayment): nenhuma parcela é assumida automaticamente, todas
   *    contam só via `paidParcelas`.
   *
   * `source: 'tmb'` = baixa automática pelo webhook Financeiro da TMB; `tmbParcelaId` é o
   * GUID da parcela lá (detecta duas parcelas TMB caindo no mesmo idx). Sem `source` = manual.
   */
  paidParcelas?: PaidParcela[];
  /**
   * Valores reais do boleto na TMB, gravados quando a entry é vinculada a um pedido (e
   * atualizados a cada sincronização). Só dão o VALOR das parcelas: o formato (com ou
   * sem entrada, nº de parcelas, baixas) continua o que o closer lançou.
   *  - Com entrada: idx 1 = `entrada` da TMB, demais = `parcela`.
   *  Exemplo apenas ilustrativo de valor monetário; nenhum valor fixo é necessário para este contrato.
   *    cronograma do CRM — o admin confere essas vendas na carteira de Recebíveis.
   */
  tmb?: TmbCronograma;
}

export interface PaidParcela {
  idx: number;
  paidDate: string;
  source?: 'tmb';
  tmbParcelaId?: string;
  /** Valor da parcela (sem juros) informado pela TMB na baixa — prevalece sobre o cálculo. */
  valor?: number;
  /** Quanto a TMB repassou desta parcela (valor − taxas) — é o líquido real. */
  repasse?: number;
}

export interface TmbCronograma {
  pedidoId: number;
  /** Valor do boleto de entrada (`valor_entrada`). */
  entrada: number;
  /** Valor de cada parcela depois da entrada (`valor_parcela`, sem juros). */
  parcela: number;
  /** Nº de parcelas depois da entrada (`parcelas` da TMB). */
  parcelas: number;
  /** Taxa de administração da TMB em % (`taxa_administracao`). */
  taxaPct: number;
}

export type ICP =
  | 'ICP01 - Inconsciente'
  | 'ICP02 - Interessado'
  | 'ICP03 - Empreendedor'
  | 'ICP04 - Empresário';

export type Level = '0' | '1' | '2' | '3' | '4' | '5' | 'Não definido';

export type Funnel = 'Social Selling' | 'Front' | 'Webinar';

export type LeadSource =
  | 'Front [EMP]'
  | 'Webinar'
  | 'SS - Abordagem Inbound'
  | 'SS - Abordagem Outbound'
  | 'SS - Enviou mensagem'
  | 'SS - Comentou em publicação'
  | 'SS - Respondeu stories'
  | 'ISCA - Fornecedores'
  | 'Aplicação direta'
  | 'Indicação'
  | 'Renovação';

// 'Agendada' foi removido do domínio: toda call nasce 'Confirmada'.
export type MeetingStatus =
  | 'Confirmada'
  | 'Call realizada - Win'
  | 'Venda cancelada'
  | 'Call Realizada - FUP'
  | 'Call Realizada - Loss'
  | 'Em remarcação'
  | 'Noshow'
  | 'Remarcação confirmada'
  | 'Cancelada';

export type LossReason = 'Budget' | 'Decisor' | 'Necessidade' | 'Timing';
export type SqlFailReason = 'Budget' | 'Necessidade' | 'Consciência';

export interface BudgetRange {
  id: string;
  label: string;
  minValue: number | null;
  maxValue: number | null;
}

export interface BudgetCategory {
  id: string;
  name: string;
  ranges: BudgetRange[];
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  fieldChanged: string | null;
  oldValue: string | null;
  newValue: string | null;
  performedBy: string;
  performedByName: string;
  performedByRole: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'sdr' | 'closer';
  email: string;
  phone: string;
  avatarUrl: string;
  isActive: boolean;
  /** Sobe ao mudar senha/papel/ativo/username (migration 20261027); 0 se a coluna ainda não existe. */
  tokenVersion?: number;
  dailyGoalCalls: number;
  dailyGoalMeetings: number;
  monthlyGoal: number;
  /** Slug de atribuição do closer — vira o ?utm_source= dos links de pagamento. */
  utmSlug: string;
  /** Permissões avulsas ligadas pelo admin (src/lib/permissoes.ts). Vazio = só o do papel. */
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DailyPerformance {
  id: string;
  userId: string;
  userName: string;
  userRole: 'sdr' | 'closer';
  date: string;
  sdrCallsMade: number;
  sdrMeetingsScheduled: number;
  sdrMeetingsConfirmed: number;
  sdrLeadsContacted: number;
  sdrNoshows: number;
  sdrNovasAbordagens: number;
  sdrLeadsAtivados: number;
  sdrFupsRealizados: number;
  sdrConvites: number;
  sdrConfirmadas: number;
  sdrObservation: string;
  closerMeetingsDone: number;
  closerWins: number;
  closerLosses: number;
  closerFups: number;
  closerTotalSold: number;
  closerObservation: string;
  closerDailyReport: string;
  sdrDailyReport: string;
  createdAt: string;
  updatedAt: string;
}

function todayLocalISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function emptyMeetingForm(): Partial<Meeting> {
  return {
    leadName: '',
    leadContact: '',
    leadPhone: '',
    leadInstagram: '',
    icp: undefined, // SDR escolhe; sem pré-seleção
    budget: '',
    authority: '',
    needLevel: 'Não definido',
    urgencyLevel: 'Não definido',
    funnel: undefined,
    leadSource: undefined,
    scheduledDate: '',
    scheduledTime: '09:00',
    bookingDate: todayLocalISO(),
    hasRealBookingDate: true,
    sdrObservation: '',
    sdrId: '',
    sdrName: '',
    closerId: '',
    closerName: '',
    // Status inicial de toda reunião nova (antes era 'Agendada').
    status: 'Confirmada',
    lossReasons: [],
    closerObservation: '',
    saleTotalValue: 0,
    paymentMethods: [],
    productSold: '',
    programEndMonth: '',
    contractMonths: 0,
    isSql: true,
    sqlFailReasons: [],
    sqlFailMoment: '',
    sqlFailObservation: '',
    callRecordingUrl: '',
    sex: '',
    isMarried: '',
    tags: [],
    bookedOnWeekend: null,
    soldOnWeekend: null,
    bookedOnWeekendConfirmed: false,
    soldOnWeekendConfirmed: false,
    hasPendingPayment: null,
    pendingPayments: [],
    negotiationClause: '',
    rescheduleReason: '',
    rescheduleReasons: [],
    rescheduleCount: 0,
    fupReason: '',
    cancelReason: '',
    refundAmount: 0,
    refundDate: '',
    refundReason: '',
    refundKeepCommission: false,
    refundBy: '',
    refundByName: '',
    refundAt: '',
  };
}

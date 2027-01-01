/**
 * Tipos da DRE — lançamentos manuais (custos, despesas, salários não-comerciais,
 * impostos) e os valores manuais do mês.
 *
 * Os shapes espelham as tabelas de `scripts/sql/financeiro-dre.sql` em snake_case,
 * porque as rotas devolvem as linhas cruas do Supabase. O body das rotas, esse sim, é camelCase.
 */

export interface Lancamento {
  id: string;
  competencia: string;        // 'YYYY-MM-01'
  categoria: string;          // id de CategoriaDef (src/lib/dre-categories.ts)
  descricao: string;
  valor: number;              // sempre >= 0; o sinal vem do bucket da categoria
  /**
   * Só receitas: o VGV (faturamento bruto) da linha. `valor` é o caixa. 0 = sem VGV próprio,
   * a DRE usa `valor` nas duas colunas. Zero nos demais buckets.
   */
  valor_bruto: number;
  fornecedor: string;
  pessoa: string;
  cargo: string;
  plataforma: string;
  funil: string;
  recorrencia_id: string | null;
  origem: 'manual' | 'recorrencia';
  /** Valor herdado da recorrência foi alterado neste mês. */
  editado: boolean;
  observacao: string;
  deleted_at: string | null;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
}

export interface Recorrencia {
  id: string;
  categoria: string;
  descricao: string;
  valor_padrao: number;
  /** VGV padrão das receitas recorrentes (ver `Lancamento.valor_bruto`). */
  valor_bruto_padrao: number;
  fornecedor: string;
  pessoa: string;
  cargo: string;
  plataforma: string;
  funil: string;
  mes_inicio: string;         // 'YYYY-MM-01'
  mes_fim: string | null;     // null = sem fim
  ativo: boolean;
  observacao: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface FinanceiroMes {
  competencia: string;        // 'YYYY-MM-01'
  caixa_em_conta: number;
  meta: number;
  observacao: string;
  fechado: boolean;
  updated_by: string;
  updated_at: string;
}

/** Payload de criação/edição de lançamento (camelCase, como a API recebe). */
export interface LancamentoInput {
  competencia: string;
  categoria: string;
  descricao: string;
  valor: number;
  /** Receitas: VGV da linha, quando difere do caixa (`valor`). */
  valorBruto?: number;
  fornecedor?: string;
  pessoa?: string;
  cargo?: string;
  plataforma?: string;
  funil?: string;
  observacao?: string;
  /** Cria também o template de recorrência, que replica nos meses seguintes. */
  recorrente?: boolean;
  /** Último mês da recorrência ('YYYY-MM-01'). Vazio = sem fim. */
  recorrenteAte?: string;
}

/** Item de um lote: o lançamento sem a competência, que é comum a todos. */
export type LancamentoLoteItem = Omit<LancamentoInput, 'competencia' | 'recorrente' | 'recorrenteAte'>;

/** Payload da criação em lote (lista colada da planilha ou digitada na grade). */
export interface LancamentoLoteInput {
  competencia: string;
  itens: LancamentoLoteItem[];
  /** Marca TODOS os itens do lote como recorrentes. */
  recorrente?: boolean;
  recorrenteAte?: string;
}

/**
 * Item do painel de recorrências: liga/desliga a repetição de um lançamento que JÁ existe.
 * `mesFim` vazio = repete sem prazo; ignorado quando `recorrente` é false.
 */
export interface RecorrenciaAplicarItem {
  lancamentoId: string;
  recorrente: boolean;
  mesFim?: string;
}

export interface RecorrenciaAplicarResultado {
  ligadas: number;
  atualizadas: number;
  desligadas: number;
  erros: string[];
}

/** Agregado de `ad_spend` do mês, calculado no servidor. */
export interface AdSpendMonthAggregate {
  /** false quando a tabela não existe ou não há nenhuma linha no mês. */
  disponivel: boolean;
  total: number;
  porFunil: Record<string, number>;
  /** Última vez que o sync do n8n escreveu. */
  syncedAt: string | null;
}

/**
 * Funil sentinela para receita que existe na Ticto mas fica FORA do resultado por
 * decisão do negócio (hoje: "Mentoria Decants Lucrativos"). Diferente de funil vazio,
 * que significa "produto novo, ninguém classificou ainda" e vira aviso na tela.
 */
export const FUNNEL_FORA_DRE = 'Fora da DRE';

/** Agregado de `ticto_sales` do mês, calculado no servidor. Só o funil Front. */
export interface TictoMonthAggregate {
  disponivel: boolean;
  /** Σ amount dos itens aprovados. NUNCA order_total (é o total do pedido repetido por item). */
  faturamentoBruto: number;
  /** Σ commission — o que efetivamente cai na conta do produtor. */
  faturamentoLiquido: number;
  taxas: number;
  /**
   * Decomposição por `role`: isca (produto principal), order bumps, upsell e downsell.
   * `outros` é o item do funil Front que ninguém classificou — fica visível em vez de
   * ser somado à isca, senão um upsell novo entra no relatório disfarçado de isca.
   */
  decomposicao: { isca: number; bumps: number; upsell: number; downsell: number; outros: number };
  insatisfacao: { reclamado: number; reembolsado: number; chargeback: number };
  /** Receita da Ticto sem funil definido — não entra em lugar nenhum até ser classificada. */
  naoMapeado: { total: number; produtos: string[] };
  syncedAt: string | null;
}

/** Resposta dos endpoints em modo range: um agregado por mês 'YYYY-MM'. */
export type PorMes<T> = Record<string, T>;

// ============================================================
// DASHBOARD DO FUNIL FRONT
// ============================================================

/** Papel do item dentro do funil Front. */
export type FrontRole = 'isca' | 'bump' | 'upsell' | 'downsell' | 'outro';

export const FRONT_ROLE_LABEL: Record<FrontRole, string> = {
  isca: 'Front (isca)',
  bump: 'Order bumps',
  upsell: 'Upsell',
  downsell: 'Downsell',
  outro: 'Não classificado',
};

/** Uma oferta/produto vendido no funil, agregado no mês. */
export interface FrontOfertaRow {
  nome: string;
  papel: FrontRole;
  /** Quantas linhas de venda (itens) — não é o número de pedidos. */
  itens: number;
  bruto: number;
  liquido: number;
  /** bruto / itens. */
  ticket: number;
}

/** Um ponto da série histórica do Front. */
export interface FrontSeriePonto {
  mes: string;            // 'YYYY-MM'
  label: string;          // 'jan/26'
  bruto: number;
  liquido: number;
  isca: number;
  bumps: number;
  upsell: number;
  downsell: number;
  /** Itens do Front sem papel definido — a barra empilhada fecha com o bruto. */
  outros: number;
  pedidos: number;
  investimento: number;
  /** líquido − investimento. */
  lucro: number;
  roas: number;
}

/** Dashboard completo do funil Front num mês. */
export interface FrontDashboard {
  disponivel: boolean;
  mes: string;
  faturamentoBruto: number;
  faturamentoLiquido: number;
  taxas: number;
  porPapel: Record<FrontRole, { bruto: number; liquido: number; itens: number; pedidos: number }>;
  /** `order_id` distintos aprovados no mês. */
  pedidos: number;
  /** Pedidos que contêm a isca — a base do funil. */
  pedidosIsca: number;
  /** E-mails distintos que compraram. */
  compradores: number;
  ticketMedio: number;
  /** Take rate em % sobre os pedidos de isca. */
  aproveitamento: {
    bump: number;
    upsell: number;
    downsell: number;
    pedidosComBump: number;
  };
  ofertas: FrontOfertaRow[];
  pagamento: Record<string, { bruto: number; pedidos: number }>;
  /** Valor e quantidade por status cru da Ticto (authorized, waiting_payment, ...). */
  status: Record<string, { valor: number; itens: number }>;
  insatisfacao: { reembolsado: number; chargeback: number; itens: number };
  /** Investimento em ads atribuído ao funil Front no mês. */
  investimento: number;
  /** investimento / pedidos de isca. */
  cac: number;
  /** bruto / investimento. */
  roas: number;
  /** líquido − investimento: o que o funil deixou depois do tráfego. */
  lucroFront: number;
  serieDiaria: { dia: string; bruto: number; pedidos: number }[];
  serie: FrontSeriePonto[];
  syncedAt: string | null;
}

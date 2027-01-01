import type { PaymentMethodConfig } from '@/types/meeting';

// Métodos de boleto que NÃO entram na carteira de Recebíveis.
// Decisão de negócio (2026-06-08): o boleto válido é o emitido pela TMB ("Boleto TMB").
// O método genérico "Boleto" foi descontinuado — contratos com ele não são contabilizados
// aqui (gráfico, KPIs, contratos e inadimplência). Comparação case-insensitive.
export const EXCLUDED_BOLETO_METHODS = new Set(['boleto']);

export function isExcludedBoletoMethod(method: string | null | undefined): boolean {
  return EXCLUDED_BOLETO_METHODS.has((method || '').trim().toLowerCase());
}

/**
 * Todo boleto é contrato da carteira — em qualquer formato, inclusive com entrada
 * e inclusive de parcela única.
 *
 * `calcCaixaForEntry` devolve 0 para boleto em qualquer formato: o dinheiro só
 * entra quando a parcela é baixada aqui. Deixar qualquer formato de fora da
 * carteira criaria uma venda invisível — valor no VGV que nunca vira caixa nem
 * aparece como recebível, porque não existe onde dar a baixa.
 *
 * Antes, o boleto COM entrada de 1 parcela caía nesse buraco ao mesmo tempo em
 * que a "entrada" era contada como paga no ato (dinheiro não confirmado no
 * faturamento líquido). Os dois lados foram corrigidos juntos.
 */
export function isRecebivel(config: PaymentMethodConfig | undefined): boolean {
  return config?.type === 'boleto';
}

/**
 * Rótulo da parcela na MESMA numeração do painel da TMB.
 *
 * Internamente o boleto COM entrada guarda a entrada como idx 1 (12x no CRM =
 * entrada + 11 na TMB), enquanto a TMB chama a entrada de parcela 0 e a 1ª
 * mensalidade de "parcela 1". Exibir o idx cru fez o admin baixar a entrada
 * A referência de data da parcela é usada para determinar a competência correspondente.
 * parcela paga ficou como vencida. Sem entrada, as duas numerações já coincidem.
 */
export function parcelaLabel(idx: number, total: number, noDownPayment: boolean | undefined): string {
  if (noDownPayment || total <= 1) return `${idx}/${total}`;
  return idx === 1 ? 'Entrada' : `${idx - 1}/${total - 1}`;
}

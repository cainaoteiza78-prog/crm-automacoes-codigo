/**
 * Aritmética de competência ('YYYY-MM') para a recorrência da DRE.
 *
 * A UI pergunta "por quantos meses repete?" — a API guarda o mês final. A conversão vive
 * aqui para os dois modais (lançamento avulso e lista) não divergirem na contagem.
 */

/** 'YYYY-MM' (ou 'YYYY-MM-01') + n meses → 'YYYY-MM'. Usa Date.UTC para não pegar fuso. */
export function addMeses(month: string, n: number): string {
  const m = /^(\d{4})-(\d{2})/.exec(month.trim());
  if (!m) return month;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/**
 * Último mês de uma recorrência de `qtd` meses contados A PARTIR de `month` (inclusive):
 * qtd=1 é só o mês atual, qtd=12 vai até o 11º mês seguinte. `qtd` inválido ou < 1
 * devolve '' = sem prazo.
 */
export function mesFinalPorQuantidade(month: string, qtd: number): string {
  if (!Number.isFinite(qtd) || qtd < 1) return '';
  return addMeses(month, Math.floor(qtd) - 1);
}

/**
 * Inverso de `mesFinalPorQuantidade`: quantos meses uma recorrência que vai de `inicio` a
 * `fim` cobre, contando os dois extremos. A tela pergunta "por quantos meses?" mas o banco
 * guarda o mês final — abrir uma recorrência existente exige desfazer a conta.
 * `fim` vazio (sem prazo) ou anterior ao início devolve 0.
 */
export function quantidadeMeses(inicio: string, fim: string | null): number {
  if (!fim) return 0;
  const a = /^(\d{4})-(\d{2})/.exec(inicio.trim());
  const b = /^(\d{4})-(\d{2})/.exec(fim.trim());
  if (!a || !b) return 0;
  const meses = (Number(b[1]) - Number(a[1])) * 12 + (Number(b[2]) - Number(a[2]));
  return meses < 0 ? 0 : meses + 1;
}

/** 'YYYY-MM' → 'agosto de 2026'. */
export function labelCompetencia(month: string): string {
  const m = /^(\d{4})-(\d{2})/.exec(month.trim());
  if (!m) return month;
  return new Date(Number(m[1]), Number(m[2]) - 1, 1)
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

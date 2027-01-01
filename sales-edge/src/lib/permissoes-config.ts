/**
 * Constantes de permissão sem dependência de servidor: a tela Perfis e o
 * popup da reunião importam daqui. O leitor do banco fica em permissoes.ts.
 */

/**
 * Permissões avulsas que o admin liga por pessoa na tela Perfis
 * (coluna user_profiles.permissions, migration 20261202).
 * Valem só para closer: o admin já pode tudo, e o SDR escolhe o closer no
 * próprio agendamento.
 */
export const PERMISSOES = {
  meeting_transfer_give: {
    titulo: 'Passar reunião para outro closer',
    descricao: 'Troca o closer de uma reunião dele por outro closer ativo.',
  },
  meeting_transfer_take: {
    titulo: 'Pegar reunião de outro closer',
    descricao: 'Vê as reuniões em aberto dos colegas e assume uma para si.',
  },
} as const;

export type Permissao = keyof typeof PERMISSOES;
export const LISTA_PERMISSOES = Object.keys(PERMISSOES) as [Permissao, ...Permissao[]];

/**
 * Só reunião em aberto troca de mãos pelo closer. Resultado já lançado (Win,
 * Loss, Noshow, venda cancelada) fica com quem atendeu: passar um Loss ou um
 * Noshow adiante melhoraria a conversão de quem passou, e mover um Win
 * mudaria a comissão. Essas o admin continua podendo reatribuir.
 */
export const STATUS_TRANSFERIVEIS = new Set([
  'Agendada', // legado
  'Confirmada',
  'Em remarcação',
  'Remarcação confirmada',
  'Call Realizada - FUP',
]);

export function statusTransferivel(status: string | null | undefined): boolean {
  return STATUS_TRANSFERIVEIS.has(String(status || ''));
}

export function normalizarPermissoes(v: unknown): Permissao[] {
  if (!Array.isArray(v)) return [];
  return v.filter((p): p is Permissao => typeof p === 'string' && p in PERMISSOES);
}

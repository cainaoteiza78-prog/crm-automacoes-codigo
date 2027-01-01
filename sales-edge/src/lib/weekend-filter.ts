import type { Meeting } from '@/types/meeting';

/** Papel escolhido no filtro de fim de semana da aba Reuniões ('' = SDR e Closer). */
export type PapelFimDeSemana = '' | 'sdr' | 'closer';

/**
 * Data efetiva (YYYY-MM-DD) no fuso de São Paulo. Para timestamps (com 'T'), converte
 * de UTC pro horário de Brasília antes de extrair a data — evita que um registro de
 * sexta 22h (BRT) seja contado como sábado (UTC). Datas puras (YYYY-MM-DD) passam direto.
 */
export function effectiveDateBR(s: string | undefined): string {
  if (!s) return '';
  if (s.length > 10 && s.includes('T')) {
    const d = new Date(s);
    if (isNaN(d.getTime())) return s.slice(0, 10);
    return d.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  }
  return s.slice(0, 10);
}

/** Dia da semana (0 = domingo … 6 = sábado) de uma data YYYY-MM-DD; -1 se inválida. */
function diaDaSemana(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return -1;
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** True se a data (YYYY-MM-DD) cai num sábado ou domingo. */
export function isFimDeSemanaISO(iso: string | undefined): boolean {
  const wd = diaDaSemana((iso || '').slice(0, 10));
  return wd === 0 || wd === 6;
}

/** Segunda-feira seguinte a um sábado/domingo (YYYY-MM-DD). */
function segundaSeguinte(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + (dt.getUTCDay() === 6 ? 2 : 1));
  return dt.toISOString().slice(0, 10);
}

/**
 * Agendamento de fim de semana do SDR (automático, sem conferência do admin):
 *  - a Data de Agendamento (`bookingDate`) cai em sábado ou domingo;
 *  - o SDR confirmou no popup "Você agendou essa reunião TRABALHANDO em um final de semana?";
 *  - o lançamento no sistema (`createdAt`, em BRT) foi até a segunda-feira seguinte —
 *    trava contra marcar um sábado retroativo dias depois.
 */
export function agendamentoFimDeSemana(
  m: Pick<Meeting, 'bookingDate' | 'bookedOnWeekend' | 'createdAt'>,
): boolean {
  if (m.bookedOnWeekend !== true) return false;
  const agendada = (m.bookingDate || '').slice(0, 10);
  if (!isFimDeSemanaISO(agendada)) return false;
  const lancada = effectiveDateBR(m.createdAt);
  return !!lancada && lancada <= segundaSeguinte(agendada);
}

/**
 * A reunião entra no filtro "Só fim de semana"?
 *  - SDR: agendamento de fim de semana (regra automática acima).
 *  - Closer: respondeu e confirmou SIM em "Venda realizada no fim de semana?".
 * Sem papel, basta um dos dois.
 */
export function marcadaFimDeSemana(
  m: Pick<Meeting, 'bookingDate' | 'bookedOnWeekend' | 'createdAt' | 'soldOnWeekend'>,
  papel: PapelFimDeSemana,
): boolean {
  if (papel === 'sdr') return agendamentoFimDeSemana(m);
  if (papel === 'closer') return m.soldOnWeekend === true;
  return agendamentoFimDeSemana(m) || m.soldOnWeekend === true;
}

/**
 * A reunião conta como fim de semana NA COMISSÃO da pessoa deste papel?
 *  - SDR: agendamento de fim de semana (automático, confirmado pelo próprio SDR).
 *  - Closer: "Venda realizada no fim de semana?" = SIM + CONFERIDO pelo admin.
 */
export function fimDeSemanaConferido(
  m: Pick<Meeting, 'bookingDate' | 'bookedOnWeekend' | 'createdAt' | 'soldOnWeekend' | 'soldOnWeekendConfirmed'>,
  role: 'sdr' | 'closer',
): boolean {
  return role === 'sdr'
    ? agendamentoFimDeSemana(m)
    : m.soldOnWeekend === true && m.soldOnWeekendConfirmed === true;
}

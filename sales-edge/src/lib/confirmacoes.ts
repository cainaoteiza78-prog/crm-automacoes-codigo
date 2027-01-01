import type { Meeting } from '@/types/meeting';

/** Contabiliza agendamentos pelo período da call, mantendo a base comum dos indicadores derivados. */
export function contarConfirmacoes(
  meetings: Pick<Meeting, 'scheduledDate'>[],
  dateFrom: string,
  dateTo: string,
  filtro?: (m: Meeting) => boolean,
): number {
  return meetings.filter(m => {
    const data = (m.scheduledDate || '').slice(0, 10);
    if (!data) return false;
    if (dateFrom && data < dateFrom) return false;
    if (dateTo && data > dateTo) return false;
    return !filtro || filtro(m as Meeting);
  }).length;
}

/**
 * Vigência do contrato de mentoria (em meses).
 *
 * O CRM já tinha DOIS jeitos indiretos de saber quanto tempo de mentoria foi
 * vendido — e nenhum deles era um número direto:
 *   1. `meeting.programEndMonth` ("AGO/27"), preenchido pelo closer no Win;
 *   2. `settings.productModules[].duracaoMeses`, a duração-padrão por produto,
 *      usada só no auto-create do mentorado.
 *
 * `meeting.contractMonths` passa a ser a fonte direta: 1 a 12 meses escolhidos
 * pelo closer no popup do Win. Para vendas antigas (gravadas antes do campo),
 * o valor é DERIVADO da distância entre a data da call e o mês de fim do
 * programa — por isso `contractMonthsOf()` deve ser usado em vez de ler o campo
 * cru sempre que o número alimentar uma KPI.
 */
import { Meeting } from '@/types/meeting';

const MONTHS_UPPER = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

export const MIN_CONTRACT_MONTHS = 1;
export const MAX_CONTRACT_MONTHS = 12;

/** Teto de sanidade para o valor derivado de vendas legadas (contrato de 2 anos). */
const MAX_DERIVED_MONTHS = 24;

/**
 * "AGO/27" | "ago./27" | "AGO/2027" → { year: 2027, monthIdx: 7 }.
 * Retorna null quando o formato não é reconhecido (dado legado livre).
 */
export function parseProgramEndMonth(value: string): { year: number; monthIdx: number } | null {
  if (!value) return null;
  const parts = value.replace(/\./g, '').split('/');
  if (parts.length !== 2) return null;
  const monthIdx = MONTHS_UPPER.indexOf(parts[0].trim().toUpperCase().slice(0, 3));
  if (monthIdx < 0) return null;
  const yearRaw = parts[1].trim();
  if (!/^\d{2}(\d{2})?$/.test(yearRaw)) return null;
  const year = yearRaw.length === 2 ? 2000 + parseInt(yearRaw, 10) : parseInt(yearRaw, 10);
  return { year, monthIdx };
}

/** { 2027, 7 } → "AGO/27" — mesmo formato que o MonthYearPicker grava (format="upper"). */
export function formatProgramEndMonth(year: number, monthIdx: number): string {
  return `${MONTHS_UPPER[monthIdx]}/${String(year).slice(2)}`;
}

/**
 * Data da call + N meses → mês de fim do programa ("AGO/27").
 * Retorna '' quando a data da call não é utilizável.
 */
export function programEndMonthFromMonths(scheduledDate: string, months: number): string {
  if (!scheduledDate || !months) return '';
  const m = scheduledDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  const startYear = parseInt(m[1], 10);
  const startMonthIdx = parseInt(m[2], 10) - 1;
  const total = startYear * 12 + startMonthIdx + months;
  return formatProgramEndMonth(Math.floor(total / 12), total % 12);
}

/**
 * Vigência derivada da distância entre a data da call e o mês de fim do programa.
 * Só serve de fallback para vendas gravadas antes de `contractMonths` existir.
 * Retorna 0 quando não dá para inferir (sem data, sem mês fim, ou valor absurdo).
 */
export function derivedContractMonths(meeting: Pick<Meeting, 'scheduledDate' | 'programEndMonth'>): number {
  const end = parseProgramEndMonth(meeting.programEndMonth || '');
  if (!end) return 0;
  const m = (meeting.scheduledDate || '').match(/^(\d{4})-(\d{2})/);
  if (!m) return 0;
  const startTotal = parseInt(m[1], 10) * 12 + (parseInt(m[2], 10) - 1);
  const diff = (end.year * 12 + end.monthIdx) - startTotal;
  if (diff < MIN_CONTRACT_MONTHS || diff > MAX_DERIVED_MONTHS) return 0;
  return diff;
}

/** Vigência em meses de uma venda: campo explícito, com fallback derivado. 0 = desconhecida. */
export function contractMonthsOf(meeting: Pick<Meeting, 'contractMonths' | 'scheduledDate' | 'programEndMonth'>): number {
  const explicit = Number(meeting.contractMonths) || 0;
  if (explicit > 0) return explicit;
  return derivedContractMonths(meeting);
}

/**
 * Média de vigência das vendas informadas. Vendas sem vigência conhecida ficam
 * de fora da média (em vez de entrar como zero e puxar o número para baixo).
 * Retorna null quando nenhuma venda tem vigência — a UI mostra "—".
 */
export function avgContractMonths(
  meetings: Pick<Meeting, 'contractMonths' | 'scheduledDate' | 'programEndMonth'>[],
): { avg: number; withData: number; total: number } | null {
  const values = meetings.map(contractMonthsOf).filter(v => v > 0);
  if (values.length === 0) return null;
  const avg = values.reduce((s, v) => s + v, 0) / values.length;
  return { avg, withData: values.length, total: meetings.length };
}

/** 6.5 → "6,5 meses" · 6 → "6 meses" · 1 → "1 mês" */
export function fmtMonths(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  const label = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace('.', ',');
  return `${label} ${rounded === 1 ? 'mês' : 'meses'}`;
}

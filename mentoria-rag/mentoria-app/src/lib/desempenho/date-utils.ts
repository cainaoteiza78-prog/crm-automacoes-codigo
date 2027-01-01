/**
 * Utilities de data pra feature de Desempenho.
 *
 * Convenção: "competência" é sempre `YYYY-MM-01` (primeiro dia do mês) pra
 * casar com CHECK constraint `competencia = date_trunc('month', competencia)`
 * das tabelas `staff_grupo_metricas` e `staff_ajustes`.
 *
 * Time zone: cálculos de "mês corrente" usam America/Sao_Paulo (TZ do projeto).
 */

/**
 * Competência do mês atual em SP, formato 'YYYY-MM-01'.
 */
export function currentCompetenciaSP(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date())
  const y = parts.find(p => p.type === 'year')?.value ?? '2026'
  const m = parts.find(p => p.type === 'month')?.value ?? '01'
  return `${y}-${m}-01`
}

/**
 * Converte uma competência ('YYYY-MM-01' ou 'YYYY-MM') em range [inicio, fim).
 * `fim` é o primeiro dia do mês seguinte (exclusive).
 *
 * Aceita formato curto 'YYYY-MM' por conveniência da UI/query param.
 */
export function monthRangeFromCompetencia(comp: string): {
  inicio: string
  fim: string
} {
  // Normaliza 'YYYY-MM' → 'YYYY-MM-01'
  const normalized = /^\d{4}-\d{2}$/.test(comp) ? `${comp}-01` : comp

  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) {
    throw new Error(`Competência inválida: ${comp}`)
  }

  const year = Number(match[1])
  const month = Number(match[2])

  const inicio = `${year}-${String(month).padStart(2, '0')}-01`

  const nextMonth = month === 12 ? 1 : month + 1
  const nextYear = month === 12 ? year + 1 : year
  const fim = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`

  return { inicio, fim }
}

/**
 * Competência do mês anterior. Útil pra alerta de rescisão.
 */
export function previousCompetencia(comp: string): string {
  const normalized = /^\d{4}-\d{2}$/.test(comp) ? `${comp}-01` : comp
  const match = normalized.match(/^(\d{4})-(\d{2})-\d{2}$/)
  if (!match) throw new Error(`Competência inválida: ${comp}`)
  const year = Number(match[1])
  const month = Number(match[2])
  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear = month === 1 ? year - 1 : year
  return `${prevYear}-${String(prevMonth).padStart(2, '0')}-01`
}

/**
 * Range da semana corrente em SP (segunda 00:00 até agora). Usado pelo KPI 1.
 * Retorna ISO strings UTC pra passar direto em queries TIMESTAMPTZ.
 */
export function currentWeekRangeSP(): { fromISO: string; toISO: string } {
  // Hoje em SP
  const now = new Date()
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric', month: '2-digit', day: '2-digit',
    weekday: 'short',
  }).formatToParts(now)
  const y = Number(parts.find(p => p.type === 'year')!.value)
  const m = Number(parts.find(p => p.type === 'month')!.value)
  const d = Number(parts.find(p => p.type === 'day')!.value)
  const wd = parts.find(p => p.type === 'weekday')!.value.toLowerCase()
  // 'sun','mon','tue','wed','thu','fri','sat' → offset pra segunda
  const offsetMap: Record<string, number> = {
    mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6,
  }
  const offset = offsetMap[wd] ?? 0

  // Segunda em SP = hoje SP menos offset dias, 00:00:00 SP.
  // Pra converter "00:00 SP" em UTC, somamos o offset do TZ. SP = UTC-3 (sem DST).
  const mondaySP = new Date(Date.UTC(y, m - 1, d - offset, 3, 0, 0)) // 00:00 SP = 03:00 UTC
  return { fromISO: mondaySP.toISOString(), toISO: now.toISOString() }
}

/**
 * Conta dias úteis (seg-sex em SP) entre duas datas, inclusivo das duas pontas.
 * Usado pra "quantos dias úteis o mentorado levou pra completar o checklist".
 */
export function countBusinessDaysSP(fromISO: string, toISO: string): number {
  const from = new Date(fromISO)
  const to = new Date(toISO)
  if (to.getTime() < from.getTime()) return 0
  let count = 0
  const cursor = new Date(from.getTime())
  while (cursor.getTime() <= to.getTime()) {
    const wd = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'short',
    }).format(cursor).toLowerCase()
    if (wd !== 'sat' && wd !== 'sun') count++
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return count
}

/**
 * Formata uma competência ('YYYY-MM-01') como "Maio · 2026" (long) ou "Mai/26" (short).
 */
export function formatCompetencia(comp: string, format: 'long' | 'short' = 'long'): string {
  const normalized = /^\d{4}-\d{2}$/.test(comp) ? `${comp}-01` : comp
  const match = normalized.match(/^(\d{4})-(\d{2})-\d{2}$/)
  if (!match) return comp

  const year = Number(match[1])
  const month = Number(match[2])

  // Construímos via Intl pra evitar issues de timezone em new Date(y,m,d)
  const date = new Date(Date.UTC(year, month - 1, 15, 12, 0, 0))
  if (format === 'long') {
    const mes = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', month: 'long' }).format(date)
    const mesCap = mes.charAt(0).toUpperCase() + mes.slice(1)
    return `${mesCap} · ${year}`
  }
  const mesShort = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', month: 'short' }).format(date)
  const yy = String(year).slice(-2)
  return `${mesShort.replace('.', '')}/${yy}`
}

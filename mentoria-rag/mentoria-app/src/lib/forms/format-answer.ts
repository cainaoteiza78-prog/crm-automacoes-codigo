/**
 * Resposta de formulário → texto legível. Usado na aba Documentos do card e no
 * PDF que o CS baixa, pra os dois mostrarem exatamente a mesma coisa.
 */

export interface FormFieldLite {
  key: string
  label: string
  type: string
  options?: { value: string; label: string }[]
  section?: { title: string; note?: string }
}

export function formatAnswer(value: unknown, field: FormFieldLite): string {
  if (value === null || value === undefined || value === '') return '—'
  if (Array.isArray(value)) {
    if (field.options && field.options.length > 0) {
      return value
        .map(v => field.options?.find(o => o.value === v)?.label ?? String(v))
        .join(', ')
    }
    return value.map(v => String(v)).join(', ')
  }
  if (typeof value === 'object') {
    // address etc.
    return Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== '' && v !== null && v !== undefined)
      .map(([k, v]) => `${k}: ${String(v)}`)
      .join(' · ')
  }
  if (field.type === 'date' && typeof value === 'string') {
    const d = new Date(value)
    if (!Number.isNaN(d.getTime())) return d.toLocaleDateString('pt-BR')
  }
  if (field.options && field.options.length > 0) {
    const match = field.options.find(o => o.value === value)
    if (match) return match.label
  }
  return String(value)
}

/** Campos a exibir: os do snapshot; sem snapshot, as chaves cruas das respostas. */
export function fieldsForResponse(
  fields: FormFieldLite[] | undefined,
  answers: Record<string, unknown>,
): FormFieldLite[] {
  return fields?.length ? fields : Object.keys(answers).map(k => ({ key: k, label: k, type: 'short_text' }))
}

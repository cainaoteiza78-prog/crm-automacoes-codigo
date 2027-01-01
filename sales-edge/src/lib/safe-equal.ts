import { timingSafeEqual } from 'crypto'

/**
 * Comparação de strings em tempo constante.
 * Inclui guard de comprimento (timingSafeEqual exige mesmo tamanho —
 * sem o guard lança RangeError em vez de retornar false).
 */
export function safeStringCompare(a: string | null | undefined, b: string | null | undefined): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

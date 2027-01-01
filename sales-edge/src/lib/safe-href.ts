/**
 * Sanitiza URL pra usar em <a href>. Bloqueia javascript:, data:, vbscript:,
 * file: — vetores comuns de XSS via href. Permite http(s), mailto, tel,
 * whatsapp e relativos.
 */

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:', 'whatsapp:'])

export function safeHref(url: string | null | undefined): string {
  if (!url) return '#'
  const raw = url.trim()
  if (!raw) return '#'

  if (raw.startsWith('/') || raw.startsWith('./') || raw.startsWith('../') || raw.startsWith('#')) {
    return raw
  }

  try {
    const parsed = new URL(raw)
    if (ALLOWED_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
      return parsed.href
    }
    return '#'
  } catch {
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(raw)) {
      try {
        return new URL(`https://${raw}`).href
      } catch {
        return '#'
      }
    }
    return '#'
  }
}

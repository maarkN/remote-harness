const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/** Text safe inside element content and double-quoted attributes. */
export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char)
}

/** JSON safe inside a `<script>` element: `<` is written as an escape, so no text in it can end the element. */
export function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

/** Structured data for search engines: `data` as one JSON-LD script element. */
export function jsonLd(data: unknown): string {
  return `<script type="application/ld+json">${scriptJson(data)}</script>`
}

/**
 * Escapes, then renders the two bits of markup the catalogs may use: `code` spans and
 * [label](url) links (absolute `https://`, site-relative `/…` or in-page `#…` URLs).
 */
export function inline(text: string): string {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*|#[^\s)]+)\)/g, '<a href="$2">$1</a>')
}

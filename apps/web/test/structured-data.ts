/** The JSON-LD blocks of a rendered page, parsed, in document order. */
export function structuredData(html: string): unknown[] {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    (match): unknown => JSON.parse(match[1] ?? 'null'),
  )
}

/** Properties only a page that shows ratings, reviews or prices may declare; none of ours does. */
export const UNSHOWN_CLAIMS = /aggregateRating|review|offers/i

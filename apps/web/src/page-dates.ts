/**
 * When each public page last changed, for the sitemap's `lastmod`. `vite.config.ts` runs this while
 * it builds the bundle, the only moment the repository's history is at hand; the server only reads
 * the result. Importing it does nothing: git is whatever the caller passes.
 */
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { LOCALE_PATHS, type Locale, WEB_LOCALES } from './i18n/locale.ts'

/**
 * URL path → the time of the last commit that changed the page's source, as git writes it in
 * strict ISO 8601 (`2026-12-01T15:30:00-03:00`). A page whose date is not known has no entry.
 */
export type PageDates = Readonly<Record<string, string>>

/** Runs git with `args` in the site's folder (`apps/web`) and returns what it printed; throws when git fails. */
export type GitRunner = (args: readonly string[]) => string

/** The Markdown file names of each language's docs (`daemon.md`), as `content/<locale>/` holds them. */
export type DocFiles = Readonly<Record<Locale, readonly string[]>>

/** The landing's markup, shared by the three languages; its texts are each language's catalog. */
const LANDING = 'src/landing.ts'
const catalog = (locale: Locale) => `src/i18n/${locale}.ts`

/** What `git log --format=%cI` prints: date, time and UTC offset. */
const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/

/** The docs pages found in `contentDir` (`apps/web/content`), so a new page needs no entry here. */
export function listDocFiles(contentDir: string): DocFiles {
  const files = (locale: Locale) =>
    readdirSync(join(contentDir, locale))
      .filter((name) => name.endsWith('.md'))
      .sort()
  return { 'en-US': files('en-US'), 'pt-BR': files('pt-BR'), 'es-ES': files('es-ES') }
}

/** `/en/docs/` for `index.md`, `/en/docs/daemon/` for `daemon.md`: the addresses the sitemap lists (a test compares them). */
function docUrl(locale: Locale, file: string): string {
  const slug = file.replace(/\.md$/, '')
  return `${LOCALE_PATHS[locale]}docs/${slug === 'index' ? '' : `${slug}/`}`
}

/** The date of the last commit of `file`, or `null` when it has changes not yet committed or git cannot tell. */
function committedDate(git: GitRunner, file: string): string | null {
  try {
    if (git(['status', '--porcelain', '--', file]).trim() !== '') return null
    const date = git(['log', '-1', '--format=%cI', '--', file]).trim()
    return ISO_DATE.test(date) ? date : null
  } catch {
    return null
  }
}

/** A page is as new as its newest source, and its date is unknown when the date of any of them is. */
function latest(dates: readonly (string | null)[]): string | null {
  let newest: string | null = null
  for (const date of dates) {
    if (date === null) return null
    if (newest === null || Date.parse(date) > Date.parse(newest)) newest = date
  }
  return newest
}

/**
 * The date of every address of the sitemap that has one: a docs page follows its Markdown file, a
 * language's landing the landing and that language's texts, and `/` the landing and the three
 * languages. Empty when git is missing or the checkout is shallow, where every file would get the
 * date of the one commit present: the sitemap then has no dates, never wrong ones.
 */
export function pageDates(git: GitRunner, docs: DocFiles): PageDates {
  try {
    if (git(['rev-parse', '--is-shallow-repository']).trim() !== 'false') return {}
  } catch {
    return {}
  }
  const known = new Map<string, string | null>()
  const dateOf = (file: string): string | null => {
    let date = known.get(file)
    if (date === undefined) {
      date = committedDate(git, file)
      known.set(file, date)
    }
    return date
  }
  const dates: Record<string, string> = {}
  const add = (path: string, sources: readonly string[]) => {
    const date = latest(sources.map(dateOf))
    if (date) dates[path] = date
  }
  add('/', [LANDING, ...WEB_LOCALES.map(catalog)])
  for (const locale of WEB_LOCALES) {
    add(LOCALE_PATHS[locale], [LANDING, catalog(locale)])
    for (const file of docs[locale]) add(docUrl(locale, file), [`content/${locale}/${file}`])
  }
  return dates
}

import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'
import { type DocFiles, type GitRunner, listDocFiles, pageDates } from '../src/page-dates.ts'
import { sitemapXml } from '../src/site.ts'

const CONTENT = fileURLToPath(new URL('../content', import.meta.url))

const OLD = '2026-10-18T09:00:00-03:00'
const NEW = '2026-12-01T15:30:00-03:00'

const DOCS: DocFiles = {
  'en-US': ['daemon.md', 'index.md'],
  'pt-BR': ['daemon.md', 'index.md', 'troubleshooting.md'],
  'es-ES': ['index.md'],
}

/**
 * A git that knows the last commit of some files (`OLD` for the others) and which ones have
 * changes not yet committed; `calls` records what it was asked.
 */
function fakeGit(
  {
    dates = {},
    dirty = [],
    shallow = false,
  }: { dates?: Record<string, string>; dirty?: string[]; shallow?: boolean } = {},
  calls: string[][] = [],
): GitRunner {
  return (args) => {
    calls.push([...args])
    const file = args.at(-1) ?? ''
    if (args[0] === 'rev-parse') return `${shallow}\n`
    if (args[0] === 'status') return dirty.includes(file) ? ` M ${file}\n` : ''
    if (args[0] === 'log') return `${dates[file] ?? OLD}\n`
    throw new Error(`unexpected git ${args.join(' ')}`)
  }
}

describe('pageDates', () => {
  test('each address gets the last commit of its own source', () => {
    const calls: string[][] = []
    const dates = pageDates(fakeGit({ dates: { 'content/pt-BR/troubleshooting.md': NEW } }, calls), DOCS)
    // Only the page that changed has the new date; every other address keeps its own.
    expect(dates).toEqual({
      '/': OLD,
      '/en/': OLD,
      '/en/docs/': OLD,
      '/en/docs/daemon/': OLD,
      '/pt-br/': OLD,
      '/pt-br/docs/': OLD,
      '/pt-br/docs/daemon/': OLD,
      '/pt-br/docs/troubleshooting/': NEW,
      '/es/': OLD,
      '/es/docs/': OLD,
    })
    // The committer date in strict ISO 8601, which carries the UTC offset, asked for one file at a time.
    expect(calls).toContainEqual(['log', '-1', '--format=%cI', '--', 'content/pt-BR/troubleshooting.md'])
    expect(calls).toContainEqual(['status', '--porcelain', '--', 'src/i18n/es-ES.ts'])
  })

  test("a language's landing follows the landing and its own texts; `/` follows the three languages", () => {
    expect(pageDates(fakeGit({ dates: { 'src/i18n/pt-BR.ts': NEW } }), DOCS)).toMatchObject({
      '/': NEW,
      '/en/': OLD,
      '/pt-br/': NEW,
      '/es/': OLD,
      '/pt-br/docs/': OLD,
    })
    expect(pageDates(fakeGit({ dates: { 'src/landing.ts': NEW } }), DOCS)).toMatchObject({
      '/': NEW,
      '/en/': NEW,
      '/pt-br/': NEW,
      '/es/': NEW,
      '/en/docs/': OLD,
    })
  })

  test('the latest source is chosen by the instant, not by how the date is written', () => {
    // 23:00 at -03:00 is 02:00 UTC of the next day: later than 01:00 UTC, though it sorts before it.
    const landing = '2026-12-01T23:00:00-03:00'
    const dates = pageDates(
      fakeGit({ dates: { 'src/landing.ts': landing, 'src/i18n/en-US.ts': '2026-12-02T01:00:00+00:00' } }),
      DOCS,
    )
    expect(dates['/en/']).toBe(landing)
  })

  test('a source with changes not yet committed leaves its addresses without a date', () => {
    const dates = pageDates(fakeGit({ dirty: ['content/en-US/daemon.md', 'src/i18n/pt-BR.ts'] }), DOCS)
    expect(Object.keys(dates).sort()).toEqual(
      [
        '/en/',
        '/en/docs/',
        '/es/',
        '/es/docs/',
        '/pt-br/docs/',
        '/pt-br/docs/daemon/',
        '/pt-br/docs/troubleshooting/',
      ].sort(),
    )
  })

  test('no dates from a shallow checkout, where every file would get the one commit present', () => {
    const calls: string[][] = []
    expect(pageDates(fakeGit({ shallow: true }, calls), DOCS)).toEqual({})
    expect(calls).toEqual([['rev-parse', '--is-shallow-repository']])
  })

  test('no dates when git is missing or the folder is not a repository', () => {
    const git: GitRunner = () => {
      throw new Error('git: command not found')
    }
    expect(pageDates(git, DOCS)).toEqual({})
  })

  test('a file git has no commit for, or an answer that is not a date, gives no date', () => {
    const git: GitRunner = (args) => {
      if (args[0] === 'rev-parse') return 'false\n'
      if (args[0] === 'status') return ''
      const file = args.at(-1) ?? ''
      if (file === 'content/es-ES/index.md') return ''
      if (file === 'content/en-US/index.md') return 'Tue Dec 1 15:30:00 2026 -0300\n'
      if (file === 'content/en-US/daemon.md') throw new Error('fatal: bad object')
      return `${OLD}\n`
    }
    const dates = pageDates(git, DOCS)
    expect(dates['/es/docs/']).toBeUndefined()
    expect(dates['/en/docs/']).toBeUndefined()
    expect(dates['/en/docs/daemon/']).toBeUndefined()
    expect(dates['/pt-br/docs/']).toBe(OLD)
  })

  test('a page added later is dated with no entry anywhere else', () => {
    const docs: DocFiles = {
      'en-US': [...DOCS['en-US'], 'compare.md'],
      'pt-BR': [...DOCS['pt-BR'], 'compare.md'],
      'es-ES': [...DOCS['es-ES'], 'compare.md'],
    }
    expect(pageDates(fakeGit(), docs)).toMatchObject({
      '/en/docs/compare/': OLD,
      '/pt-br/docs/compare/': OLD,
      '/es/docs/compare/': OLD,
    })
  })
})

describe('listDocFiles', () => {
  test('the Markdown files of each language, by name', () => {
    const docs = listDocFiles(CONTENT)
    for (const locale of ['en-US', 'pt-BR', 'es-ES'] as const) {
      expect(docs[locale]).toContain('index.md')
      expect(docs[locale]).toContain('daemon.md')
      expect(docs[locale].every((name) => name.endsWith('.md'))).toBe(true)
      expect([...docs[locale]].sort()).toEqual(docs[locale])
    }
  })

  test('the addresses it leads to are the ones the sitemap lists', () => {
    const listed = [...sitemapXml().matchAll(/<loc>https:\/\/remoteharness\.app([^<]*)<\/loc>/g)].map(
      (match) => match[1] ?? '',
    )
    const dated = Object.keys(pageDates(fakeGit(), listDocFiles(CONTENT)))
    expect(dated.sort()).toEqual(listed.sort())
    // So, given those dates, the sitemap dates every address.
    const sitemap = sitemapXml(pageDates(fakeGit(), listDocFiles(CONTENT)))
    expect(sitemap.match(/<lastmod>/g)).toHaveLength(listed.length)
    expect(sitemap).not.toContain('</loc></url>')
  })
})

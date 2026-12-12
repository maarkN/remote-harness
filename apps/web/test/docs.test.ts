import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import {
  DOC_GROUPS,
  DOC_SLUGS,
  DOCS,
  type DocRegistry,
  type DocSlug,
  docPath,
  isDocSlug,
} from '../src/docs/content.ts'
import { parseFrontMatter, renderDocument, renderMarkdown, slugify } from '../src/docs/markdown.ts'
import { renderDoc, resolveDoc, searchIndex } from '../src/docs/page.ts'
import { esc } from '../src/html.ts'
import { CATALOGS, LOCALE_PATHS, type Locale, WEB_LOCALES } from '../src/i18n/index.ts'
import { route } from '../src/routes.ts'
import { sitemapXml } from '../src/site.ts'
import { STYLES } from '../src/styles.ts'
import { structuredData, UNSHOWN_CLAIMS } from './structured-data.ts'

/** One step of a breadcrumb; the last one has no URL (the page's own address stands for it). */
function crumb(position: number, name: string, item?: string): Record<string, unknown> {
  return { '@type': 'ListItem', position, name, ...(item ? { item } : {}) }
}

describe('markdown', () => {
  test('front matter: title, description, optional applies; the body follows', () => {
    const { meta, body } = parseFrontMatter(
      '---\ntitle: A page\ndescription: About it: twice\napplies: 0.7+\n---\n\n## One\n',
    )
    expect(meta).toEqual({ title: 'A page', description: 'About it: twice', applies: '0.7+' })
    expect(body).toBe('\n## One\n')
    expect(() => parseFrontMatter('## No front matter')).toThrow(/front matter/)
    expect(() => parseFrontMatter('---\ntitle: x\n---\n')).toThrow(/description/)
  })

  test('heading ids are slugified, accent-free and unique; the index follows the headings', () => {
    expect(slugify('Instalação no computador')).toBe('instalacao-no-computador')
    expect(slugify('Windows (WSL2)')).toBe('windows-wsl2')
    const doc = renderMarkdown(
      'Intro text.\n\n## Install\n\nRun `x`.\n\n## Install\n\nAgain [here](/en/docs/).\n\n### Sub *part*\n',
    )
    expect(doc.headings).toEqual([
      { level: 2, id: 'install', text: 'Install' },
      { level: 2, id: 'install-2', text: 'Install' },
      { level: 3, id: 'sub-part', text: 'Sub part' },
    ])
    expect(doc.html).toContain(
      '<h2 id="install">Install<a class="anchor" href="#install" aria-hidden="true">#</a></h2>',
    )
    expect(doc.html).toContain('<h3 id="sub-part">Sub <em>part</em>')
    expect(doc.sections).toEqual([
      { id: '', heading: '', text: 'Intro text.' },
      { id: 'install', heading: 'Install', text: 'Run x.' },
      { id: 'install-2', heading: 'Install', text: 'Again here.' },
      { id: 'sub-part', heading: 'Sub part', text: '' },
    ])
  })
})

describe('registry', () => {
  test('every language has every page, with front matter that parses', () => {
    for (const locale of WEB_LOCALES) {
      expect(Object.keys(DOCS[locale]).sort(), locale).toEqual([...DOC_SLUGS].sort())
      for (const slug of DOC_SLUGS) {
        const doc = renderDocument(DOCS[locale][slug] ?? '')
        expect(doc.meta.title, `${locale}/${slug}`).not.toBe('')
        expect(doc.headings.length, `${locale}/${slug}`).toBeGreaterThan(0)
      }
    }
    expect(isDocSlug('daemon')).toBe(true)
    expect(isDocSlug('nope')).toBe(false)
  })

  test('a page missing in a language falls back to en-US with a notice', () => {
    const registry: DocRegistry = {
      'en-US': { index: '---\ntitle: Docs\ndescription: d\n---\n\n## Hello\n' },
      'pt-BR': {},
      'es-ES': { index: '---\ntitle: Documentación\ndescription: d\n---\n\n## Hola\n' },
    }
    expect(resolveDoc(registry, 'pt-BR', 'index')).toEqual({ raw: registry['en-US'].index, fallback: true })
    expect(resolveDoc(registry, 'es-ES', 'index')?.fallback).toBe(false)
    expect(resolveDoc(registry, 'pt-BR', 'daemon')).toBeNull()
    const html = renderDoc('pt-BR', 'index', { registry }) ?? ''
    expect(html).toContain(CATALOGS['pt-BR'].docs.fallback)
    expect(html).toContain('<html lang="pt-BR">')
    expect(html).toContain('<h2 id="hello">')
    expect(renderDoc('pt-BR', 'daemon', { registry })).toBeNull()
  })
})

/** Internal links and anchors of a rendered page. */
function links(html: string): string[] {
  return [...html.matchAll(/href="([^"]+)"/g)]
    .map((match) => match[1] ?? '')
    .filter((href) => href.startsWith('/') || href.startsWith('#'))
}

describe('renderDoc', () => {
  const pages = WEB_LOCALES.flatMap((locale) => DOC_SLUGS.map((slug) => ({ locale, slug })))

  test.each(pages)('$locale/$slug renders with its chrome and metadata', ({ locale, slug }) => {
    const html = renderDoc(locale, slug) ?? ''
    const doc = renderDocument(DOCS[locale][slug] ?? '')
    const d = CATALOGS[locale].docs
    expect(html).toContain(`<html lang="${locale}">`)
    expect(html).toContain(`<title>${esc(doc.meta.title)}`)
    expect(html).toContain(`<link rel="canonical" href="https://remoteharness.app${docPath(locale, slug)}">`)
    expect(html).toContain(
      `<link rel="alternate" hreflang="es" href="https://remoteharness.app${docPath('es-ES', slug)}">`,
    )
    expect(html).toContain(`<a href="${docPath(locale, slug)}" aria-current="page">`)
    expect(html).toContain(`<h1>${esc(doc.meta.title)}</h1>`)
    expect(html).toContain(d.onThisPage)
    if (doc.meta.applies) expect(html).toContain(d.applies.replace('{{version}}', doc.meta.applies))
    expect(html).not.toContain(d.fallback)
    expect(html).not.toMatch(/undefined|\[object Object\]|\{\{/)
    const index = JSON.parse(
      /<script type="application\/json" id="docindex">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '[]',
    )
    expect(index.length).toBeGreaterThan(DOC_SLUGS.length)
    // The breadcrumb names what the page shows: the site, the overview (two items there) and the page.
    const site = `https://remoteharness.app${LOCALE_PATHS[locale]}`
    const overview = renderDocument(DOCS[locale].index ?? '').meta.title
    const trail =
      slug === 'index'
        ? [crumb(1, 'Remote Harness', site), crumb(2, overview)]
        : [crumb(1, 'Remote Harness', site), crumb(2, overview, `${site}docs/`), crumb(3, doc.meta.title)]
    const data = structuredData(html)
    expect(data).toEqual([
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail },
    ])
    expect(JSON.stringify(data)).not.toMatch(UNSHOWN_CLAIMS)
  })

  test('the breadcrumb of a page is the same at its negotiated and short addresses', () => {
    const daemon = structuredData(renderDoc('pt-BR', 'daemon') ?? '')
    expect(daemon).toEqual([
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          crumb(1, 'Remote Harness', 'https://remoteharness.app/pt-br/'),
          crumb(2, 'Documentação', 'https://remoteharness.app/pt-br/docs/'),
          crumb(3, 'O daemon'),
        ],
      },
    ])
    expect(structuredData(renderDoc('pt-BR', 'daemon', { path: '/docs/daemon/' }) ?? '')).toEqual(daemon)
    const privacy = structuredData(renderDoc('pt-BR', 'privacy') ?? '')
    expect(JSON.stringify(privacy)).toContain('https://remoteharness.app/pt-br/docs/')
    expect(structuredData(renderDoc('pt-BR', 'privacy', { path: '/privacy' }) ?? '')).toEqual(privacy)
  })

  test('a title that looks like markup cannot end the structured data', () => {
    const title = 'Tags </script><script>alert(1)</script>'
    const registry: DocRegistry = {
      'en-US': {
        index: '---\ntitle: Docs\ndescription: d\n---\n\n## Hello\n',
        daemon: `---\ntitle: ${title}\ndescription: d\n---\n\n## Hello\n`,
      },
      'pt-BR': {},
      'es-ES': {},
    }
    const html = renderDoc('en-US', 'daemon', { registry }) ?? ''
    expect(structuredData(html)).toEqual([
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          crumb(1, 'Remote Harness', 'https://remoteharness.app/en/'),
          crumb(2, 'Docs', 'https://remoteharness.app/en/docs/'),
          crumb(3, title),
        ],
      },
    ])
    // The title is text everywhere, and the page has its four script elements and no other:
    // the structured data, the one that closes the page list, the search index and the search script.
    expect(html).toContain(`<h1>${esc(title)}</h1>`)
    expect(html.match(/<script/g)).toHaveLength(4)
    expect(html.match(/<\/script>/g)).toHaveLength(4)
  })

  /** Heading ids of every page in every language (links may cross languages), built once. */
  let anchors: Map<string, Set<string>> | undefined
  function anchorsOf(path: string): Set<string> | undefined {
    anchors ??= new Map(
      pages.map(({ locale, slug }) => [
        docPath(locale, slug),
        new Set(renderDocument(DOCS[locale][slug] ?? '').headings.map((h) => h.id)),
      ]),
    )
    return anchors.get(path.endsWith('/') ? path : `${path}/`)
  }

  // One case per language: rendering every page of a language embeds the language's search index
  // in each of them, which took more than vitest's 5 s for the three languages together on a CI
  // runner with every package's tests running at once (#532).
  test.each(WEB_LOCALES)(
    'every internal link and anchor on every %s page resolves',
    { timeout: 30_000 },
    (locale) => {
      const broken: string[] = []
      for (const slug of DOC_SLUGS) {
        const own = docPath(locale, slug)
        for (const href of links(renderDoc(locale, slug) ?? '')) {
          const [path = '', hash] = href.split('#')
          const target = path === '' ? own : path
          const resolved = route(target)
          if (resolved.kind === 'not-found' || (resolved.kind === 'doc' && !isDocSlug(resolved.slug))) {
            broken.push(`${own} → ${href}`)
            continue
          }
          if (hash !== undefined && hash !== 'main' && resolved.kind === 'doc') {
            if (!anchorsOf(target)?.has(hash)) broken.push(`${own} → ${href}`)
          }
        }
      }
      expect(broken).toEqual([])
    },
  )

  test('previous / next follow the slug order; the index has no previous page', () => {
    const first = renderDoc('en-US', 'index') ?? ''
    expect(first).toContain(`<a class="next" href="${docPath('en-US', 'compare')}">`)
    expect(first).not.toContain('class="prev"')
    // The comparison page sits between the overview and getting started.
    const compare = renderDoc('en-US', 'compare') ?? ''
    expect(compare).toContain(`<a class="prev" href="${docPath('en-US', 'index')}">`)
    expect(compare).toContain(`<a class="next" href="${docPath('en-US', 'getting-started')}">`)
    const last = renderDoc('en-US', 'contributing') ?? ''
    expect(last).toContain(`<a class="prev" href="${docPath('en-US', 'troubleshooting')}">`)
    expect(last).not.toContain('class="next"')
  })

  test('search index entries point at pages and anchors of the same language', () => {
    const entries = searchIndex(DOCS, 'pt-BR')
    expect(entries.every((entry) => entry.url.startsWith('/pt-br/docs/'))).toBe(true)
    expect(entries.some((entry) => entry.text.toLowerCase().includes('relay'))).toBe(true)
  })

  test('the sitemap lists every docs page in every language', () => {
    const sitemap = sitemapXml()
    for (const { locale, slug } of pages) {
      expect(sitemap).toContain(`<loc>https://remoteharness.app${docPath(locale, slug as DocSlug)}</loc>`)
    }
  })
})

describe('sidebar groups', () => {
  test('every page is in exactly one group, and the groups give the page order', () => {
    const grouped: DocSlug[] = DOC_GROUPS.flatMap((group) => [...group.slugs])
    expect(grouped).toEqual([...DOC_SLUGS])
    expect(new Set(grouped).size).toBe(grouped.length)
    expect(DOC_GROUPS.map((group) => group.id)).toEqual(['start', 'guides', 'reference'])
    // The pages that were there before the groups keep their order.
    const before = [
      'index',
      'compare',
      'getting-started',
      'using-the-app',
      'daemon',
      'cloud-server',
      'security',
      'privacy',
      'troubleshooting',
      'contributing',
    ]
    expect(DOC_SLUGS.filter((slug) => before.includes(slug))).toEqual(before)
  })

  test.each(WEB_LOCALES)(
    '%s: the sidebar lists the pages under the three labels and marks the current one',
    (locale) => {
      const current = 'claude-code-permissions-on-your-phone'
      const html = renderDoc(locale, current) ?? ''
      const side = html.slice(html.indexOf('<aside class="side">'), html.indexOf('</aside>'))
      const groups = CATALOGS[locale].docs.groups
      const labels = [...side.matchAll(/<p class="navlabel" id="docgroup-(\w+)">([^<]+)<\/p>/g)].map(
        (match) => [match[1], match[2]],
      )
      expect(labels).toEqual([
        ['start', esc(groups.start)],
        ['guides', esc(groups.guides)],
        ['reference', esc(groups.reference)],
      ])
      // Each list is named by its label and holds its own pages, in order.
      const lists = [
        ...side.matchAll(/<ul class="docnav" aria-labelledby="docgroup-(\w+)">([\s\S]*?)<\/ul>/g),
      ]
      expect(lists.map((match) => match[1])).toEqual(['start', 'guides', 'reference'])
      expect(
        lists.map((match) => [...(match[2] ?? '').matchAll(/href="([^"]+)"/g)].map((link) => link[1])),
      ).toEqual(DOC_GROUPS.map((group) => group.slugs.map((slug) => docPath(locale, slug))))
      expect(side).toContain(`<a href="${docPath(locale, current)}" aria-current="page">`)
      expect(side.match(/aria-current="page"/g)).toHaveLength(1)
    },
  )

  test.each(WEB_LOCALES)(
    '%s: the list of pages can close on a narrow screen and is open without the script',
    (locale) => {
      const html = renderDoc(locale, 'codex-on-your-phone') ?? ''
      const side = html.slice(html.indexOf('<aside class="side">'), html.indexOf('</aside>'))
      // Open in the markup, so it is there without JavaScript; the summary names it.
      expect(side).toContain(
        `<details class="pages" id="docpages" open><summary>${esc(CATALOGS[locale].docs.pages)}</summary>`,
      )
      // The search field stays outside the list, and the groups inside it.
      expect(side.indexOf('<form class="search"')).toBeLessThan(side.indexOf('<details class="pages"'))
      expect(side.indexOf('<details class="pages"')).toBeLessThan(side.indexOf('<nav class="docgroups"'))
      expect(side.indexOf('<nav class="docgroups"')).toBeLessThan(side.indexOf('</details>'))
      // The script closes it at the width where the stylesheet stacks the sidebar above the text.
      expect(html).toContain("matchMedia('(max-width: 760px)')")
      expect(STYLES).toMatch(/@media \(max-width: 760px\) \{\s+\.docs \{ grid-template-columns: 1fr;/)
    },
  )

  test('previous / next follow the page order across the groups', () => {
    const lastOfStart = renderDoc('es-ES', 'using-the-app') ?? ''
    expect(lastOfStart).toContain(`<a class="next" href="${docPath('es-ES', 'claude-code-on-your-phone')}">`)
    const lastGuide = renderDoc('es-ES', 'codex-on-your-phone') ?? ''
    expect(lastGuide).toContain(`<a class="next" href="${docPath('es-ES', 'daemon')}">`)
    const firstReference = renderDoc('es-ES', 'daemon') ?? ''
    expect(firstReference).toContain(`<a class="prev" href="${docPath('es-ES', 'codex-on-your-phone')}">`)
  })
})

describe('task guides', () => {
  const GUIDES = [
    { slug: 'claude-code-on-your-phone', agent: 'Claude Code' },
    { slug: 'claude-code-permissions-on-your-phone', agent: 'Claude Code' },
    { slug: 'codex-on-your-phone', agent: 'Codex' },
  ] as const
  /** The word each language's pages use for the phone. */
  const PHONE: Record<Locale, string> = { 'en-US': 'phone', 'pt-BR': 'celular', 'es-ES': 'móvil' }

  test('the guides are the pages of the Guides group', () => {
    expect(DOC_GROUPS.find((group) => group.id === 'guides')?.slugs).toEqual(
      GUIDES.map((guide) => guide.slug),
    )
  })

  test.each(WEB_LOCALES)(
    '%s: every guide names its agent and the phone in its title and description',
    (locale) => {
      for (const { slug, agent } of GUIDES) {
        const { title, description } = renderDocument(DOCS[locale][slug] ?? '').meta
        for (const text of [title, description]) {
          expect(text, slug).toContain(agent)
          expect(text, slug).toContain(PHONE[locale])
        }
      }
    },
  )

  test.each(WEB_LOCALES)('%s: the overview lists the three guides', (locale) => {
    const overview = renderDoc(locale, 'index') ?? ''
    const article = overview.slice(overview.indexOf('<article>'), overview.indexOf('</article>'))
    for (const { slug } of GUIDES) expect(article, slug).toContain(`<a href="${docPath(locale, slug)}">`)
  })

  test.each(WEB_LOCALES)(
    '%s: a guide shows commands for its own task only, and links the docs for the rest',
    (locale) => {
      // The install line, the pairing command and the alias; the profile entry and its install; nothing else.
      const blocks = (slug: DocSlug) =>
        [...(DOCS[locale][slug] ?? '').matchAll(/```\w*\n([\s\S]*?)```/g)].map((match) => match[1]?.trim())
      expect(blocks('claude-code-on-your-phone')).toEqual([
        'curl -fsSL https://remoteharness.app/install | bash',
        'irm https://remoteharness.app/install | iex',
        'work',
      ])
      expect(blocks('claude-code-permissions-on-your-phone')).toEqual([])
      expect(blocks('codex-on-your-phone')).toEqual([
        'remote-harness setup',
        '{ "id": "cdx", "name": "Codex", "configDir": "~/.codex", "color": "#2FBF8F", "agent": "codex" }',
        'remote-harness install',
        'cdx',
      ])
      // Every guide sends the reader to the pages that document the details.
      for (const { slug } of GUIDES) {
        const html = renderDoc(locale, slug) ?? ''
        const article = html.slice(html.indexOf('<article>'), html.indexOf('</article>'))
        const links = [...article.matchAll(/<a href="(\/[^"#]+)/g)].map((match) => match[1])
        expect(links.length, slug).toBeGreaterThanOrEqual(3)
      }
    },
  )
})

describe('comparison page', () => {
  const REMOTE_CONTROL = 'https://code.claude.com/docs/en/remote-control'
  const markdown = (locale: Locale) => DOCS[locale].compare ?? ''

  /** The links to other sites in a page's Markdown, each as many times as it appears. */
  function sources(locale: Locale): string[] {
    return [...markdown(locale).matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((match) => match[1] ?? '').sort()
  }

  /** The cells of each row of the page's table, header and separator left out. */
  function rows(locale: Locale): string[][] {
    return markdown(locale)
      .split('\n')
      .filter((line) => line.startsWith('|'))
      .slice(2)
      .map((line) => line.split('|').slice(1, -1))
  }

  test('the three languages cite the same sources, as many times, read on the same day', () => {
    const english = sources('en-US')
    expect(english.length).toBeGreaterThan(0)
    // A translation that drops a source from a row, or keeps an older date, fails here by name.
    expect(sources('pt-BR')).toEqual(english)
    expect(sources('es-ES')).toEqual(english)
    const dates = (locale: Locale) => [...new Set(markdown(locale).match(/\b\d{4}-\d{2}-\d{2}\b/g))]
    expect(dates('en-US')).toHaveLength(1)
    expect(dates('pt-BR')).toEqual(dates('en-US'))
    expect(dates('es-ES')).toEqual(dates('en-US'))
  })

  test.each(WEB_LOCALES)(
    '%s: every row says where its statement about Remote Control comes from',
    (locale) => {
      const table = rows(locale)
      // Agents, account, what carries the session and notifications are always there.
      expect(table.length).toBeGreaterThanOrEqual(4)
      expect(table.length).toBe(rows('en-US').length)
      for (const cells of table) {
        // The label, then Remote Harness, Remote Control and SSH with tmux.
        expect(cells).toHaveLength(4)
        expect(cells[2], cells[0]).toContain(`](${REMOTE_CONTROL}`)
      }
      const header =
        markdown(locale)
          .split('\n')
          .find((line) => line.startsWith('|')) ?? ''
      expect(header).toMatch(/Remote Harness.*Remote Control.*SSH/)
      // The same sections in every language: the table, the other apps, when another option fits, the sources.
      const sections = (l: Locale) => renderDocument(markdown(l)).headings.filter((h) => h.level === 2).length
      expect(sections(locale)).toBe(sections('en-US'))
      expect(sections(locale)).toBeGreaterThanOrEqual(4)
    },
  )

  test.each(WEB_LOCALES)('%s: the overview and the README of the language link the page', (locale) => {
    const overview = renderDoc(locale, 'index') ?? ''
    const article = overview.slice(overview.indexOf('<article>'), overview.indexOf('</article>'))
    expect(article).toContain(`<a href="${docPath(locale, 'compare')}">`)
    // The English README links the negotiated address, the Portuguese one its own; there is no Spanish README.
    const readme = { 'en-US': 'README.md', 'pt-BR': 'README.pt-BR.md', 'es-ES': null }[locale]
    if (readme) {
      const text = readFileSync(new URL(`../../../${readme}`, import.meta.url), 'utf8')
      const address = locale === 'en-US' ? '/docs/compare/' : docPath(locale, 'compare')
      expect(text).toContain(`(https://remoteharness.app${address})`)
      expect(route(address)).toMatchObject({ kind: 'doc', slug: 'compare' })
    }
  })
})

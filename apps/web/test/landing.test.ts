import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { agentMark } from '../src/agent-marks.ts'
import { docPath } from '../src/docs/content.ts'
import { renderDoc } from '../src/docs/page.ts'
import { esc, inline, jsonLd } from '../src/html.ts'
import { CATALOGS, type Locale, WEB_LOCALES } from '../src/i18n/index.ts'
import { renderInstallPage } from '../src/install-page.ts'
import { INSTALL_COMMANDS, LINKS, renderLanding, renderNotFound } from '../src/landing.ts'
import {
  AUTHOR,
  CONTRIBUTORS,
  faviconSvg,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  robotsTxt,
  sitemapXml,
} from '../src/site.ts'
import { structuredData, UNSHOWN_CLAIMS } from './structured-data.ts'

/** Dotted paths of every leaf, with array lengths, so the three catalogs can be compared. */
function shape(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) {
    return [
      `${prefix}[${value.length}]`,
      ...value.flatMap((item, index) => shape(item, `${prefix}[${index}]`)),
    ]
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => shape(item, prefix ? `${prefix}.${key}` : key))
  }
  return [`${prefix}:${typeof value}`]
}

function leaves(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(leaves)
  if (value && typeof value === 'object') return Object.values(value).flatMap(leaves)
  return typeof value === 'string' ? [value] : []
}

/** One page of each kind that takes its `<head>` from `pageHead`. */
function publicPages(locale: Locale): Record<string, string> {
  return {
    landing: renderLanding(locale),
    docs: renderDoc(locale, 'daemon') ?? '',
    install: renderInstallPage(locale, 'macos'),
    notFound: renderNotFound(locale),
  }
}

describe('html helpers', () => {
  test('escapes and renders the inline markup', () => {
    expect(esc('<a href="x">&\'')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;')
    expect(inline('Run `remote-harness pair` <now>')).toBe('Run <code>remote-harness pair</code> &lt;now&gt;')
    expect(inline('Read [SECURITY.md](https://example.com/S.md) or [home](/) or [app](#app)')).toBe(
      'Read <a href="https://example.com/S.md">SECURITY.md</a> or <a href="/">home</a> or <a href="#app">app</a>',
    )
    expect(inline('[x](javascript:alert(1))')).toBe('[x](javascript:alert(1))')
  })

  test('JSON-LD is one script element, whatever text it holds', () => {
    const data = { '@type': 'Thing', name: 'a </script><script>alert(1)</script> <!-- b', n: 1 }
    const html = jsonLd(data)
    expect(html.startsWith('<script type="application/ld+json">')).toBe(true)
    expect(html.match(/<script/g)).toHaveLength(1)
    expect(html.match(/<\/script>/g)).toHaveLength(1)
    expect(html).not.toContain('<!--')
    expect(structuredData(html)).toEqual([data])
  })
})

describe('catalogs', () => {
  test('pt-BR and es-ES have the shape of en-US and no empty text', () => {
    const reference = shape(CATALOGS['en-US'])
    expect(shape(CATALOGS['pt-BR'])).toEqual(reference)
    expect(shape(CATALOGS['es-ES'])).toEqual(reference)
    for (const locale of WEB_LOCALES) {
      for (const text of leaves(CATALOGS[locale])) expect(text.trim(), locale).not.toBe('')
    }
  })
})

describe('renderLanding', () => {
  test.each(WEB_LOCALES)('%s: language, metadata, alternates, sections and commands', (locale) => {
    const html = renderLanding(locale)
    const m = CATALOGS[locale]
    expect(html.startsWith('<!doctype html>')).toBe(true)
    expect(html).toContain(`<html lang="${locale}">`)
    expect(html).toContain(`<title>${m.meta.title}</title>`)
    expect(html).toContain('<link rel="alternate" hreflang="pt" href="https://remoteharness.app/pt-br/">')
    expect(html).toContain('<link rel="alternate" hreflang="x-default" href="https://remoteharness.app/">')
    expect(html).toContain('og:image" content="https://remoteharness.app/og.png"')
    for (const id of ['how', 'features', 'security', 'install', 'docs', 'app'])
      expect(html).toContain(`id="${id}"`)
    expect(html).toContain(`data-copy="${INSTALL_COMMANDS.unix}"`)
    expect(html).toContain(`data-copy="${INSTALL_COMMANDS.windows}"`)
    expect(html).toContain(`data-copied="${m.install.copied}"`)
    expect(html).toContain(m.hero.title)
    expect(html).toContain(m.faq.items[0]?.q ?? 'missing')
    expect(html).not.toMatch(/undefined|\[object Object\]|\{\{/)
    // Agents show their marks, not the two-letter codes; the footer credits the author and contributors.
    expect(html).not.toMatch(/>(cl|cx|ki|qw)</)
    for (const id of ['claude', 'codex', 'kimi', 'qwen', 'openrouter'])
      expect(html).toContain(`class="mk ${id}"`)
    expect(html).toContain(`<a href="${AUTHOR.url}">${AUTHOR.name}</a>`)
    for (const login of CONTRIBUTORS) expect(html).toContain(`href="https://github.com/${login}"`)
    expect(html).toContain(m.footer.contributors)
    // The only external resources are the fonts.
    const externals = [...html.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g)].map((match) => match[1])
    // Links (not resources) to the contributors' profiles, the author's site and the app's TestFlight
    // and Google Play testing pages are fine too.
    const credits = [
      AUTHOR.url,
      ...CONTRIBUTORS.map((login) => `https://github.com/${login}`),
      'https://testflight.apple.com/join/Vkh3K19G',
      'https://play.google.com/apps/test/com.alvyntech.remoteharness/10',
    ]
    const foreign = externals.filter(
      (url) =>
        !credits.includes(url ?? '') &&
        !/^https:\/\/(fonts\.g(oogleapis|static)\.com|github\.com\/maarkN|raw\.githubusercontent\.com\/maarkN|remoteharness\.app)/.test(
          url ?? '',
        ),
    )
    expect(foreign).toEqual([])
  })

  test.each(WEB_LOCALES)('%s: the hero carousel', (locale) => {
    const html = renderLanding(locale)
    const m = CATALOGS[locale]
    expect(m.hero.slides).toHaveLength(3)
    expect(html).toContain(
      `role="region" aria-roledescription="${esc(m.hero.carousel.role)}" aria-label="${esc(m.hero.carousel.label)}" data-carousel`,
    )
    // One labelled slide per screen, in order, inside a single frame that scrolls without the script.
    const labels = [...html.matchAll(/<div class="slide[^"]*" role="img" aria-label="([^"]+)">/g)].map(
      (x) => x[1],
    )
    expect(labels).toEqual(m.hero.slides.map((s) => esc(s.label)))
    expect(html.match(/class="phone"/g)).toHaveLength(1)
    expect(html).toContain('<div class="track" tabindex="0" data-track>')
    // The controls exist only for the script to reveal; the first dot is current.
    expect(html).toContain('<div class="cnav" hidden>')
    expect(html).toContain(
      `data-go="0" aria-label="${esc(m.hero.slides[0]?.name ?? '')}" aria-current="true"`,
    )
    expect(html.match(/data-go="\d"/g)).toHaveLength(3)
    expect(html).toContain(`aria-label="${esc(m.hero.carousel.previous)}"`)
    expect(html).toContain(`aria-label="${esc(m.hero.carousel.next)}"`)
    // The three screens' demo text comes from the catalog.
    const c = m.mock.conversation
    for (const text of [c.prompt, c.intro, c.placeholder, c.tools[2]?.result ?? '', m.mock.live.date])
      expect(html).toContain(esc(text))
    expect(html).toContain(inline(c.reply))
    expect(html).toContain(`<span class="st">${esc(m.mock.live.waiting.state)}</span>`)
    expect(html).toContain('class="la working"')
    expect(html).toContain('class="la waiting"')
  })

  test('the carousel script respects reduced motion and pauses on hover and focus', () => {
    const html = renderLanding('en-US')
    expect(html).toContain("matchMedia('(prefers-reduced-motion: reduce)')")
    expect(html).toContain('nav.hidden=false')
    for (const event of ['mouseenter', 'mouseleave', 'focusin', 'focusout'])
      expect(html).toContain(`addEventListener('${event}'`)
    expect(html).toContain('scroll-snap-type: x mandatory')
  })

  test.each(WEB_LOCALES)('%s: agent chips in product order, every agent supported', (locale) => {
    const html = renderLanding(locale)
    const a = CATALOGS[locale].agents
    const strip = html.slice(
      html.indexOf('<div class="agents"'),
      html.indexOf('</div>', html.indexOf('<div class="agents"')),
    )
    const chips = [...strip.matchAll(/<span class="agchip( soon)?"><svg class="mk (\w+)"/g)].map((x) => [
      x[2],
      Boolean(x[1]),
    ])
    expect(chips).toEqual([
      ['claude', false],
      ['codex', false],
      ['gemini', false],
      ['kimi', false],
      ['qwen', false],
      ['openrouter', false],
    ])
    expect(strip).toContain(`${esc(a.codex)}</span>`)
    // The agents node of "How it works" shows a Codex alias with its mark.
    expect(html).toContain(`<span>${agentMark('codex', 14)}codex → ~/.codex</span>`)
    expect(CATALOGS[locale].faq.items[1]?.a).toContain('Codex CLI')
    expect(strip).toContain(`${esc(a.gemini)}</span>`)
    expect(html).toContain(`<span>${agentMark('gemini', 14)}gem → ~/.gemini</span>`)
    expect(CATALOGS[locale].faq.items[1]?.a).toContain('Gemini CLI')
    expect(CATALOGS[locale].faq.items[1]?.a).toContain('Kimi CLI')
    expect(CATALOGS[locale].faq.items[1]?.a).toContain('Qwen Code')
    expect(html).toContain(`<span>${agentMark('qwen', 14)}qw → ~/.qwen</span>`)
    expect(html).toContain(`<span>${agentMark('kimi', 14)}km → ~/.kimi</span>`)
  })

  test.each(WEB_LOCALES)(
    '%s: the FAQ answers the Remote Control question by linking the comparison page',
    (locale) => {
      const html = renderLanding(locale)
      const items = CATALOGS[locale].faq.items
      // Third: the first item stays the one shown open, and the second the one that lists the agents.
      const item = items[2]
      expect(item?.q).toContain('Remote Control')
      expect(item?.a).toContain(`](${docPath(locale, 'compare')})`)
      // The answer's only link is the page: the sources of what it says about Remote Control are there.
      expect(item?.a.match(/\]\(/g)).toHaveLength(1)
      expect(html).toContain(`<a href="${docPath(locale, 'compare')}">`)
      expect(html.indexOf(esc(items[1]?.q ?? ''))).toBeLessThan(html.indexOf(esc(item?.q ?? '')))
    },
  )

  test.each(WEB_LOCALES)('%s: the lead of "Docs & FAQ" links the first two guides', (locale) => {
    const html = renderLanding(locale)
    const lead = CATALOGS[locale].faq.lead
    for (const slug of ['claude-code-on-your-phone', 'claude-code-permissions-on-your-phone'] as const) {
      expect(lead).toContain(`](${docPath(locale, slug)})`)
      expect(html).toContain(`<a href="${docPath(locale, slug)}">`)
    }
    // And still the documentation itself.
    expect(lead).toContain(`](${docPath(locale, 'index')})`)
  })

  test.each(WEB_LOCALES)('%s: the iPhone & iPad card opens TestFlight', (locale) => {
    const ios = CATALOGS[locale].install.ios
    const html = renderLanding(locale)
    expect(LINKS.ios).toBe('https://testflight.apple.com/join/Vkh3K19G')
    expect(html).toContain(`<a class="store" href="${LINKS.ios}">`)
    expect(html).toContain(`<small>${esc(ios.detail)}</small>`)
    expect(ios.detail).toContain('TestFlight')
    // The ad-hoc install link and its device registration note stay off the landing.
    expect(html).not.toContain('getting-started/#registering-an-iphone-or-ipad')
    expect(html).not.toMatch(/href="\/(app|ios)\//)
  })

  test.each(WEB_LOCALES)('%s: the Android card opens the Google Play testing page', (locale) => {
    const android = CATALOGS[locale].install.android
    const html = renderLanding(locale)
    expect(html).toContain(
      '<a class="store" href="https://play.google.com/apps/test/com.alvyntech.remoteharness/10">',
    )
    expect(html).toContain(`<small>${esc(android.detail)}</small>`)
    expect(android.detail).toContain('Google Play')
  })

  test.each(WEB_LOCALES)(
    '%s: footer order, the trademark notice full width under the contributors',
    (locale) => {
      const f = CATALOGS[locale].footer
      const pages = {
        landing: renderLanding(locale),
        docs: renderDoc(locale, 'getting-started') ?? '',
        install: renderInstallPage(locale, 'macos'),
      }
      for (const [name, html] of Object.entries(pages)) {
        const footer = html.slice(html.indexOf('<footer>'), html.indexOf('</footer>'))
        const order = [
          '<div class="row">',
          '<div class="contrib">',
          `<small class="legal">${esc(f.legal)}</small>`,
          '<div class="by">',
        ]
        const positions = order.map((part) => footer.indexOf(part))
        expect(
          positions.every((p) => p >= 0),
          name,
        ).toBe(true)
        expect(
          [...positions].sort((a, b) => a - b),
          name,
        ).toEqual(positions)
        expect(footer, name).not.toContain('class="fine"')
      }
    },
  )

  test('the root page keeps its own canonical; the language switcher marks the current one', () => {
    const root = renderLanding('es-ES', '/')
    expect(root).toContain('<link rel="canonical" href="https://remoteharness.app/">')
    expect(root).toContain(
      '<a href="/es/" hreflang="es-ES" lang="es-ES" title="Español" aria-current="page">ES</a>',
    )
    expect(renderLanding('en-US')).toContain('<link rel="canonical" href="https://remoteharness.app/en/">')
  })

  test('404 page', () => {
    const html = renderNotFound('pt-BR')
    expect(html).toContain('<html lang="pt-BR">')
    expect(html).toContain(CATALOGS['pt-BR'].notFound.title)
    expect(html).toContain('<meta name="robots" content="noindex">')
    expect(html).toContain('href="/pt-br/"')
  })
})

describe('search and link-preview metadata', () => {
  test.each(WEB_LOCALES)(
    '%s: the landing title names the product and two agents, within the limits',
    (locale) => {
      const { title, description } = CATALOGS[locale].meta
      for (const name of ['Remote Harness', 'Claude Code', 'Codex']) expect(title).toContain(name)
      expect([...title].length, title).toBeLessThanOrEqual(60)
      expect([...description].length, description).toBeLessThanOrEqual(160)
    },
  )

  test.each(WEB_LOCALES)(
    '%s: every public page declares the preview image, its size and what it shows',
    (locale) => {
      const alt = CATALOGS[locale].meta.imageAlt
      for (const agent of ['Claude Code', 'Codex', 'Gemini CLI', 'Kimi CLI', 'Qwen Code'])
        expect(alt).toContain(agent)
      for (const [name, html] of Object.entries(publicPages(locale))) {
        expect(html, name).toContain('<meta property="og:image" content="https://remoteharness.app/og.png">')
        expect(html, name).toContain(`<meta property="og:image:width" content="${OG_IMAGE_WIDTH}">`)
        expect(html, name).toContain(`<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}">`)
        expect(html, name).toContain('<meta property="og:image:type" content="image/png">')
        expect(html, name).toContain(`<meta property="og:image:alt" content="${esc(alt)}">`)
        // `og:image:alt` is what X falls back to, so the Twitter tag is not repeated.
        expect(html, name).not.toContain('twitter:image:alt')
      }
    },
  )

  test('the declared size of the preview image is the size of the file', () => {
    const png = readFileSync(new URL('../../../docs/brand/og.png', import.meta.url))
    // A PNG starts with its signature and the IHDR chunk: width and height are the 32-bit integers at 16 and 20.
    expect(png.subarray(1, 4).toString('latin1')).toBe('PNG')
    expect(
      `${OG_IMAGE_WIDTH} × ${OG_IMAGE_HEIGHT}`,
      'declared size, then the size of docs/brand/og.png',
    ).toBe(`${png.readUInt32BE(16)} × ${png.readUInt32BE(20)}`)
  })

  test.each(WEB_LOCALES)('%s: the alternates are labelled by language, never by country', (locale) => {
    for (const [name, html] of Object.entries(publicPages(locale))) {
      const labels = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)"/g)].map((match) => match[1])
      expect(labels, name).toEqual(['en', 'pt', 'es', 'x-default'])
      // The page's own language, its Open Graph locale and the switcher keep the full tag: they describe the text.
      expect(html, name).toContain(`<html lang="${locale}">`)
      expect(html, name).toMatch(/<meta property="og:locale" content="(en_US|pt_BR|es_ES)">/)
      expect(html, name).toContain('hreflang="es-ES" lang="es-ES" title="Español"')
    }
    expect(renderLanding(locale)).toContain(
      '<link rel="alternate" hreflang="es" href="https://remoteharness.app/es/">',
    )
  })

  test('the landing gives the site name as structured data, the same at every address', () => {
    const site = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Remote Harness',
      url: 'https://remoteharness.app/',
    }
    // `/` is the same page as a language path for a crawler, so all four carry the one item.
    for (const locale of WEB_LOCALES) {
      expect(structuredData(renderLanding(locale)), locale).toEqual([site])
      expect(structuredData(renderLanding(locale, '/')), `${locale} at /`).toEqual([site])
    }
  })

  test.each(WEB_LOCALES)('%s: no page declares a rating, a review or an offer', (locale) => {
    const pages = publicPages(locale)
    for (const [name, html] of Object.entries(pages))
      expect(JSON.stringify(structuredData(html)), name).not.toMatch(UNSHOWN_CLAIMS)
    // The install page and the 404 have nothing to say to a search engine beyond their head.
    expect(structuredData(pages.install ?? '')).toEqual([])
    expect(structuredData(pages.notFound ?? '')).toEqual([])
  })
})

describe('site files', () => {
  test('sitemap, robots and favicon', () => {
    const sitemap = sitemapXml()
    for (const path of ['/', '/en/', '/pt-br/', '/es/'])
      expect(sitemap).toContain(`<loc>https://remoteharness.app${path}</loc>`)
    expect(robotsTxt()).toContain('Sitemap: https://remoteharness.app/sitemap.xml')
    expect(robotsTxt()).toContain('Disallow: /ios/')
    expect(faviconSvg().startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true)
    // The Cursor Signal on the flat warm dark: the prompt cut out of the block, the arcs, the corners.
    expect(faviconSvg()).toContain('<rect width="256" height="256" rx="56" fill="#1c1a17"/>')
    expect(faviconSvg()).toContain(
      '<path d="M47 99L81 128L47 157" fill="none" stroke="#000" stroke-width="26"',
    )
    expect(faviconSvg()).toContain('A116 116 0 0 1 190.9 202.6')
    expect(faviconSvg()).not.toContain('<circle')
  })

  test('the sitemap dates the addresses it has a date for, and only those', () => {
    const sitemap = sitemapXml({
      '/en/': '2026-12-01T15:30:00-03:00',
      '/pt-br/docs/daemon/': '2026-11-20T08:05:00+00:00',
      '/not-a-page/': '2026-12-01T15:30:00-03:00',
    })
    expect(sitemap).toContain(
      '<url><loc>https://remoteharness.app/en/</loc><lastmod>2026-12-01T15:30:00-03:00</lastmod></url>',
    )
    expect(sitemap).toContain(
      '<url><loc>https://remoteharness.app/pt-br/docs/daemon/</loc><lastmod>2026-11-20T08:05:00+00:00</lastmod></url>',
    )
    expect(sitemap).toContain('<url><loc>https://remoteharness.app/es/</loc></url>')
    expect(sitemap.match(/<lastmod>/g)).toHaveLength(2)
    expect(sitemap).not.toContain('not-a-page')
    // Without dates it is the list of addresses alone, never the time of the build.
    expect(sitemapXml()).not.toContain('<lastmod>')
    expect(sitemapXml({})).toBe(sitemapXml())
  })
})

describe('install link page', () => {
  test.each(WEB_LOCALES)('%s: the docs section its registration hint links to exists', (locale) => {
    const html = renderDoc(locale, 'getting-started') ?? ''
    const text = CATALOGS[locale].appLink.ios.registered
    const anchor = text.match(/getting-started\/#([a-z0-9-]+)\)/)?.[1]
    expect(anchor, text).toBeTruthy()
    expect(html).toContain(`id="${anchor}"`)
  })
})

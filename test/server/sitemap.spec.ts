import { describe, expect, it } from 'vitest'
import { SITEMAP_PAGES, toSitemapXml } from '../../server/utils/sitemap'

const ORIGIN = 'https://thelionhearts.eu'

describe('toSitemapXml', () => {
  it('lists every page and post as an absolute URL', () => {
    const xml = toSitemapXml(ORIGIN, ['/', '/roster'], [{ path: '/news/hello', date: '2026-10-09' }])

    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset /)
    expect(xml).toContain('<url><loc>https://thelionhearts.eu/</loc></url>')
    expect(xml).toContain('<url><loc>https://thelionhearts.eu/roster</loc></url>')
    expect(xml).toContain(
      '<url><loc>https://thelionhearts.eu/news/hello</loc><lastmod>2026-10-09</lastmod></url>',
    )
  })

  it('takes lastmod from a full timestamp or a Date, and drops an unusable one', () => {
    const xml = toSitemapXml(ORIGIN, [], [
      { path: '/news/a', date: '2026-10-09T18:00:00.000Z' },
      { path: '/news/b', date: new Date('2026-11-01T00:00:00Z') },
      { path: '/news/c', date: 'soon' },
      { path: '/news/d' },
    ])

    expect(xml).toContain('/news/a</loc><lastmod>2026-10-09</lastmod>')
    expect(xml).toContain('/news/b</loc><lastmod>2026-11-01</lastmod>')
    expect(xml).toContain('/news/c</loc></url>')
    expect(xml).toContain('/news/d</loc></url>')
  })

  it('escapes characters XML does not allow in text', () => {
    expect(toSitemapXml(ORIGIN, ['/news?a=1&b=2'], [])).toContain('/news?a=1&amp;b=2</loc>')
  })
})

describe('SITEMAP_PAGES', () => {
  it('leaves out the detail pages robots.txt disallows', () => {
    expect(SITEMAP_PAGES.some(path => path.startsWith('/characters/') || path.startsWith('/raids/'))).toBe(false)
  })
})

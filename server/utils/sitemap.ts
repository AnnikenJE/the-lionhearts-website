/**
 * The pages listed in `/sitemap.xml`, besides the news posts. Only pages crawlers may
 * visit: `/characters/` and `/raids/<code>` are disallowed in `public/robots.txt`
 * (a crawler walking them drained the Workers KV write budget), so they stay out.
 */
export const SITEMAP_PAGES = ['/', '/about', '/roster', '/raids', '/news', '/contact', '/privacy']

export interface SitemapPost {
  path: string
  date?: string | Date
}

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// A post's frontmatter date as YYYY-MM-DD, or undefined when it is not a usable date,
// in which case the entry simply has no <lastmod>.
const lastmodOf = (date: SitemapPost['date']): string | undefined => {
  if (date instanceof Date) return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10)
  return date?.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
}

/** Builds the sitemap for `origin` (e.g. `https://thelionhearts.eu`) from pages and posts. */
export function toSitemapXml(origin: string, pages: string[], posts: SitemapPost[]): string {
  const entries = [
    ...pages.map(path => ({ path, lastmod: undefined as string | undefined })),
    ...posts.map(post => ({ path: post.path, lastmod: lastmodOf(post.date) })),
  ]
  const urls = entries.map(({ path, lastmod }) => {
    const loc = `<loc>${escapeXml(new URL(path, origin).href)}</loc>`
    return `  <url>${loc}${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
}

import { NEWS_ENABLED } from '../../app/data/news'

// The origin comes from the request, like the canonical URLs in usePageSeo, so a
// preview build lists its own URLs rather than production's.
export default defineEventHandler(async (event) => {
  let posts: SitemapPost[] = []
  if (NEWS_ENABLED) {
    try {
      posts = await fetchNewsList(event)
    }
    catch {
      // D1 timed out or failed: list the pages without the posts rather than fail the
      // whole sitemap. The next crawl picks the posts up again.
    }
  }

  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return toSitemapXml(getRequestURL(event).origin, SITEMAP_PAGES, posts)
})

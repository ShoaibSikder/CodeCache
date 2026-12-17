# CodeCache SEO

This note describes the SEO work, the evidence behind the initial keyword map, and the owner steps still needed after deployment. It does not promise a ranking position; search engines choose results from their own crawl, relevance, and quality systems.

## What is implemented

| Area | Implementation |
|---|---|
| Crawlable page content | Vercel builds static HTML snapshots for the home page, programming guides, playground, and active language references. The React app replaces the fallback after it starts. |
| Page metadata | Unique titles, descriptions, canonical URLs, robots directives, Open Graph, and Twitter metadata for public routes. |
| Structured data | Organization and WebSite on the home page; BreadcrumbList on inner pages; Article and matching FAQPage data on guides. No address, ratings, prices, or brand social accounts are invented. |
| Discovery files | Vercel generates `sitemap.xml` and `llms.txt` on each build. `robots.txt` permits public content and points to the sitemap. |
| Private and utility pages | Login, registration, account, search, and admin pages get `noindex` response headers and client metadata; they are excluded from the sitemap. The Render API host has its own robots file that disallows crawling. |
| Sharing image | `public/og-image.png` is 1200 × 630; `public/logo.png` is a 512 × 512 organization logo. |
| IndexNow | A public verification key and a manual URL submission script are prepared. The script is not run automatically during deployment. |
| Images | The developer portrait has descriptive alt text. Catalog images use authored alt text or their existing title and accept intrinsic dimensions; lesson image records still need review for missing descriptions and dimensions. |

Vercel’s `build:vercel` step fetches the public Render language catalog to generate one static reference page and sitemap entry per active language. The build retries while a sleeping Render service wakes; if the public catalog API is unavailable, the build stops with an error instead of publishing a misleading sitemap.

Google can render JavaScript, but recommends server-side or pre-rendering because it improves access for crawlers that do not execute JavaScript and can improve speed. See [Google’s JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

## Initial keyword map

These are working targets based on the site’s real content and current search-result wording. They are not search-volume claims. Replace or refine them with Search Console query data after the site has impressions.

| Page | Main phrase | Related phrases |
|---|---|---|
| Home | programming tutorials and code examples | learn programming, programming references, code examples |
| Python reference | Python tutorials and examples | Python basics, Python code examples, learn Python step by step |
| JavaScript reference | JavaScript tutorials and examples | JavaScript basics, JavaScript code examples, practice JavaScript |
| C reference | C programming tutorials and examples | C basics, C code examples, learn C programming |
| Playground | online code playground | run code in a browser, programming practice |
| Guide: start learning | how to learn programming | programming for beginners, learn coding step by step |
| Guide: choose a language | best first programming language | beginner programming language, Python or JavaScript |
| Guide: Python basics | Python tutorial for beginners | Python basics, Python examples |
| Guide: JavaScript practice | JavaScript tutorial for beginners | JavaScript examples, JavaScript practice |
| Guide: loops | programming loops explained | for loop examples, while loop explained |
| Guide: syntax | how to remember programming syntax | practice code examples, active recall programming |

Search Console data, regional search preferences, and user interviews were not available during this pass. Treat the map as a starting hypothesis, not a final market study. The initial phrases reflect wording currently used by beginner tutorials and reference results, such as [Python’s beginner guide](https://wiki.python.org/python/BeginnersGuide.html) and [JavaScript tutorial pages](https://www.w3schools.com/js/).

## Facts intentionally omitted

- CodeCache is presented as an online programming-learning site, not a local business. No LocalBusiness schema or Google Business Profile is prepared because no customer-facing physical location was provided.
- The repository identifies the product as CodeCache and describes its references, examples, learning paths, and playground. No phone, business address, opening hours, price, rating, or official brand social accounts were added to metadata.
- The current API returns `seo_lastmod`, based on the last update to an active language, section, subsection, or lesson item. Sitemap dates are included only when sourced from those update timestamps or the guide publication date; build time is not used as a fake `lastmod`.
- Search-result wording does not guarantee that a phrase has meaningful volume for this audience. Check Search Console before making large content changes.

## Robots and indexing

The Vercel site leaves private routes crawlable so search engines can read their `noindex` response headers. Google explains that a URL blocked in `robots.txt` cannot expose its `noindex` directive and may still appear as a URL-only search result. See [Google’s noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) and [robots.txt guidance](https://developers.google.com/crawling/docs/robots-txt/useful-robots-txt-rules). The Render hostname contains only the API, admin, and health endpoints, so its separate `robots.txt` disallows that host.

The sitemap’s `lastmod` values use timestamps from catalog content and guide publication dates. Google says `lastmod` should reflect a significant page update and should be omitted when it cannot be kept accurate. See [Google’s sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

## Owner steps after deployment

1. Deploy the backend changes and confirm `https://codecache-6on4.onrender.com/robots.txt` returns plain text. Keep `DJANGO_SETTINGS_MODULE=config.settings.production` enabled in Render.
2. Deploy the frontend with `VITE_API_URL=https://codecache-6on4.onrender.com/api/v1` and `VITE_USE_MOCK=false`. Confirm the production domain is `https://codecachee.vercel.app`; update `SITE.origin` and redeploy if the canonical domain changes.
3. Inspect `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/`, `/guides`, `/guides/start-learning-programming`, and a language route. Check the raw response source for the page’s title, description, canonical URL, one H1, visible text, and JSON-LD.
4. In [Google Search Console](https://search.google.com/search-console), add the site property, verify ownership, submit `https://codecachee.vercel.app/sitemap.xml`, then inspect the home page and one guide. Search engines decide when and whether to index; submitting is not a guarantee.
5. In [Bing Webmaster Tools](https://www.bing.com/webmasters), import the verified Search Console property and confirm the sitemap. IndexNow is separate; Google does not use it.
6. After the site and key file are live, submit new or materially changed URLs to IndexNow manually from `frontend/`:

   ```powershell
   npm run seo:indexnow -- https://codecachee.vercel.app/ https://codecachee.vercel.app/guides
   ```

   The key file is public by design. This command sends the listed URLs to IndexNow; it has not been run as part of this code change. See [Bing’s IndexNow setup](https://www.bing.com/indexnow/getstarted).

7. Run the home page and article JSON-LD through Google’s [Rich Results Test](https://search.google.com/test/rich-results) and [Schema.org Validator](https://validator.schema.org/). Check the rendered page in Search Console’s URL Inspection tool after deployment.

## First 30 days

| When | Review |
|---|---|
| Day 0 | Confirm property verification, sitemap status, canonical domain, HTTPS, crawlable snapshots, and no unexpected `noindex` on public pages. |
| Days 1–7 | Check Search Console indexing and crawl errors. Compare submitted URLs with discovered and indexed pages; fix broken routes or sitemap/API generation errors. |
| Days 8–14 | Review impressions and queries by page. Compare actual queries with the initial keyword map; prioritize pages with impressions but weak relevance or unclear snippets. |
| Days 15–30 | Improve the most useful pages using actual reader questions and search queries. Check clicks, impressions, average position, and engagement trends without treating ranking changes as guarantees. |


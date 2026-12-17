import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { breadcrumbSchema, organizationSchema, SITE, websiteSchema } from '../src/lib/site.js';
import { GUIDE_PUBLISHED_ON, GUIDES } from '../src/content/guides.js';

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputRoot = path.join(frontendRoot, 'dist');
const template = await readFile(path.join(outputRoot, 'index.html'), 'utf8');
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function updateMeta(html, name, content, property = false) {
  const attribute = property ? 'property' : 'name';
  const selector = new RegExp(`<meta ${attribute}="${name}"[^>]*>`);
  if (!selector.test(html)) throw new Error(`Missing metadata placeholder: ${name}`);
  return html.replace(selector, `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`);
}

function renderSnapshot({ title, description, path: pagePath, body, schema, robots = 'index,follow', ogType = 'website' }) {
  const canonical = new URL(pagePath, SITE.origin).href;
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = updateMeta(html, 'description', description);
  html = updateMeta(html, 'robots', robots);
  html = updateMeta(html, 'og:type', ogType, true);
  html = updateMeta(html, 'og:title', title, true);
  html = updateMeta(html, 'og:description', description, true);
  html = updateMeta(html, 'og:url', canonical, true);
  html = updateMeta(html, 'twitter:title', title);
  html = updateMeta(html, 'twitter:description', description);
  const canonicalTag = /<link rel="canonical"[^>]*>/;
  if (!canonicalTag.test(html)) throw new Error('Missing canonical metadata placeholder.');
  html = html.replace(canonicalTag, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  const schemaTag = /<script id="seo-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/;
  if (!schemaTag.test(html)) throw new Error('Missing JSON-LD metadata placeholder.');
  html = html.replace(schemaTag, `<script id="seo-jsonld" type="application/ld+json">${safeJson(schema)}</script>`);
  const fallback = /<!--SEO_FALLBACK_START-->[\s\S]*?<!--SEO_FALLBACK_END-->/;
  if (!fallback.test(html)) throw new Error('Missing static HTML fallback markers.');
  html = html.replace(fallback, `<!--SEO_FALLBACK_START-->\n${body}\n<!--SEO_FALLBACK_END-->`);
  return html;
}

function organizationAndWebsite() {
  return [organizationSchema(), websiteSchema()];
}

function linkList(items) {
  return `<ul>${items.map(({ name, path: itemPath, description }) => `
    <li><a href="${escapeHtml(itemPath)}">${escapeHtml(name)}</a>${description ? ` — ${escapeHtml(description)}` : ''}</li>`).join('')}
  </ul>`;
}

function homeBody(languages) {
  const languageLinks = languages.map((language) => ({
    name: `${language.name} reference`,
    path: `/language/${language.slug}`,
    description: language.description || '',
  }));
  return `<main class="seo-fallback">
    <h1>Learn programming. Recall it faster.</h1>
    <p>Explore programming references, topic explanations, and code examples. Choose a language, study one concept at a time, and practice what you learn.</p>
    <p><a href="/playground">Open the code playground</a> · <a href="/guides">Read programming guides</a></p>
    <h2>Programming languages and topics</h2>
    ${languageLinks.length ? linkList(languageLinks) : '<p>Browse the CodeCache library for language references and examples.</p>'}
    <h2>Guides for learning programming</h2>
    ${linkList(GUIDES.map((guide) => ({ name: guide.title, path: `/guides/${guide.slug}` })))}
  </main>`;
}

function guideBody(guide) {
  const sections = guide.sections.map((section) => `
    <section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</section>`).join('');
  const faqs = guide.faq.map((item) => `<div><h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p></div>`).join('');
  const related = guide.related.map((item) => `<li><a href="${escapeHtml(item.path)}">${escapeHtml(item.label)}</a></li>`).join('');
  return `<main class="seo-fallback">
    <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/guides">Guides</a> / ${escapeHtml(guide.title)}</nav>
    <article><p>Programming guide</p><h1>${escapeHtml(guide.title)}</h1>
      <p>${escapeHtml(guide.answer)}</p>
      <p>Published <time datetime="${GUIDE_PUBLISHED_ON}">${GUIDE_PUBLISHED_ON}</time></p>
      ${sections}<section><h2>Common questions</h2>${faqs}</section>
      <nav aria-label="Related learning pages"><h2>Keep learning</h2><ul>${related}<li><a href="/guides">All programming guides</a></li></ul></nav>
    </article>
  </main>`;
}

function guideSchema(guide, route) {
  const organization = organizationSchema();
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      datePublished: GUIDE_PUBLISHED_ON,
      dateModified: GUIDE_PUBLISHED_ON,
      author: { '@type': 'Organization', name: SITE.name, url: `${SITE.origin}/` },
      publisher: { '@type': 'Organization', name: SITE.name, url: `${SITE.origin}/`, logo: organization.logo },
      mainEntityOfPage: `${SITE.origin}${route}`,
      image: `${SITE.origin}${SITE.ogImage}`,
    },
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Guides', path: '/guides' },
      { name: guide.title, path: route },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: guide.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  ];
}

function playgroundBody() {
  return `<main class="seo-fallback">
    <nav aria-label="Breadcrumb"><a href="/">Home</a> / Playground</nav>
    <h1>Online Code Playground</h1>
    <p>Write a short program, choose a supported language, and run the example from your browser. Use the playground to test an idea from a CodeCache reference.</p>
    <p><a href="/language/python">Browse Python examples</a> · <a href="/guides">Read programming guides</a></p>
  </main>`;
}

function languageBody(language, outline) {
  const sections = outline?.sections || [];
  const renderItem = (item) => {
    const data = item?.data && typeof item.data === 'object' ? item.data : {};
    const text = (value) => typeof value === 'string' ? escapeHtml(value) : '';
    switch (item?.type) {
      case 'heading': return data.text ? `<h4>${text(data.text)}</h4>` : '';
      case 'paragraph': return data.text ? `<p>${text(data.text)}</p>` : '';
      case 'list': {
        if (!Array.isArray(data.items)) return '';
        const tag = data.ordered ? 'ol' : 'ul';
        return `<${tag}>${data.items.map((entry) => `<li>${text(entry)}</li>`).join('')}</${tag}>`;
      }
      case 'code':
        return typeof data.code === 'string'
          ? `<figure><figcaption>${text(data.title || 'Code example')}</figcaption><pre><code>${text(data.code)}</code></pre></figure>`
          : '';
      case 'output': return data.text ? `<p><strong>Output:</strong></p><pre><code>${text(data.text)}</code></pre>` : '';
      case 'note':
      case 'tip':
      case 'warning':
        return data.text ? `<aside><p><strong>${item.type === 'warning' ? 'Watch out' : item.type === 'tip' ? 'Tip' : 'Note'}:</strong> ${text(data.text)}</p></aside>` : '';
      case 'table': {
        if (!Array.isArray(data.headers) || !Array.isArray(data.rows)) return '';
        const headers = data.headers.map((cell) => `<th scope="col">${text(cell)}</th>`).join('');
        const rows = data.rows.map((row) => Array.isArray(row) ? `<tr>${row.map((cell) => `<td>${text(cell)}</td>`).join('')}</tr>` : '').join('');
        return `<div><table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div>`;
      }
      case 'divider': return '<hr />';
      default: return '';
    }
  };
  const items = sections.map((section) => `
    <section id="${escapeHtml(section.id)}"><h2>${escapeHtml(section.title)}</h2>
      ${(section.subsections || []).map((topic) => `
        <article id="${escapeHtml(topic.id)}"><h3>${escapeHtml(topic.title)}</h3>
          ${(topic.content_items || []).map(renderItem).join('')}
        </article>`).join('')}
      ${!section.subsections?.length && Array.isArray(section.items) ? section.items.map(renderItem).join('') : ''}
    </section>`).join('');
  const description = language.description || `Explore ${language.name} topics and code examples in the CodeCache programming reference.`;
  return `<main class="seo-fallback">
    <nav aria-label="Breadcrumb"><a href="/">Home</a> / ${escapeHtml(language.name)}</nav>
    <h1>${escapeHtml(language.name)} reference and examples</h1>
    <p>${escapeHtml(description)}</p>
    <p>Read organized topics, review examples, and use the playground to practice a concept.</p>
    <h2>Topics in this reference</h2>
    ${items || '<p>Topics will appear here as the reference is published.</p>'}
    <p><a href="/playground">Open the code playground</a> · <a href="/guides">Read programming guides</a></p>
  </main>`;
}

function languageTitle(name) {
  const preferred = `${name} Tutorials & Examples | CodeCache`;
  return preferred.length <= 60 ? preferred : `${name} | CodeCache`;
}

function languageDescription(language) {
  const source = (language.description || '').replace(/\s+/g, ' ').trim();
  const description = source || `Explore ${language.name} topics, explanations, and code examples in the CodeCache programming reference.`;
  return description.length <= 155 ? description : `${description.slice(0, 152).trimEnd()}...`;
}

function pageSchema(route, name) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name,
      url: `${SITE.origin}${route}`,
      isPartOf: { '@type': 'WebSite', name: SITE.name, url: `${SITE.origin}/` },
    },
    breadcrumbSchema([{ name: 'Home', path: '/' }, { name, path: route }]),
  ];
}

function sitemapXml(entries) {
  const rows = entries.map((entry) => `  <url>\n    <loc>${escapeHtml(new URL(entry.path, SITE.origin).href)}</loc>${entry.lastmod ? `\n    <lastmod>${escapeHtml(entry.lastmod)}</lastmod>` : ''}\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}

function llmsText(languages) {
  const lines = [
    '# CodeCache',
    '',
    '> CodeCache is a programming learning and reference site with organized language topics, code examples, and browser-based practice.',
    '',
    '## Key pages',
    `- [Home](${SITE.origin}/): Programming references and examples.`,
    `- [Programming library](${SITE.origin}/#languages): Browse the available language references.`,
    `- [Code playground](${SITE.origin}/playground): Write and run short programming examples.`,
    `- [Programming guides](${SITE.origin}/guides): Practical guides for learning and practicing programming.`,
    '',
    '## Language references',
    ...languages.map((language) => `- [${language.name}](${SITE.origin}/language/${language.slug}): ${language.description || `Topics and code examples for ${language.name}.`}`),
    '',
    '## Guides',
    ...GUIDES.map((guide) => `- [${guide.title}](${SITE.origin}/guides/${guide.slug}): ${guide.description}`),
    '',
  ];
  if (lines.length > 150) throw new Error('Generated llms.txt exceeds the 150-line limit.');
  return `${lines.join('\n')}\n`;
}

function dateOnly(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? undefined : date.toISOString().slice(0, 10);
}

async function fetchJsonWithRetry(url) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120_000);
    try {
      const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
      if (!response.ok) throw new Error(`Public catalog request returned HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < 2) await sleep([5_000, 15_000][attempt]);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`Could not read the public catalog during SEO generation: ${lastError?.message || 'unknown error'}`);
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index]);
    }
  }));
  return results;
}

async function loadLanguages() {
  if (process.env.VERCEL !== '1') {
    console.log('Local SEO build: skipping live catalog fetch; language snapshots will be produced on Vercel.');
    return [];
  }
  const configured = (process.env.VITE_API_URL || '').replace(/\/+$/, '');
  if (!configured) throw new Error('VITE_API_URL is required to generate catalog SEO pages.');
  const apiBase = configured.endsWith('/api/v1') ? configured : `${configured}/api/v1`;
  const payload = await fetchJsonWithRetry(`${apiBase}/languages/`);
  const languages = Array.isArray(payload?.data) ? payload.data : [];
  if (!languages.length) throw new Error('The public API returned no active catalog languages.');

  const allowed = languages.filter((language) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(language.slug));
  const outlines = await mapLimit(allowed, 3, async (language) => {
    try {
      const payload = await fetchJsonWithRetry(`${apiBase}/languages/${encodeURIComponent(language.slug)}/`);
      return [language.slug, payload?.data || null];
    } catch (error) {
      console.warn(`No static lesson content for ${language.slug}: ${error.message}`);
      return [language.slug, null];
    }
  });
  return { languages: allowed, outlines: new Map(outlines) };
}

async function writeRoute(route, html) {
  const filePath = route === '/' ? path.join(outputRoot, 'index.html') : path.join(outputRoot, route.replace(/^\//, ''), 'index.html');
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, html, 'utf8');
}

const catalog = await loadLanguages();
const languages = Array.isArray(catalog) ? catalog : catalog.languages;
const outlines = Array.isArray(catalog) ? new Map() : catalog.outlines;

await writeRoute('/', renderSnapshot({
  title: 'Programming Tutorials & Code Examples | CodeCache',
  description: 'Browse clear programming references, code examples, and learning paths. Explore Python, JavaScript, C, C++, Java, and more at your pace.',
  path: '/',
  body: homeBody(languages),
  schema: organizationAndWebsite(),
}));

const guideListRoute = '/guides';
await writeRoute(guideListRoute, renderSnapshot({
  title: 'Programming Guides for Beginners | CodeCache',
  description: 'Practical programming guides about learning to code, choosing a first language, Python, JavaScript, loops, and remembering syntax.',
  path: guideListRoute,
  body: `<main class="seo-fallback"><nav aria-label="Breadcrumb"><a href="/">Home</a> / Guides</nav><h1>Practical guides to learning programming</h1><p>Clear answers to common questions about starting to code, learning language basics, and practicing what you read.</p>${linkList(GUIDES.map((guide) => ({ name: guide.title, path: `/guides/${guide.slug}`, description: guide.description })))}</main>`,
  schema: [organizationSchema(), websiteSchema(), breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Guides', path: guideListRoute }]), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Programming Guides', url: `${SITE.origin}${guideListRoute}`,
    description: 'Practical guides for learning programming concepts and practicing code.',
  }],
}));

const sitemapEntries = [
  { path: '/' },
  { path: '/playground' },
  { path: '/guides', lastmod: GUIDE_PUBLISHED_ON },
];

for (const guide of GUIDES) {
  const route = `/guides/${guide.slug}`;
  await writeRoute(route, renderSnapshot({
    title: guide.seoTitle,
    description: guide.description,
    path: route,
    ogType: 'article',
    body: guideBody(guide),
    schema: guideSchema(guide, route),
  }));
  sitemapEntries.push({ path: route, lastmod: GUIDE_PUBLISHED_ON });
}

const playgroundRoute = '/playground';
await writeRoute(playgroundRoute, renderSnapshot({
  title: 'Online Code Playground | CodeCache',
  description: 'Write and run short programming examples in the CodeCache browser playground, then return to the language reference.',
  path: playgroundRoute,
  body: playgroundBody(),
  schema: pageSchema(playgroundRoute, 'Online Code Playground'),
}));

for (const language of languages) {
  const route = `/language/${language.slug}`;
  const outline = outlines.get(language.slug);
  await writeRoute(route, renderSnapshot({
    title: languageTitle(language.name),
    description: languageDescription(language),
    path: route,
    body: languageBody(language, outline),
    schema: pageSchema(route, `${language.name} reference and examples`),
  }));
  sitemapEntries.push({ path: route, lastmod: dateOnly(language.seo_lastmod || language.updated_at) });
}

await writeFile(path.join(outputRoot, 'sitemap.xml'), sitemapXml(sitemapEntries), 'utf8');
await writeFile(path.join(outputRoot, 'llms.txt'), llmsText(languages), 'utf8');
console.log(`SEO pages generated: ${sitemapEntries.length} indexable URLs, ${languages.length} language references, ${GUIDES.length} guides.`);

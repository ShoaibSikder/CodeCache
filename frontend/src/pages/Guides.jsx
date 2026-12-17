import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { breadcrumbSchema, organizationSchema, setPageSEO, SITE, websiteSchema } from '../lib/site.js';
import { GUIDE_PUBLISHED_ON, GUIDES } from '../content/guides.js';

function Breadcrumbs({ current }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted">
      <Link className="hover:text-brand hover:underline" to="/">Home</Link>
      <ChevronRight size={15} aria-hidden="true" />
      <Link className="hover:text-brand hover:underline" to="/guides">Guides</Link>
      {current && (
        <>
          <ChevronRight size={15} aria-hidden="true" />
          <span aria-current="page" className="text-ink">{current}</span>
        </>
      )}
    </nav>
  );
}

function formatDate(value) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  });
}

export function GuidesIndex() {
  useEffect(() => {
    const path = '/guides';
    setPageSEO({
      title: 'Programming Guides for Beginners | CodeCache',
      description: 'Practical programming guides about learning to code, choosing a first language, Python, JavaScript, loops, and remembering syntax.',
      path,
      schema: [
        websiteSchema(),
        breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Guides', path }]),
        { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Programming Guides', url: `${SITE.origin}${path}`, description: 'Practical guides for learning programming concepts and practicing code.' },
      ],
    });
  }, []);

  return (
    <div className="wrap max-w-5xl py-10 sm:py-14">
      <Breadcrumbs />
      <header className="max-w-3xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[.12em] text-brand">CodeCache guides</p>
        <h1 className="page-title">Practical guides to learning programming</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted">
          Clear answers to common questions about starting to code, learning language basics, and practicing what you read.
        </p>
      </header>
      <div className="mt-9 grid gap-4 md:grid-cols-2">
        {GUIDES.map((guide) => (
          <article key={guide.slug} className="card flex flex-col p-5 sm:p-6">
            <h2 className="text-xl font-bold leading-snug">
              <Link className="hover:text-brand" to={`/guides/${guide.slug}`}>{guide.title}</Link>
            </h2>
            <p className="mt-3 flex-1 leading-relaxed text-muted">{guide.description}</p>
            <Link className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline" to={`/guides/${guide.slug}`}>
              Read guide <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
      <section className="mt-10 rounded-card border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-xl font-bold">Continue with a reference</h2>
        <p className="mt-2 text-muted">Browse language topics and read examples alongside the explanations.</p>
        <Link className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline" to="/#languages">
          Browse the programming library <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}

function articleSchema(guide, path) {
  const publisher = organizationSchema();
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      datePublished: GUIDE_PUBLISHED_ON,
      dateModified: GUIDE_PUBLISHED_ON,
      author: { '@type': 'Organization', name: SITE.name, url: `${SITE.origin}/` },
      publisher: { '@type': 'Organization', name: SITE.name, url: `${SITE.origin}/`, logo: publisher.logo },
      mainEntityOfPage: `${SITE.origin}${path}`,
      image: `${SITE.origin}${SITE.ogImage}`,
    },
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Guides', path: '/guides' },
      { name: guide.title, path },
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

export function GuideArticle() {
  const { slug } = useParams();
  const guide = GUIDES.find((item) => item.slug === slug);
  const path = `/guides/${slug}`;

  useEffect(() => {
    if (!guide) {
      setPageSEO({ title: 'Guide Not Found | CodeCache', description: 'This CodeCache guide could not be found.', path, noIndex: true });
      return;
    }
    setPageSEO({ title: guide.seoTitle, description: guide.description, path, schema: articleSchema(guide, path), ogType: 'article' });
  }, [guide, path]);

  if (!guide) {
    return (
      <div className="wrap max-w-3xl py-16">
        <Breadcrumbs />
        <h1 className="page-title">Guide not found</h1>
        <p className="mt-3 text-muted">This guide may have moved or been removed.</p>
        <Link className="btn-primary mt-5" to="/guides">Browse programming guides</Link>
      </div>
    );
  }

  return (
    <article className="wrap max-w-3xl py-10 sm:py-14">
      <Breadcrumbs current={guide.title} />
      <header className="border-b border-line pb-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[.12em] text-brand">Programming guide</p>
        <h1 className="page-title">{guide.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{guide.answer}</p>
        <p className="mt-4 text-sm text-muted">
          Published <time dateTime={GUIDE_PUBLISHED_ON}>{formatDate(GUIDE_PUBLISHED_ON)}</time>
        </p>
      </header>
      <div className="prose-cc mt-8 space-y-8">
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="mb-3 text-2xl font-bold">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
      </div>
      <section className="mt-10 border-t border-line pt-7" aria-labelledby="guide-faq">
        <h2 id="guide-faq" className="text-2xl font-bold">Common questions</h2>
        <div className="mt-5 space-y-5">
          {guide.faq.map((item) => (
            <div key={item.question}>
              <h3 className="text-lg font-semibold">{item.question}</h3>
              <p className="mt-1 leading-relaxed text-muted">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>
      <nav className="mt-10 border-t border-line pt-7" aria-label="Related learning pages">
        <h2 className="text-lg font-bold">Keep learning</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {guide.related.map((link) => (
            <li key={link.path}><Link className="font-semibold text-brand hover:underline" to={link.path}>{link.label}</Link></li>
          ))}
          <li><Link className="font-semibold text-brand hover:underline" to="/guides">All programming guides</Link></li>
        </ul>
      </nav>
    </article>
  );
}

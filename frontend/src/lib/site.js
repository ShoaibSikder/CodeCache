export const SITE = {
  name: 'CodeCache',
  origin: 'https://codecachee.vercel.app',
  tagline: 'Learn programming with clear examples',
  short: 'Programming references and examples',
  blurb: 'Structured programming references, code examples, and a browser playground for practicing concepts.',
  ogImage: '/og-image.png',
  handle: 'shoaibsikder',
  links: {
    github: 'https://github.com/ShoaibSikder',
    linkedin: '',
    instagram: '',
    website: '',
    facebook: '',
    email: '',
    portfolio: '',
  },
};

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: `${SITE.origin}/`,
    description: SITE.blurb,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE.origin}/logo.png`,
      width: 512,
      height: 512,
    },
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: `${SITE.origin}/`,
    description: SITE.blurb,
    publisher: { '@type': 'Organization', name: SITE.name, url: `${SITE.origin}/` },
  };
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(item.path, SITE.origin).href,
    })),
  };
}

function setMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    const [, key, val] = selector.match(/\[(name|property)="([^"]+)"\]/) || [];
    if (key) element.setAttribute(key, val);
    document.head.append(element);
  }
  element.setAttribute(attribute, value);
}

function setCanonical(path) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.append(link);
  }
  link.href = new URL(path, SITE.origin).href;
}

export function setPageSEO({ title, description, path = window.location.pathname, noIndex = false, schema = null, ogType = 'website' }) {
  document.title = title;
  setMeta('meta[name="description"]', 'content', description);
  setMeta('meta[name="robots"]', 'content', noIndex ? 'noindex,follow' : 'index,follow');
  setMeta('meta[property="og:type"]', 'content', ogType);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', description);
  setMeta('meta[property="og:url"]', 'content', new URL(path, SITE.origin).href);
  setMeta('meta[property="og:image"]', 'content', `${SITE.origin}${SITE.ogImage}`);
  setMeta('meta[property="og:image:width"]', 'content', '1200');
  setMeta('meta[property="og:image:height"]', 'content', '630');
  setMeta('meta[property="og:image:alt"]', 'content', 'CodeCache programming references and code examples');
  setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
  setMeta('meta[name="twitter:title"]', 'content', title);
  setMeta('meta[name="twitter:description"]', 'content', description);
  setMeta('meta[name="twitter:image"]', 'content', `${SITE.origin}${SITE.ogImage}`);
  setCanonical(path);

  document.getElementById('seo-jsonld')?.remove();
  if (schema) {
    const script = document.createElement('script');
    script.id = 'seo-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(Array.isArray(schema) ? schema : [schema]);
    document.head.append(script);
  }
}

function isPrivatePath(path) {
  return /^\/(?:admin|login|register|saved|learn|profile|search)(?:\/|$)/.test(path);
}

export function setPageTitle(pageName) {
  const path = window.location.pathname;
  const noIndex = isPrivatePath(path) || pageName === 'Page not found';

  if (path === '/') {
    const description = 'Browse clear programming references, code examples, and learning paths. Explore Python, JavaScript, C, C++, Java, and more at your pace.';
    setPageSEO({
      title: 'Programming Tutorials & Code Examples | CodeCache',
      description,
      path: '/',
      schema: [organizationSchema(), websiteSchema()],
    });
    return;
  }

  if (path.startsWith('/language/')) {
    const language = pageName || 'Programming';
    setPageSEO({
      title: `Learn ${language}: Topics & Examples | CodeCache`,
      description: `Explore ${language} topics, explanations, and code examples in the CodeCache programming reference.`,
      path,
      schema: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: language, path }]),
    });
    return;
  }

  const pages = {
    Playground: {
      title: 'Online Code Playground | CodeCache',
      description: 'Write and run short programming examples in the CodeCache browser playground, then return to the language reference.',
    },
    'Search results': {
      title: 'Search CodeCache',
      description: 'Search programming references, topics, and code examples in CodeCache.',
    },
    'Learning path': {
      title: 'Your Learning Path | CodeCache',
      description: 'Review your saved progress and continue learning programming in CodeCache.',
    },
    Saved: {
      title: 'Saved Code Examples | CodeCache',
      description: 'Return to the programming examples you saved in CodeCache.',
    },
    Profile: {
      title: 'Your Profile | CodeCache',
      description: 'Manage your CodeCache profile and learning activity.',
    },
    Login: {
      title: 'Sign In | CodeCache',
      description: 'Sign in to continue your learning path and revisit saved code.',
    },
    Register: {
      title: 'Create an Account | CodeCache',
      description: 'Create a CodeCache account to save code examples and track learning progress.',
    },
    'Admin sign in': {
      title: 'Administration Sign In | CodeCache',
      description: 'Sign in to the CodeCache administration area.',
    },
    Admin: {
      title: `${pageName} | CodeCache`,
      description: 'Manage CodeCache learning content and site activity.',
    },
    'Page not found': {
      title: 'Page Not Found | CodeCache',
      description: 'The requested CodeCache page could not be found.',
    },
  };
  const meta = pages[pageName] || { title: `${pageName} | CodeCache`, description: SITE.blurb };
  setPageSEO({ ...meta, path, noIndex });
}

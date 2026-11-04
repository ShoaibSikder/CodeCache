// Edit these values. Links left empty are hidden automatically.
export const SITE = {
  name: 'CodeCache',
  tagline: 'The Fastest Way to Recall Code',
  short: 'Recall Code Faster',
  blurb: 'Curated, editable code snippets for modern developers. Copy, run, and ship faster.',
  handle: 'shoaibsikder',
  links: {
    github: 'https://github.com/ShoaibSikder',
    linkedin: '',
    instagram: '',
    website: '',
    facebook: '',
    email: '', // e.g. you@example.com
    portfolio: '',
  },
};

export function setPageTitle(pageName) {
  document.title = `${pageName} | ${SITE.name}`;
}

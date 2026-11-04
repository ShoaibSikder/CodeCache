import { Link } from 'react-router-dom';
import { BookOpen, Github, Globe2, Home, Instagram, Linkedin, Mail, Search } from 'lucide-react';
import Logo from './Logo.jsx';
import { SITE } from '../lib/site.js';

const TAGS = ['React', 'Tailwind CSS', 'Node.js', 'PostgreSQL'];
const CONNECT = [
  ['GitHub', Github, 'https://github.com/ShoaibSikder'],
  ['LinkedIn', Linkedin, 'https://www.linkedin.com/in/md-shoaib-sikder-232abb3b3/'],
  ['Instagram', Instagram, 'https://www.instagram.com/shoaibsikder0'],
  ['Website', Globe2, 'https://shoaibsikderportfolio.vercel.app'],
];
const RESOURCES = [
  ['Home', Home, '/'],
  ['Browse Languages', BookOpen, '/#languages'],
  ['Search Snippets', Search, '/search'],
  ['Learning & Practice', BookOpen, '/learn'],
];
const DEVELOPER_LINKS = [
  ['Portfolio', Globe2, 'https://shoaibsikderportfolio.vercel.app'],
  ['Email', Mail, 'mailto:shoaibsikder0@gmail.com'],
  ['LinkedIn', Linkedin, 'https://www.linkedin.com/in/md-shoaib-sikder-232abb3b3/'],
  ['GitHub', Github, 'https://github.com/ShoaibSikder'],
];
const row = 'flex min-h-[40px] items-center gap-2.5 text-[15px] text-muted transition-colors hover:text-brand';
const heading = 'mb-4 text-xs font-bold tracking-[0.14em] text-ink';

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface text-ink">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" aria-label="CodeCache home"><Logo sub={SITE.tagline} /></Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted">{SITE.blurb}</p>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Built with">
              {TAGS.map((tag) => <li key={tag} className="rounded-md border border-line bg-bg px-2.5 py-1 text-xs font-medium text-muted">{tag}</li>)}
            </ul>
          </div>

          <nav aria-label="Connect">
            <h2 className={heading}>CONNECT</h2>
            {CONNECT.map(([label, Icon, href]) => (
              <a className={row} href={href} key={label} target={href.startsWith('mailto:') ? undefined : '_blank'} rel={href.startsWith('mailto:') ? undefined : 'noreferrer'}>
                <Icon size={17} aria-hidden="true" />{label}
              </a>
            ))}
          </nav>

          <nav aria-label="Resources">
            <h2 className={heading}>RESOURCES</h2>
            {RESOURCES.map(([label, Icon, to]) => (
              <Link className={row} to={to} key={label}><Icon size={17} aria-hidden="true" />{label}</Link>
            ))}
          </nav>

          <div>
            <h2 className={heading}>DEVELOPER</h2>
            <div className="flex items-center gap-4">
              <img src="/images/developer.jpg" alt="MD. Shoaib Sikder" className="h-16 w-16 shrink-0 rounded-full border-2 border-brand/20 object-cover" loading="lazy" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">MD. Shoaib Sikder</p>
                <div className="mt-3 flex items-center gap-2">
                  {DEVELOPER_LINKS.map(([label, Icon, href]) => (
                    <a key={label} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel={href.startsWith('mailto:') ? undefined : 'noreferrer'} aria-label={label === 'Email' ? 'Email MD. Shoaib Sikder' : `MD. Shoaib Sikder on ${label}`} title={label}
                      className="grid h-8 w-8 place-items-center rounded-full bg-bg text-muted transition-colors hover:bg-brand/10 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                      <Icon size={16} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-10 border-t border-line pt-5 text-center text-xs text-muted">© {new Date().getFullYear()} CodeCache. All rights reserved.</p>
      </div>
    </footer>
  );
}

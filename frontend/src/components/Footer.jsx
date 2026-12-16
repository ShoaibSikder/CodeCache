import { Link } from 'react-router-dom';
import { Github, Globe2, Instagram, Linkedin, Mail } from 'lucide-react';
import Logo from './Logo.jsx';

const links = [
  ['GitHub', Github, 'https://github.com/ShoaibSikder'],
  ['LinkedIn', Linkedin, 'https://www.linkedin.com/in/md-shoaib-sikder-232abb3b3/'],
  ['Instagram', Instagram, 'https://www.instagram.com/shoaibsikder0'],
  ['Portfolio', Globe2, 'https://shoaibsikderportfolio.vercel.app'],
  ['Email', Mail, 'mailto:shoaibsikder0@gmail.com'],
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface text-sm text-muted">
      <div className="wrap flex flex-col items-center justify-between gap-5 py-8 lg:flex-row">
        <Link className="text-ink" to="/">
          <Logo />
        </Link>
        <nav className="flex gap-6" aria-label="Resources">
          {[
            ['Library', '/#languages'],
            ['Search', '/search'],
            ['Learning path', '/learn'],
          ].map(([label, to]) => (
            <Link key={to} className="py-3 hover:text-brand" to={to}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <img
            src="/images/developer.jpg"
            alt=""
            className="h-8 w-8 rounded-full object-cover"
            loading="lazy"
          />
          <span>© {new Date().getFullYear()} MD. Shoaib Sikder</span>
          <div className="flex">
            {links.map(([label, Icon, href]) => (
              <a
                key={href}
                href={href}
                aria-label={label}
                title={label}
                target="_blank"
                rel="noreferrer"
                className="btn-icon w-10"
              >
                <Icon size={17} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

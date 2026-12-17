import { Link } from 'react-router-dom';
import { Facebook, Github, Globe, Heart, Instagram, Linkedin, Mail } from 'lucide-react';
import Logo from './Logo.jsx';

const developer = 'Md. Shoaib Sikder';
const profiles = [
  ['GitHub', Github, 'https://github.com/ShoaibSikder'],
  ['LinkedIn', Linkedin, 'https://www.linkedin.com/in/md-shoaib-sikder-232abb3b3/'],
  ['Instagram', Instagram, 'https://www.instagram.com/shoaibsikder0'],
  ['Facebook', Facebook, 'https://www.facebook.com/shoaib.sikder.35'],
  ['Portfolio', Globe, 'https://shoaibsikderportfolio.vercel.app'],
  ['Email', Mail, 'mailto:shoaibsikder0@gmail.com'],
];

const navigation = [
  ['Explore', [
    ['Home', '/'],
    ['Library', '/#languages'],
    ['Programming guides', '/guides'],
    ['Search snippets', '/search'],
    ['Playground', '/playground'],
  ]],
  ['Your CodeCache', [
    ['Learning path', '/learn'],
    ['Saved snippets', '/saved'],
    ['Profile', '/profile'],
  ]],
];

const heading = 'mb-3.5 text-base font-bold tracking-normal';

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface text-[0.91rem]">
      <div className="wrap">
        <div className="grid grid-cols-[0.9fr_1.1fr] gap-x-4 gap-y-6 pb-8 pt-[30px] md:grid-cols-2 md:gap-[22px] md:pt-[46px] lg:grid-cols-[1.3fr_1fr_1fr_1.55fr] xl:gap-9">
          <div className="col-span-full md:col-span-1">
            <Link className="flex w-fit" to="/" aria-label="CodeCache home">
              <Logo />
            </Link>
            <p className="mt-[18px] text-sm leading-6 text-muted md:max-w-[22ch]">
              Find code snippets, run examples and pick up where you left off.
            </p>
          </div>

          {navigation.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className={heading}>{title}</h2>
              {links.map(([label, to]) => (
                <Link
                  key={to}
                  to={to}
                  className="block w-fit py-2 font-[450] hover:text-brand hover:underline md:py-[5px]"
                >
                  {label}
                </Link>
              ))}
            </nav>
          ))}

          <section className="col-span-full md:col-span-1" aria-labelledby="footer-developer">
            <h2 className={heading} id="footer-developer">Developer</h2>
            <div className="flex items-center gap-3.5">
              <img
                src="/images/developer.jpg"
                width="60"
                height="60"
                loading="lazy"
                decoding="async"
                alt="Portrait of Md. Shoaib Sikder"
                className="h-[60px] w-[60px] shrink-0 rounded-full border-2 border-line object-cover"
              />
              <div>
                <strong className="text-[1.04rem]">{developer}</strong>
                <small className="mt-0.5 block text-[0.84rem] text-muted">Full-Stack Web Developer</small>
              </div>
            </div>
            <p className="my-2.5 text-sm leading-6 text-muted">
              Passionate full-stack web developer specializing in Django and React.js. Building modern, scalable web apps.
            </p>
            <nav className="flex flex-wrap gap-1.5" aria-label="Developer links">
              {profiles.map(([label, Icon, href]) => (
                <a
                  key={href}
                  href={href}
                  aria-label={label}
                  title={label}
                  target={href.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noreferrer"
                  className="grid h-[39px] w-[39px] place-items-center rounded-full border border-line text-brand transition-colors hover:bg-brand/10"
                >
                  <Icon size={18} aria-hidden="true" />
                </a>
              ))}
            </nav>
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-line py-5 text-center text-xs text-muted md:justify-between md:text-[0.84rem]">
          <span>© {new Date().getFullYear()} CodeCache. All rights reserved.</span>
          <span className="inline-flex items-center gap-[5px]">
            Made with <Heart aria-label="love" role="img" size={14} fill="currentColor" className="text-[#c45051] dark:text-[#ff9091]" /> by {developer}.
          </span>
        </div>
      </div>
    </footer>
  );
}

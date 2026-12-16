import { Suspense, lazy, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Library, Bookmark, Moon, Search, Sun, SquareTerminal, GraduationCap, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { contentAPI } from '../services/api.js';
import { PageSkeleton, Skeleton, Deferred } from './Skeleton.jsx';
import SearchBox from './SearchBox.jsx';
import Logo from './Logo.jsx';

const Footer = lazy(() => import('./Footer.jsx'));
const NAV = [
  ['/', 'Library', Library],
  ['/learn', 'Learn', GraduationCap],
  ['/playground', 'Playground', SquareTerminal],
  ['/saved', 'Saved', Bookmark],
];

function FooterSkeleton() {
  return (
    <div role="status" aria-label="Loading footer" className="border-t border-line bg-surface">
      <div className="wrap grid grid-cols-2 gap-6 py-9 lg:grid-cols-[1.3fr_1fr_1fr_1.55fr]">
        <Skeleton className="col-span-full h-28 md:col-span-1" />
        <Skeleton className="h-40" />
        <Skeleton className="h-36" />
        <Skeleton className="col-span-full h-60 md:col-span-1" />
        <Skeleton className="col-span-full h-5" />
      </div>
    </div>
  );
}

export default function Layout() {
  const { user, ready, isAdmin } = useAuth();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [find, setFind] = useState(false);
  const { pathname, hash, search } = useLocation();
  const pageSearch = pathname === '/' || pathname === '/search';

  useEffect(() => {
    setFind(false);
    if (!hash) window.scrollTo(0, 0);
    if (hash === '#languages') document.getElementById('languages')?.scrollIntoView();
  }, [pathname, hash, search]);
  useEffect(() => {
    contentAPI.track(pathname);
  }, [pathname]);
  useEffect(() => {
    function shortcut(e) {
      if (pageSearch || e.ctrlKey || e.metaKey || e.altKey || e.target.isContentEditable) return;
      if (e.key === 'Escape') setFind(false);
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
        e.preventDefault();
        setFind(true);
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [pageSearch]);
  const toggle = () => {
    setDark(!dark);
    document.documentElement.classList.toggle('dark', !dark);
    try {
      localStorage.setItem('cc_theme', dark ? 'light' : 'dark');
    } catch {
      /* session only */
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-brand focus:p-3 focus:text-on-brand"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-surface">
        <div className="wrap flex h-16 items-center md:h-[74px] md:max-lg:px-4">
          <Link to="/" aria-label="CodeCache home">
            <Logo />
          </Link>
          <nav
            aria-label="Primary"
            className="safe-b fixed inset-x-0 bottom-0 flex justify-around border-t border-line bg-surface md:static md:ml-5 md:h-full md:gap-3 md:border-0 lg:ml-16 lg:gap-8"
          >
            {NAV.map(([to, label, Icon]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  'flex min-h-[60px] flex-1 flex-col items-center justify-center gap-1 border-b-[3px] pt-1 text-xs font-semibold transition-colors md:flex-none md:flex-row md:gap-2 md:text-sm lg:text-[15px] ' +
                  (isActive || (to === '/' && pathname.startsWith('/language/'))
                    ? 'border-brand text-brand'
                    : 'border-transparent text-muted hover:text-ink')
                }
              >
                <Icon
                  className="h-5 w-5 shrink-0 md:hidden lg:block lg:h-[18px] lg:w-[18px]"
                  aria-hidden="true"
                />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center lg:gap-2">
            {!pageSearch && (
              <button
                onClick={() => setFind(!find)}
                className="btn-icon max-[360px]:w-8"
                aria-label={find ? 'Close search' : 'Search'}
                aria-expanded={find}
              >
                {find ? <X size={20} /> : <Search size={20} />}
              </button>
            )}
            <button
              onClick={toggle}
              className="btn-icon max-[360px]:w-8"
              aria-label={dark ? 'Use light theme' : 'Use dark theme'}
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <span className="mx-1 hidden h-6 w-px bg-line lg:block" />
            {!ready ? (
              <Skeleton className="h-10 w-20" />
            ) : user ? (
              <>
                {isAdmin && (
                  <Link to="/admin" className="btn hidden lg:flex">
                    Admin
                  </Link>
                )}
                <Link
                  to="/profile"
                  aria-label="Your profile"
                  className="grid h-10 w-10 place-items-center rounded-full bg-brand/10 font-bold uppercase text-brand"
                >
                  {(user.username || user.email)[0]}
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="btn px-2 hover:text-brand lg:px-4">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary hidden min-h-10 sm:flex md:max-lg:hidden">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
        {find && !pageSearch && (
          <div className="mx-auto max-w-2xl px-4 pb-4">
            <SearchBox autoFocus />
          </div>
        )}
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      <div className="bg-surface pb-[calc(61px+env(safe-area-inset-bottom))] md:pb-0">
        <Deferred fallback={<FooterSkeleton />}>
          <Footer />
        </Deferred>
      </div>
    </div>
  );
}

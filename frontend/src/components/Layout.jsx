import { Suspense, useEffect, useState } from 'react';
import { PageSkeleton } from './Skeleton.jsx';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, Bookmark, Moon, Search, Sun, Terminal, Trophy, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { contentAPI } from '../services/api.js';
import SearchBox from './SearchBox.jsx';
import Footer from './Footer.jsx';
import Logo from './Logo.jsx';

const NAV = [['/', 'Library', BookOpen], ['/playground', 'Playground', Terminal], ['/learn', 'Learn', Trophy], ['/saved', 'Saved', Bookmark]];
const top = ({ isActive }) => `flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${isActive ? 'bg-brand/10 text-brand' : 'text-muted hover:text-ink'}`;
const tab = ({ isActive }) => `flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${isActive ? 'text-brand' : 'text-muted'}`;

export default function Layout() {
  const { user, isAdmin } = useAuth();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [find, setFind] = useState(false);
  const loc = useLocation();

  useEffect(() => { setFind(false); if (!loc.hash) window.scrollTo(0, 0); contentAPI.track(loc.pathname); }, [loc.pathname]);
  useEffect(() => { if (loc.hash) setTimeout(() => document.getElementById(loc.hash.slice(1))?.scrollIntoView(), 350); }, [loc.hash, loc.pathname]);
  const toggle = () => {
    const next = !dark; setDark(next); document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('cc_theme', next ? 'dark' : 'light'); } catch { /* ignore */ }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-on-brand">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <Link to="/" aria-label="CodeCache home" className="mr-2 rounded-lg"><Logo /></Link>
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">{NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={top}>{label}</NavLink>)}</nav>
          <div className="ml-auto hidden w-72 lg:block xl:w-80"><SearchBox /></div>
          <button onClick={() => setFind(f => !f)} className="btn-icon ml-auto lg:hidden" aria-label={find ? 'Close search' : 'Search'} aria-expanded={find}>{find ? <X size={20} /> : <Search size={20} />}</button>
          <button onClick={toggle} className="btn-icon" aria-label={dark ? 'Use light theme' : 'Use dark theme'}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>
          {isAdmin && <Link to="/admin" className="btn-ghost hidden md:inline-flex">Admin</Link>}
          {user ? <Link to="/profile" className="btn-icon" aria-label="Your profile"><User size={20} /></Link>
            : <><Link to="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link><Link to="/register" className="btn-primary px-3 sm:px-4">Sign up</Link></>}
        </div>
        {find && <div className="border-t border-line px-4 py-3 lg:hidden"><SearchBox autoFocus /></div>}
      </header>

      <main id="main" tabIndex={-1} className="flex-1 pb-20 outline-none md:pb-0"><Suspense fallback={<PageSkeleton />}><Outlet /></Suspense></main>
      <div className="bg-surface pb-[72px] md:pb-0"><Footer /></div>

      <nav aria-label="Primary mobile" className="safe-b fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface/95 backdrop-blur md:hidden">
        {NAV.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'} className={tab}><Icon size={22} aria-hidden="true" />{label}</NavLink>)}
      </nav>
    </div>
  );
}

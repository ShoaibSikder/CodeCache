import { Code2 } from 'lucide-react';
import { SITE } from '../lib/site.js';

export function LogoMark({ size = 36 }) {
  return <span className="grid shrink-0 place-items-center rounded-[10px] bg-brand text-on-brand" style={{ width: size, height: size }} aria-hidden="true"><Code2 size={size * 0.56} strokeWidth={2.4} /></span>;
}
export default function Logo({ sub = SITE.short, light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-xl font-bold ${light ? 'text-white' : ''}`}>Code<span className="text-brand">Cache</span></span>
        {sub && <span className={`mt-1 hidden text-[11px] font-semibold sm:block ${light ? 'text-slate-300' : 'text-muted'}`}>{sub}</span>}
      </span>
    </span>
  );
}

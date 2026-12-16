export function LogoMark({ size = 36 }) {
  return <img src="/favicon.svg" alt="" width={size} height={size} className="shrink-0" />;
}

export default function Logo({ sub }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[21px] font-extrabold tracking-[-.04em] sm:text-2xl">CodeCache</span>
        {sub && <span className="mt-1 text-xs text-muted">{sub}</span>}
      </span>
    </span>
  );
}

import {
  SiC,
  SiCplusplus,
  SiCss,
  SiDjango,
  SiGo,
  SiHtml5,
  SiLinux,
  SiMongodb,
  SiMysql,
  SiOpenjdk,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRust,
  SiTypescript,
  SiUbuntu,
} from 'react-icons/si';
import { Braces } from 'lucide-react';

const marks = {
  c: [SiC, '#556ca8'],
  cpp: [SiCplusplus, '#176aba'],
  'c-plus-plus': [SiCplusplus, '#176aba'],
  java: [SiOpenjdk, '#dd6124'],
  react: [SiReact, '#09acd5'],
  django: [SiDjango, '#159468'],
  go: [SiGo, '#03a7c6'],
  typescript: [SiTypescript, '#3178c6'],
  html: [SiHtml5, '#e44d26'],
  css: [SiCss, '#6340a4'],
  php: [SiPhp, '#7d83bb'],
  rust: [SiRust],
  postgresql: [SiPostgresql, '#336791'],
  mysql: [SiMysql, '#2082af'],
  mongodb: [SiMongodb, '#42ac49'],
  linux: [SiLinux],
  ubuntu: [SiUbuntu, '#dd4814'],
};

export default function LanguageMark({ slug, size = 36 }) {
  const [Icon, color] = marks[slug] || [Braces];
  if (slug === 'javascript')
    return (
      <span
        aria-hidden="true"
        className="flex shrink-0 items-end justify-end rounded-[10%] bg-[#ffdc31] pr-[.12em] font-extrabold leading-[1.15] text-black"
        style={{ width: size, height: size, fontSize: size * 0.56 }}
      >
        JS
      </span>
    );
  if (slug === 'python')
    return (
      <span aria-hidden="true" className="relative block shrink-0" style={{ width: size, height: size }}>
        <SiPython
          size={size}
          color="#3476ac"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 4%, 56% 50%, 40% 50%, 23% 68%, 0 68%)' }}
        />
        <SiPython
          size={size}
          color="#ffcc3c"
          className="absolute inset-0"
          style={{ clipPath: 'polygon(0 100%, 100% 100%, 100% 32%, 77% 32%, 60% 50%, 44% 50%)' }}
        />
      </span>
    );
  return <Icon size={size} color={color} aria-hidden="true" className="shrink-0" />;
}

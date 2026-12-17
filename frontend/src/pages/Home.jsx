import { lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import SearchBox from '../components/SearchBox.jsx';
import CodeCard from '../components/CodeCard.jsx';
import { Deferred, Skeleton } from '../components/Skeleton.jsx';
import { setPageTitle } from '../lib/site.js';
import { useAuth } from '../context/AuthContext.jsx';
import './home.css';

const Catalog = lazy(() => import('../components/Catalog.jsx'));
const demos = {
  python: {
    label: 'Python',
    code: '# Double each number\ndef double(numbers):\n    return [n * 2 for n in numbers]\n\nvalues = [1, 2, 3, 4, 5]\nprint(double(values))',
  },
  javascript: {
    label: 'JavaScript',
    code: '// Double each number\nfunction double(numbers) {\n  return numbers.map(n => n * 2);\n}\nconst values = [1, 2, 3, 4, 5];\nconsole.log(double(values));',
  },
  cpp: {
    label: 'C++',
    code: '#include <iostream>\nint main() {\n  for (int n : {1, 2, 3, 4, 5}) {\n    std::cout << n * 2 << " ";\n  }\n}',
  },
};

function Contours() {
  return (
    <svg
      className="contours"
      aria-hidden="true"
      viewBox="0 0 1000 500"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
    >
      {Array.from({ length: 38 }, (_, i) => (
        <path
          key={i}
          d={
            'M0 ' +
            (570 - i * 3) +
            ' C360 ' +
            (580 - i * 12) +
            ' 415 ' +
            (20 + i * 15) +
            ' 720 ' +
            (216 + i * 5) +
            ' S940 ' +
            (130 + i * 7) +
            ' 1100 ' +
            (-75 + i * 8)
          }
        />
      ))}
    </svg>
  );
}

export default function Home() {
  const [demo, setDemo] = useState('python');
  const { user } = useAuth();
  useEffect(() => {
    setPageTitle('Library');
    if (location.hash === '#languages') document.getElementById('languages')?.scrollIntoView();
  }, []);
  return (
    <>
      <section className="intro">
        <Contours />
        <div className="wrap relative grid items-center gap-7 py-10 sm:py-14 lg:grid-cols-[1fr_1.04fr] lg:gap-16 lg:py-[68px]">
          <div className="min-w-0">
            <h1>
              Learn programming.
              <br />
              Recall it <em>faster.</em>
            </h1>
            <p className="mb-6 mt-4 max-w-[41ch] text-[17px] leading-relaxed text-muted sm:text-lg">
              Explore clear programming tutorials and code examples, then practice one concept at a time.
            </p>
            <div className="max-w-[490px]">
              <SearchBox />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 text-sm font-semibold sm:gap-x-8">
              <Link className="intro-link text-brand" to="/learn">
                <GraduationCap size={20} />
                {user ? 'My learning path' : 'Start learning'}
                <ArrowRight size={16} />
              </Link>
              <a className="intro-link" href="#languages">
                <BookOpen size={18} />
                Browse library
              </a>
            </div>
          </div>
          <div className="demo min-w-0">
            <CodeCard
              key={demo}
              language={demo}
              code={demos[demo].code}
              title={demos[demo].label}
              choices={demos}
              onSelect={setDemo}
            />
          </div>
        </div>
      </section>
      <section className="wrap py-10 sm:pb-20 sm:pt-12" id="languages" aria-label="Library">
        <Deferred fallback={<Skeleton className="h-56" />}>
          <Catalog />
        </Deferred>
      </section>
    </>
  );
}

import { AlertTriangle, Info, Lightbulb } from 'lucide-react';
import CodeCard from './CodeCard.jsx';

// Callouts pair color with an icon + label, so meaning never relies on color alone.
const CALL = {
  note: { Icon: Info, label: 'Note', cls: 'border-brand/50 bg-brand/5' },
  tip: { Icon: Lightbulb, label: 'Tip', cls: 'border-ok/50 bg-ok/5' },
  warning: { Icon: AlertTriangle, label: 'Watch out', cls: 'border-danger/50 bg-danger/5' },
};

export default function ContentRenderer({ item, language, savedIds = [], onSavedChange }) {
  const d = item.data || {};
  switch (item.type) {
    case 'heading':
      return <h4 className="pt-2 text-lg font-semibold">{d.text}</h4>;
    case 'list': {
      const List = d.ordered ? 'ol' : 'ul';
      return (
        <List className={d.ordered ? 'list-decimal pl-6' : 'list-disc pl-6'}>
          {d.items?.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </List>
      );
    }
    case 'paragraph':
      return <p className="prose-cc">{d.text}</p>;
    case 'code':
      return (
        <CodeCard
          id={item.id}
          title={d.title || 'Example'}
          code={d.code}
          language={d.language || language}
          saved={savedIds.includes(item.id)}
          onSavedChange={onSavedChange}
        />
      );
    case 'output':
      return (
        <pre className="card overflow-x-auto p-3 font-mono text-sm">
          <span className="mr-2 text-muted">Output</span>
          {d.text}
        </pre>
      );
    case 'table':
      return (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg">
              <tr>
                {d.headers?.map((h) => (
                  <th key={h} scope="col" className="px-4 py-2 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {d.rows?.map((r, i) => (
                <tr key={i} className="border-t border-line">
                  {r.map((c, j) => (
                    <td key={j} className={`px-4 py-2 ${j === 0 ? 'font-mono' : ''}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'note':
    case 'tip':
    case 'warning': {
      const { Icon, label, cls } = CALL[item.type];
      return (
        <aside className={`prose-cc flex gap-3 rounded-card border p-4 ${cls}`}>
          <Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            <strong>{label}: </strong>
            {d.text}
          </p>
        </aside>
      );
    }
    case 'image': {
      const width = Number(d.width);
      const height = Number(d.height);
      return (
        <img
          src={d.url}
          alt={d.alt || d.title || ''}
          width={Number.isFinite(width) && width > 0 ? width : undefined}
          height={Number.isFinite(height) && height > 0 ? height : undefined}
          loading="lazy"
          decoding="async"
          className="max-w-full rounded-card border border-line"
        />
      );
    }
    case 'divider':
      return <hr className="border-line" />;
    default:
      return null;
  }
}

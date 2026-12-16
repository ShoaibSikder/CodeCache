// Tiny dependency-free highlighter. Colors keep >4.5:1 contrast on the code surface.
const RE =
  /(#(?!include).*|\/\/.*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`]*`)|\b(\d+\.?\d*)\b|\b(def|class|return|if|elif|else|for|while|in|import|from|as|const|let|var|function|new|int|void|include|using|namespace|print|async|await|auto|True|False|None|true|false|null|and|or|not)\b|\b([A-Za-z_]\w*)(?=\()/g;
const COLORS = ['#a3a1be', '#99e8bd', '#ffbf86', '#dfabff', '#88daff'];

export function highlight(code) {
  const out = [];
  let last = 0;
  let n = 0;
  for (const m of code.matchAll(RE)) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const g = m.slice(1).findIndex(Boolean);
    out.push(
      <span key={n++} style={{ color: COLORS[g] }}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

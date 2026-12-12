// Tiny, safe text formatter for lesson prose: escapes HTML, then supports **term**, `code`,
// [label](url) links and blank-line paragraphs. Lesson text never contains raw HTML.
export const escHtml = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function inline(s) {
  let out = escHtml(s);
  out = out.replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`);
  out = out.replace(/\*\*([^*]+)\*\*/g, (_, t) => `<span class="term">${t}</span>`);
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`);
  return out;
}
export function paras(s) {
  if (!s) return '';
  return String(s).trim().split(/\n\s*\n/).map(p => {
    const lines = p.split('\n');
    if (lines.every(l => /^\s*[-*] /.test(l))) return `<ul>${lines.map(l => `<li>${inline(l.replace(/^\s*[-*] /, ''))}</li>`).join('')}</ul>`;
    if (lines.every(l => /^\s*\d+\. /.test(l))) return `<ol>${lines.map(l => `<li>${inline(l.replace(/^\s*\d+\. /, ''))}</li>`).join('')}</ol>`;
    return `<p>${inline(p.replace(/\n/g, ' '))}</p>`;
  }).join('');
}
// Minimal syntax colouring for code blocks (keywords, strings, comments, numbers).
const KW = {
  python: /\b(def|class|return|import|from|as|if|elif|else|for|while|in|not|and|or|is|None|True|False|try|except|finally|raise|with|yield|async|await|lambda|pass|break|continue|global|nonlocal|assert|del|match|case|self)\b/g,
  js: /\b(const|let|var|function|return|import|from|export|if|else|for|while|of|in|new|class|async|await|try|catch|throw|null|undefined|true|false|this)\b/g,
  sql: /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|ON|JOIN|LEFT|INNER|GROUP|BY|ORDER|LIMIT|PRIMARY|KEY|REFERENCES|FOREIGN|BEGIN|COMMIT|ROLLBACK|AND|OR|NOT|NULL|AS|COUNT|DISTINCT|HAVING|UNIQUE|DESC|ASC|EXPLAIN|ANALYZE)\b/g,
  bash: /\b(cd|ls|echo|export|docker|git|pip|python|uv|curl|grep|cat|mkdir|chmod|sudo|compose|run|build|up|down|logs|exec)\b/g,
};
export function highlight(code, lang = 'python') {
  const src = code;
  const parts = [];
  // Tokenise comments and strings first so keywords inside them are not coloured.
  const re = lang === 'sql' ? /(--[^\n]*)|('(?:[^'\\]|\\.)*')/g : lang === 'bash' || lang === 'yaml' || lang === 'dockerfile' || lang === 'text' ? /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g : lang === 'js' || lang === 'json' ? /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)/g : /(#[^\n]*)|("""[\s\S]*?"""|f?"(?:[^"\\\n]|\\.)*"|f?'(?:[^'\\\n]|\\.)*')/g;
  let last = 0, m;
  while ((m = re.exec(src))) { parts.push(['x', src.slice(last, m.index)]); parts.push([m[1] ? 'c' : 's', m[0]]); last = m.index + m[0].length; }
  parts.push(['x', src.slice(last)]);
  const kw = KW[lang] || (lang === 'json' || lang === 'text' ? null : KW.python);
  return parts.map(([k, s]) => {
    if (k === 'c') return `<span class="tok-c">${escHtml(s)}</span>`;
    if (k === 's') return `<span class="tok-s">${escHtml(s)}</span>`;
    // Escape first (the text holds no strings or comments here), then colour; the lookbehind skips digits inside entities such as &#39;.
    let o = escHtml(s);
    o = kw ? o.replace(kw, '\u0001$1\u0002') : o;
    o = o.replace(/(?<!&#)\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b/g, '<span class="tok-n">$1</span>');
    o = o.replace(/\u0001/g, '<span class="tok-k">').replace(/\u0002/g, '</span>');
    return o;
  }).join('');
}

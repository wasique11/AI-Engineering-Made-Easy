// Search dialog (spec 5.8). Titles, categories and phases are searchable at once; full lesson text
// (summaries, step titles, key terms) is indexed in the background as category files load.
import { icon } from './icons.js';
import { escHtml } from './format.js';
import { TOPICS, PHASES } from '../curriculum/index.js';
import { loadAll } from '../content/index.js';
import { navigate } from '../app/router.js';

const docs = TOPICS.map(t => ({ t, title: t.title, cat: t.category.title, phase: t.phase.title, body: '', terms: '' }));
const byId = new Map(docs.map(d => [d.t.id, d]));
let indexed = false, indexing = null;
export function indexInBackground() {
  if (indexing) return indexing;
  indexing = loadAll((_, list) => {
    for (const l of list) {
      const d = byId.get(l.id); if (!d) continue;
      d.body = [l.summary, ...(l.keywords || []), ...l.steps.map(s => s.title)].join(' ');
      d.terms = (l.keywords || []).join(' ');
      d.summary = l.summary;
      d.bodyText = [l.what, l.why, ...l.steps.map(s => s.body)].join(' ').replace(/[*`]/g, '');
    }
  }).then(() => { indexed = true; });
  return indexing;
}
const norm = s => s.toLowerCase().replace(/[`*]/g, '');
function score(d, words) {
  let s = 0; const title = norm(d.title), meta = norm(`${d.cat} ${d.phase}`), body = norm(d.body), terms = norm(d.terms), text = norm(d.bodyText || '');
  for (const w of words) {
    let ws = 0;
    if (title === w) ws += 120; if (title.startsWith(w)) ws += 40; if (new RegExp(`\\b${escRe(w)}`).test(title)) ws += 30; else if (title.includes(w)) ws += 18;
    if (terms.includes(w)) ws += 14; if (body.includes(w)) ws += 8; if (meta.includes(w)) ws += 6; if (text.includes(w)) ws += 3;
    if (!ws) return 0; s += ws;
  }
  return s;
}
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function mark(text, words) { let out = escHtml(text); for (const w of words) { if (w.length < 2) continue; out = out.replace(new RegExp(`(${escRe(escHtml(w))})`, 'ig'), '<mark>$1</mark>'); } return out; }
function snippet(d, words) {
  const src = d.bodyText || d.summary || ''; if (!src) return `${d.phase} / ${d.cat}`;
  const lower = src.toLowerCase(); const w = words.find(x => lower.includes(x));
  if (!w || norm(d.title).includes(w)) return d.summary || `${d.phase} / ${d.cat}`;
  const i = lower.indexOf(w); const start = Math.max(0, i - 50);
  return (start ? '…' : '') + src.slice(start, i + 90).trim() + '…';
}
export function search(q) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return docs.map(d => ({ d, s: score(d, words) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s || a.d.t.index - b.d.t.index).slice(0, 40).map(x => x.d);
}

let open = false, sel = 0, results = [];
export function openSearch() {
  if (open) return; open = true;
  indexInBackground();
  const back = document.createElement('div'); back.className = 'search-backdrop';
  const dlg = document.createElement('div'); dlg.className = 'search-dialog'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'Search lessons and concepts');
  dlg.innerHTML = `<div class="search-dialog__bar">${icon('search')}<input id="searchInput" type="search" placeholder="Search lessons & concepts, e.g. attention, BM25, LoRA" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="searchResults" aria-autocomplete="list"/><kbd>Esc</kbd></div>
    <div class="search-results scroll" id="searchResults" role="listbox"></div>
    <div class="search-dialog__foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span><span style="margin-inline-start:auto" id="searchStatus"></span></div>`;
  document.body.append(back, dlg);
  const prevFocus = document.activeElement;
  requestAnimationFrame(() => { back.classList.add('is-open'); dlg.classList.add('is-open'); });
  const input = dlg.querySelector('input'), list = dlg.querySelector('#searchResults'), status = dlg.querySelector('#searchStatus');
  input.focus();
  const render = () => {
    const q = input.value.trim(); const words = norm(q).split(/\s+/).filter(Boolean);
    status.textContent = indexed ? `${TOPICS.length} lessons indexed` : 'Indexing lesson text…';
    if (!q) {
      list.innerHTML = `<div class="search-group">Phases</div>` + PHASES.map((p, i) => `<a class="result" role="option" href="/phase/${p.id}" data-link data-i="${i}"><span class="result__icon">${icon('folder')}</span><span><div class="result__title">${String(p.n).padStart(2, '0')}. ${escHtml(p.title)}</div><div class="result__meta">${escHtml(p.goal)}</div></span><span class="result__side">${p.categories.reduce((a, c) => a + c.topics.length, 0)} lessons</span></a>`).join('');
      results = [...list.querySelectorAll('.result')]; sel = 0; highlightSel(); return;
    }
    const found = search(q);
    list.innerHTML = found.length ? `<div class="search-group">${found.length} lesson${found.length === 1 ? '' : 's'}</div>` + found.map((d, i) => `<a class="result" role="option" id="sr-${i}" href="/lesson/${d.t.id}" data-link data-i="${i}"><span class="result__icon">${icon('file')}</span><span><div class="result__title">${mark(d.title, words)}</div><div class="result__meta">${mark(snippet(d, words), words)}</div></span><span class="result__side">P${d.t.phase.n} · ${escHtml(d.cat)}</span></a>`).join('')
      : `<div class="search-empty">No lessons match “${escHtml(q)}”.${indexed ? '' : ' Lesson text is still being indexed, so try again in a moment.'}</div>`;
    results = [...list.querySelectorAll('.result')]; sel = 0; highlightSel();
  };
  const highlightSel = () => { results.forEach((r, i) => { r.classList.toggle('is-selected', i === sel); r.setAttribute('aria-selected', i === sel); }); const cur = results[sel]; if (cur) { input.setAttribute('aria-activedescendant', cur.id || ''); cur.scrollIntoView({ block: 'nearest' }); } };
  const close = () => { if (!open) return; open = false; back.classList.remove('is-open'); dlg.classList.remove('is-open'); setTimeout(() => { back.remove(); dlg.remove(); }, 230); document.removeEventListener('keydown', onKey, true); prevFocus?.focus?.(); };
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); highlightSel(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); highlightSel(); }
    else if (e.key === 'Enter' && results[sel]) { e.preventDefault(); const href = results[sel].getAttribute('href'); close(); navigate(href); document.dispatchEvent(new CustomEvent('aieme:found', { detail: href })); }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
  };
  document.addEventListener('keydown', onKey, true);
  input.addEventListener('input', render);
  list.addEventListener('click', e => { const a = e.target.closest('.result'); if (a) { close(); document.dispatchEvent(new CustomEvent('aieme:found', { detail: a.getAttribute('href') })); } });
  list.addEventListener('mousemove', e => { const a = e.target.closest('.result'); if (a) { sel = Number(a.dataset.i); highlightSel(); } });
  back.addEventListener('click', close);
  render();
  if (!indexed) indexing.then(() => { if (open) render(); });
}

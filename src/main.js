// Entry point: styles, shell, routes and global keyboard shortcuts.
import '@fontsource-variable/jetbrains-mono/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/lesson.css';
import './styles/stage.css';
import { renderShell, renderTree, bindShell, setActiveNav, scrollTreeTo, updateProgressCard, closeDrawer } from './ui/shell.js';
import { initLayout } from './app/layout.js';
import { route, startRouter, navigate } from './app/router.js';
import { TOPIC_BY_ID } from './curriculum/index.js';
import { loadLesson } from './content/index.js';
import { renderLesson, destroyLesson } from './ui/lessonView.js';
import * as pages from './ui/pages.js';
import { openSearch, indexInBackground } from './ui/search.js';
import * as store from './app/store.js';
import { toast } from './ui/toast.js';

const root = document.getElementById('app');
renderShell(root);
initLayout(document.getElementById('window'));
let currentId = null;
const refresh = () => { renderTree(currentId); };
function exportProgress() {
  const blob = new Blob([store.exportData()], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `ai-engineering-made-easy-progress-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Progress exported to a JSON file.');
}
function importProgress(text) {
  try { const n = store.importData(text); toast(`Imported progress for ${n} lesson${n === 1 ? '' : 's'}.`); refresh(); document.dispatchEvent(new CustomEvent('aieme:route-refresh')); }
  catch (e) { toast(e.message, 3600); }
}
function resetProgress() {
  const b = document.getElementById('pReset');
  if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.innerHTML = 'Click again to erase all progress'; b.style.borderColor = 'var(--c-c0392b)'; setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.textContent = 'Reset all progress'; b.style.borderColor = ''; } }, 4000); return; }
  store.resetAll(); toast('All progress was erased.'); refresh(); pages.renderProgress({ onExport: exportProgress, onImport: importProgress, onReset: resetProgress });
}
bindShell({ onSearch: openSearch, onExport: exportProgress, onImport: importProgress });
store.subscribe(() => updateProgressCard());
document.addEventListener('aieme:changed', refresh);

const leave = () => { destroyLesson(); pages.destroyPage(); };
const setTitle = t => { document.title = t ? `${t} · AI Engineering Made Easy` : 'AI Engineering Made Easy'; };
const focusMain = () => { const m = document.getElementById('main'); m.scrollTop = 0; if (document.activeElement === document.body || !document.activeElement) m.focus({ preventScroll: true }); };
function page(key, fn, title) { return (...a) => { leave(); currentId = null; refresh(); setActiveNav(key); setTitle(title); fn(...a); focusMain(); }; }
route('/', page('learn', pages.renderHome, ''));
route('/map', page('map', pages.renderMap, 'Course map'));
route('/bookmarks', page('bookmarks', pages.renderBookmarks, 'Bookmarks'));
route('/progress', page('progress', () => pages.renderProgress({ onExport: exportProgress, onImport: importProgress, onReset: resetProgress }), 'Progress'));
route('/about', page('', pages.renderAbout, 'About'));
route('/phase/:id', (p) => { leave(); currentId = null; refresh(); setActiveNav('map'); const ph = p.id; pages.renderPhase(ph); setTitle(document.querySelector('.lesson-title')?.textContent); focusMain(); });
let loadSeq = 0;
route('/lesson/:id', async (p, q) => {
  const topic = TOPIC_BY_ID.get(p.id);
  if (!topic) { leave(); setActiveNav(''); setTitle('Not found'); pages.renderNotFound(); return; }
  const seq = ++loadSeq;
  leave(); currentId = topic.id; renderTree(currentId); setActiveNav('learn'); setTitle(topic.title); closeDrawer();
  const lesson = await loadLesson(topic);
  if (seq !== loadSeq) return;
  if (!lesson) { pages.renderNotFound(); return; }
  renderLesson(topic, lesson, { step: q.step ? Number(q.step) - 1 : 0, tab: q.tab, onChange: () => renderTree(currentId) });
  requestAnimationFrame(() => scrollTreeTo(topic.id, found === `/lesson/${topic.id}`)); found = null;
  focusMain();
});
let found = null;
document.addEventListener('aieme:found', e => { found = e.detail; navigate(e.detail); });
document.addEventListener('aieme:route-refresh', () => { if (!currentId) navigate(location.pathname, { replace: true }); });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  else if (e.key === '/' && !e.target.closest('input, textarea')) { e.preventDefault(); openSearch(); }
  else if (e.key === 'Escape') closeDrawer();
});
startRouter(() => { leave(); setActiveNav(''); setTitle('Not found'); pages.renderNotFound(); });
(window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => indexInBackground());

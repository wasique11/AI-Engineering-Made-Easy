// Application shell: top bar, sidebar course tree, drawer, theme and motion toggles.
import { icon } from './icons.js';
import { PHASES, PHASE_COLORS, TOTAL } from '../curriculum/index.js';
import * as store from '../app/store.js';
import { escHtml } from './format.js';
import { currentLayout } from '../app/layout.js';
const AUTHOR = { name: 'wasique11', url: 'https://github.com/wasique11' };
const authorLink = () => `<a class="credit" href="${AUTHOR.url}" target="_blank" rel="noopener noreferrer" aria-label="${AUTHOR.name} on GitHub (opens in a new tab)" title="${AUTHOR.name} on GitHub"><span class="credit__tile">${icon('code')}</span><span class="credit__text"><small>built by</small><b>${AUTHOR.name}</b></span></a>`;

export const LOGO = `<svg class="brand__logo" viewBox="0 0 32 32" aria-hidden="true"><g stroke="#1d1b18" stroke-width="1.8" stroke-linejoin="round"><path d="M16 4.5 27.5 10.5 16 16.5 4.5 10.5Z" fill="#fee7b8"/><path d="M4.5 10.5v10L16 26.5v-10Z" fill="#f6cd82"/><path d="M27.5 10.5v10L16 26.5v-10Z" fill="#cde0f5"/></g><circle cx="16" cy="10.5" r="2.3" fill="#1d1b18"/><path d="M16 12.8v3.7" stroke="#1d1b18" stroke-width="1.8" stroke-linecap="round"/></svg>`;

const NAV = [
  { href: '/', key: 'learn', label: 'Learn', ic: 'learn' },
  { href: '/map', key: 'map', label: 'Course map', ic: 'map' },
  { href: '/bookmarks', key: 'bookmarks', label: 'Bookmarks', ic: 'bookmark' },
  { href: '/progress', key: 'progress', label: 'Progress', ic: 'chart' },
];
const navHtml = cls => NAV.map(n => `<a href="${n.href}" data-link data-nav="${n.key}" class="nav__item ${cls}">${icon(n.ic)}<span>${n.label}</span></a>`).join('');
const folder = (i) => { const [f, s] = PHASE_COLORS[i % PHASE_COLORS.length]; return `<svg class="mod__icon" viewBox="0 0 20 16" aria-hidden="true"><path d="M1.5 3.2c0-.9.7-1.6 1.6-1.6h4.2l1.6 1.8h8c.9 0 1.6.7 1.6 1.6v8.4c0 .9-.7 1.6-1.6 1.6H3.1c-.9 0-1.6-.7-1.6-1.6z" fill="${f}" stroke="${s}"/><path class="lip" d="M1.5 6h17" stroke="${s}"/></svg>`; };

export function renderShell(root) {
  root.innerHTML = `
  <a href="#main" class="skip-link">Skip to content</a>
  <div class="window" id="window">
    <header class="topbar">
      <button class="menu-btn" id="menuBtn" aria-label="Open course menu" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button>
      <a href="/" data-link class="brand" aria-label="AI Engineering Made Easy, home">${LOGO}<span class="brand__name">AI Engineering Made <mark>Easy</mark></span></a>
      <nav class="nav" aria-label="Main">${navHtml('')}</nav>
      <button class="search-btn" id="searchBtn" aria-label="Search lessons and concepts" aria-keyshortcuts="Control+K">${icon('search')}<span>Search lessons &amp; concepts…</span><kbd>Ctrl K</kbd></button>
      <button class="icon-btn motion-btn" id="motionBtn" aria-pressed="false" title="Reduce motion">${icon('motion')}</button>
      <button class="icon-btn" id="themeBtn" aria-label="Switch to dark theme">${icon('moon')}</button>
      ${authorLink()}
    </header>
    <div class="body" id="body">
      <aside class="sidebar" id="sidebar" aria-label="Course contents">
        <nav class="drawer-nav" aria-label="Main">${navHtml('')}</nav>
        <div class="tree-root">${folder(0).replace('mod__icon', 'root-icon')}<b>Course</b><span>${TOTAL} lessons</span></div>
        <div class="tree scroll" id="tree" role="tree"></div>
        <section class="progress-card" id="progressCard">
          <button class="progress-card__head" aria-expanded="false" aria-controls="progressBody"><span class="eyebrow">Progress</span><span class="tnum" id="progCount">0 / ${TOTAL}</span>${icon('chevron')}</button>
          <div class="progress-card__body" id="progressBody"><div class="progress-card__inner"><div class="progress-card__content">
            <div class="bar" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="${TOTAL}" id="progBar"><div class="bar__fill" id="progFill"></div></div>
            <div class="progress-card__row"><span id="progPct">0% complete</span><span id="progBm">0 bookmarks</span></div>
            <div class="progress-card__actions"><button class="btn-ghost" id="exportBtn">${icon('download')}Export</button><button class="btn-ghost" id="importBtn">${icon('upload')}Import</button></div>
          </div></div></div>
        </section>
        <div class="drawer-footer">${authorLink()}<a class="btn-ghost btn-sm" href="/about" data-link>About</a><button class="btn-ghost btn-sm" id="motionBtn2">${icon('motion')}Motion</button></div>
      </aside>
      <div class="drawer-backdrop" id="backdrop"></div>
      <main class="sheet" id="main" tabindex="-1"></main>
      <aside class="rail" id="rail" aria-label="Lesson guide"></aside>
    </div>
  </div>
  <input type="file" id="importFile" accept="application/json,.json" hidden />`;
}

export function renderTree(currentId) {
  const tree = document.getElementById('tree');
  const open = new Set(store.getPref('openPhases', ['p1']));
  const curPhase = currentId ? currentId.split('-')[0] : null;
  if (curPhase) open.add(curPhase);
  const bms = new Set(store.getState().bookmarks);
  tree.innerHTML = PHASES.map((p, i) => {
    const done = store.phaseDone(p), total = store.phaseTotal(p);
    const isOpen = open.has(p.id);
    return `<div class="mod ${isOpen ? 'is-open' : ''}" data-phase="${p.id}" role="treeitem" aria-expanded="${isOpen}">
      <button class="mod__head" aria-controls="mod-${p.id}">${icon('chevron', 'class="mod__chev"')}${folder(i)}<span class="mod__title">${String(p.n).padStart(2, '0')}. ${escHtml(p.title)}</span><span class="mod__count">${done}/${total}</span></button>
      <div class="mod__body" id="mod-${p.id}"><div class="mod__clip"><ul class="mod__list" role="group">
        ${p.categories.map(c => `<li class="cat__label">${c.n}. ${escHtml(c.title)}</li>` + c.topics.map(t => {
          const d = store.isDone(t.id); const cur = t.id === currentId;
          return `<li class="lesson-row"><a href="/lesson/${t.id}" data-link class="lesson-link ${cur ? 'is-current' : ''}" data-id="${t.id}" ${cur ? 'aria-current="page"' : ''} ${isOpen ? '' : 'tabindex="-1"'}>${d ? icon('checkCircle', 'class="is-done"') : icon('file')}<span>${escHtml(t.title.replace(/`/g, ''))}</span>${bms.has(t.id) ? icon('bookmarkFill', 'class="bm"') : ''}</a></li>`;
        }).join('')).join('')}
      </ul></div></div></div>`;
  }).join('');
  updateProgressCard();
}
export function scrollTreeTo(id, flash) {
  const a = document.querySelector(`.lesson-link[data-id="${id}"]`);
  if (!a) return;
  if (currentLayout() === 'stack' && !document.getElementById('sidebar').classList.contains('is-open')) return;
  const tree = document.getElementById('tree');
  const r = a.getBoundingClientRect(), tr = tree.getBoundingClientRect();
  if (r.top < tr.top + 40 || r.bottom > tr.bottom - 40) a.scrollIntoView({ block: 'center', behavior: 'smooth' });
  if (flash) { a.classList.remove('is-found'); void a.offsetWidth; a.classList.add('is-found'); }
}
export function updateProgressCard() {
  const d = store.doneCount();
  document.getElementById('progCount').textContent = `${d} / ${TOTAL}`;
  document.getElementById('progFill').style.width = `${(d / TOTAL) * 100}%`;
  document.getElementById('progBar').setAttribute('aria-valuenow', d);
  document.getElementById('progPct').textContent = `${Math.round((d / TOTAL) * 100)}% complete`;
  const b = store.getState().bookmarks.length;
  document.getElementById('progBm').textContent = `${b} bookmark${b === 1 ? '' : 's'}`;
}
export function bindShell({ onSearch, onExport, onImport }) {
  const tree = document.getElementById('tree');
  tree.addEventListener('click', e => {
    const head = e.target.closest('.mod__head');
    if (!head) { if (e.target.closest('.lesson-link')) closeDrawer(); return; }
    const mod = head.parentElement; const open = !mod.classList.contains('is-open');
    mod.classList.toggle('is-open', open); mod.setAttribute('aria-expanded', open);
    mod.querySelectorAll('.lesson-link').forEach(a => { if (open) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); });
    const set = new Set(store.getPref('openPhases', [])); if (open) set.add(mod.dataset.phase); else set.delete(mod.dataset.phase);
    store.setPref('openPhases', [...set]);
  });
  // Arrow keys move through visible tree rows.
  tree.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const items = [...tree.querySelectorAll('.mod__head, .mod.is-open .lesson-link')];
    const i = items.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); items[Math.max(0, Math.min(items.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
  });
  const card = document.getElementById('progressCard');
  card.querySelector('.progress-card__head').addEventListener('click', e => { const o = card.classList.toggle('is-open'); e.currentTarget.setAttribute('aria-expanded', o); });
  document.getElementById('exportBtn').addEventListener('click', onExport);
  document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
  document.getElementById('importFile').addEventListener('change', async e => { const f = e.target.files[0]; if (f) onImport(await f.text()); e.target.value = ''; });
  document.getElementById('searchBtn').addEventListener('click', onSearch);
  document.getElementById('menuBtn').addEventListener('click', () => toggleDrawer());
  document.getElementById('backdrop').addEventListener('click', () => closeDrawer());
  document.querySelectorAll('.drawer-nav a').forEach(a => a.addEventListener('click', () => closeDrawer()));
  // Theme
  const themeBtn = document.getElementById('themeBtn');
  const syncTheme = () => { const dark = document.documentElement.dataset.theme === 'dark'; themeBtn.innerHTML = icon(dark ? 'sun' : 'moon'); themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme'); themeBtn.title = themeBtn.getAttribute('aria-label'); };
  syncTheme();
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => { document.documentElement.dataset.theme = next; document.querySelector('meta[name=theme-color]').content = next === 'dark' ? '#111929' : '#f4ebe0'; try { localStorage.setItem('aieme:scheme', next); } catch {} syncTheme(); };
    if (document.startViewTransition) document.startViewTransition(apply); else apply();
  });
  // Motion preference (in addition to the OS setting)
  const motionBtns = [document.getElementById('motionBtn'), document.getElementById('motionBtn2')];
  const syncMotion = () => { const on = document.documentElement.dataset.motion === 'reduce'; motionBtns.forEach(b => { b.setAttribute('aria-pressed', on); b.title = on ? 'Motion reduced: click to allow full motion' : 'Reduce motion'; b.setAttribute('aria-label', b.title); b.classList.toggle('is-on', on); }); };
  try { if (localStorage.getItem('aieme:motion') === 'reduce') document.documentElement.dataset.motion = 'reduce'; } catch {}
  syncMotion();
  motionBtns.forEach(b => b.addEventListener('click', () => {
    const on = document.documentElement.dataset.motion !== 'reduce';
    if (on) document.documentElement.dataset.motion = 'reduce'; else delete document.documentElement.dataset.motion;
    try { localStorage.setItem('aieme:motion', on ? 'reduce' : 'full'); } catch {}
    syncMotion();
    document.dispatchEvent(new CustomEvent('aieme:motion'));
  }));
}
export function setActiveNav(key) {
  document.querySelectorAll('[data-nav]').forEach(a => { const on = a.dataset.nav === key; a.classList.toggle('is-active', on); a.classList.toggle('btn-pop', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
export function toggleDrawer(force) {
  const sb = document.getElementById('sidebar'); const open = force ?? !sb.classList.contains('is-open');
  sb.classList.toggle('is-open', open); document.getElementById('backdrop').classList.toggle('is-open', open);
  document.getElementById('menuBtn').setAttribute('aria-expanded', open);
  if (open) { const cur = sb.querySelector('.lesson-link.is-current') || sb.querySelector('.mod__head'); setTimeout(() => { cur?.focus(); cur?.scrollIntoView({ block: 'center' }); }, 60); }
}
export const closeDrawer = () => { if (currentLayout() !== 'desktop') toggleDrawer(false); };

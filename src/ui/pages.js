// Non-lesson pages: home, course map, phase overview, bookmarks, progress, about and not found.
import { icon } from './icons.js';
import { escHtml } from './format.js';
import { PHASES, PHASE_COLORS, TOPICS, TOPIC_BY_ID, TOTAL, phaseTopics } from '../curriculum/index.js';
import * as store from '../app/store.js';
import { Stage } from '../engine/stage.js';
import { srv, db, usr, bot, blk, doc, shield, ln, cld } from '../engine/kit.js';
import { REVIEWED } from '../content/refs.js';

let heroStage = null;
export function destroyPage() { if (heroStage) { heroStage.destroy(); heroStage = null; } }
const $ = id => document.getElementById(id);
const wide = on => $('body').classList.toggle('is-wide', on);
const phaseColor = i => PHASE_COLORS[i % PHASE_COLORS.length][0];
const bar = (d, t) => `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${d}"><div class="bar__fill" style="width:${t ? (d / t) * 100 : 0}%"></div></div>`;
const topicItem = t => `<li><a class="topic-item" href="/lesson/${t.id}" data-link>${store.isDone(t.id) ? icon('checkCircle', 'class="is-done"') : icon('file')}<span>${escHtml(t.title)}</span>${store.isBookmarked(t.id) ? `<small>${icon('bookmarkFill')}</small>` : ''}</a></li>`;
const head = (crumb, title, sub) => `<header class="lesson-head"><nav class="crumb">${crumb}</nav><div class="lesson-head__row"><h1 class="lesson-title">${title}</h1></div>${sub ? `<p class="lesson-sub">${sub}</p>` : ''}</header>`;

function continueCard() {
  const c = store.continueTarget(); const t = c && TOPIC_BY_ID.get(c.id);
  if (!t) return `<section class="rail-card card"><span class="eyebrow">All done</span><h3>Every lesson is complete.</h3><p>Revisit any topic from the sidebar or the course map.</p></section>`;
  const started = !!store.getState().last;
  return `<section class="rail-card card"><span class="eyebrow">${started ? 'Continue learning' : 'Start here'}</span><h3>${escHtml(t.title)}</h3><p>Phase ${t.phase.n}: ${escHtml(t.phase.title)}. ${escHtml(t.category.title)}.</p><a class="btn-pop btn-next" href="/lesson/${t.id}${c.step ? `?step=${c.step + 1}` : ''}" data-link><span>${started ? 'Continue' : 'Start the first lesson'}</span>${icon('arrowRight')}</a></section>`;
}
function howCard() {
  return `<section class="rail-card card"><span class="eyebrow">How lessons work</span>
  <ul class="rail-list" style="gap:8px">
    <li><span class="muted">Visual:</span> step through an animated diagram. Each step explains one change.</li>
    <li><span class="muted">Read:</span> the full lesson with analogy, examples, code and misconceptions.</li>
    <li><span class="muted">Check:</span> two or three questions with explanations.</li>
  </ul>
  <p class="kbd-hint" style="margin-top:10px"><kbd>←</kbd> <kbd>→</kbd> step · <kbd>Space</kbd> pause · <kbd>R</kbd> replay · <kbd>P</kbd> autoplay · <kbd>Ctrl K</kbd> search</p>
  <p class="muted" style="margin:10px 0 0;font-size:12px"><a href="/about" data-link>About this course</a> · built by <a href="https://github.com/wasique11" target="_blank" rel="noopener noreferrer">wasique11</a></p></section>`;
}

export function renderHome() {
  wide(false);
  const done = store.doneCount();
  $('main').innerHTML = `${head('<span>Welcome</span>', 'AI Engineering, one picture at a time', 'A complete course in thirteen phases, from writing clean Python to running monitored AI systems in production.')}
  <div class="page scroll">
    <div class="hero">
      <div class="hero__text">
        <span class="eyebrow">What you will build up to</span>
        <h2>Software that uses models to read, retrieve, reason and act, and that you can test, secure and operate.</h2>
        <p>Every one of the ${TOTAL} topics in the syllabus has its own lesson. Each lesson starts with a diagram you can play, pause and step through, then explains the idea in plain words, shows it in practice and checks your understanding.</p>
        <p>The phases build on each other, but you can open any lesson directly. Your progress, bookmarks and quiz answers stay in this browser, and you can export them to a file.</p>
        <div class="hero__actions">${(() => { const c = store.continueTarget(); return c ? `<a class="btn-pop" href="/lesson/${c.id}" data-link>${icon('play')}${store.getState().last ? 'Continue where you left off' : 'Start lesson 1'}</a>` : ''; })()}<a class="btn-ghost" href="/map" data-link>${icon('map')}See the course map</a></div>
      </div>
      <div class="hero__stage" id="heroStage" aria-label="Animated diagram of an AI application: a user, an API, a model, a retriever and a monitor exchanging requests"></div>
    </div>
    <div class="stat-row">
      <div class="stat card"><b>${PHASES.length}</b><span>Phases</span></div>
      <div class="stat card"><b>${TOTAL}</b><span>Lessons</span></div>
      <div class="stat card"><b>${done}</b><span>Completed</span></div>
      <div class="stat card"><b>${store.getState().bookmarks.length}</b><span>Bookmarks</span></div>
    </div>
    <div class="section-title"><h2>The thirteen phases</h2><a class="btn-ghost btn-sm" href="/map" data-link>Open course map</a></div>
    ${phaseGrid()}
  </div>`;
  $('rail').innerHTML = continueCard() + howCard();
  mountHero();
}
function phaseGrid() {
  return `<div class="phase-grid">${PHASES.map((p, i) => { const d = store.phaseDone(p), t = store.phaseTotal(p); return `<a class="phase-card card" href="/phase/${p.id}" data-link><div class="phase-card__top"><span class="phase-card__num" style="background:${phaseColor(i)}22">${String(p.n).padStart(2, '0')}</span><h3>${escHtml(p.title)}</h3></div><p>${escHtml(p.goal)}</p>${bar(d, t)}<div class="phase-card__meta"><span>${p.categories.length} sections</span><span>${d} / ${t} done</span></div></a>`; }).join('')}</div>`;
}
function mountHero() {
  const host = $('heroStage'); if (!host) return;
  heroStage = new Stage(host, { interactive: false });
  heroStage.setScene({
    ents: {
      user: usr(0, 0, { label: 'learner', icon: 'user' }),
      api: srv(9, 0, { n: 2, label: 'API', icon: 'server' }),
      llm: bot(18, 0, { label: 'model', icon: 'brain' }),
      vec: db(9, -10, { label: 'retrieval', icon: 'search', color: 'store' }),
      docs: doc(18, -12, { n: 3, label: 'documents', icon: 'doc' }),
      guard: shield(9, 8, { label: 'guardrails' }),
      mon: blk(18, 8, { w: 2, d: 1.6, h: 16, color: 'yellow', label: 'monitoring', icon: 'chart' }),
      cloud: cld(26, -3, { label: 'tools', icon: 'wrench' }),
    },
    links: {
      a: ln('user', 'api'), b: ln('api', 'llm'), c: ln('api', 'vec'), d: ln('docs', 'vec', { style: 'dashed' }),
      e: ln('api', 'guard', { style: 'dashed', heads: 'none' }), f: ln('llm', 'mon', { style: 'dashed' }), g: ln('llm', 'cloud', { heads: 'both' }),
    },
    flows: [
      { route: ['a', 'b'], kind: 'request', rate: 0.5, bounce: true, quiet: false },
      { route: ['c'], kind: 'ping', rate: 0.35, bounce: true },
      { route: ['d'], kind: 'message', rate: 0.25 },
      { route: ['f'], kind: 'slow', rate: 0.3 },
      { route: ['g'], kind: 'mine', rate: 0.3, bounce: true },
    ],
  });
}

export function renderMap() {
  wide(true);
  $('main').innerHTML = `${head('<a href="/" data-link>Home</a><i>/</i><span>Course map</span>', 'Course map', `All ${TOTAL} lessons in the order of the syllabus. Completed lessons show a green tick.`)}
  <div class="page scroll">${PHASES.map((p, i) => `<section class="cat-block" style="margin-bottom:26px"><div class="section-title"><h2><span class="phase-card__num" style="display:inline-grid;width:26px;height:26px;margin-inline-end:8px;background:${phaseColor(i)}22">${p.n}</span>${escHtml(p.title)}</h2><span class="muted">${store.phaseDone(p)} / ${store.phaseTotal(p)}</span></div>
    ${p.categories.map(c => `<div class="cat-block"><h3>${c.n}. ${escHtml(c.title)}</h3><ul class="topic-list">${c.topics.map(t => topicItem(TOPIC_BY_ID.get(t.id))).join('')}</ul></div>`).join('')}</section>`).join('')}</div>`;
  $('rail').innerHTML = '';
}
export function renderPhase(pid) {
  const i = PHASES.findIndex(p => p.id === pid); const p = PHASES[i];
  if (!p) return renderNotFound();
  wide(false);
  const d = store.phaseDone(p), t = store.phaseTotal(p);
  const firstOpen = phaseTopics(p).find(x => !store.isDone(x.id)) || phaseTopics(p)[0];
  $('main').innerHTML = `${head(`<a href="/map" data-link>Course map</a><i>/</i><span>Phase ${p.n}</span>`, escHtml(p.title), `Goal: ${escHtml(p.goal)}`)}
  <div class="page scroll">
    <div class="card" style="padding:14px 16px;margin-bottom:18px;display:grid;gap:10px"><div class="progress-card__row"><span class="eyebrow" style="font-size:12px">Phase progress</span><span class="tnum">${d} / ${t} lessons</span></div>${bar(d, t)}${p.note ? `<div class="callout callout--insight" style="margin:4px 0 0"><span class="callout__icon">${icon('spark')}</span><div><div class="callout__title">From the syllabus</div><div class="callout__body">${escHtml(p.note.replace(/^Priority:\s*/, ''))}</div></div></div>` : ''}</div>
    ${p.categories.map(c => `<div class="cat-block"><h3>${c.n}. ${escHtml(c.title)} <span class="muted" style="text-transform:none;font-weight:500">· ${c.topics.filter(x => store.isDone(x.id)).length}/${c.topics.length}</span></h3><ul class="topic-list">${c.topics.map(x => topicItem(TOPIC_BY_ID.get(x.id))).join('')}</ul></div>`).join('')}
  </div>`;
  $('rail').innerHTML = `<section class="rail-card card"><span class="eyebrow">Phase ${p.n} of ${PHASES.length}</span><h3>${escHtml(p.title)}</h3><p>${p.categories.length} sections and ${t} lessons.</p><a class="btn-pop btn-next" href="/lesson/${firstOpen.id}" data-link><span>${d ? 'Continue' : 'Start'}: ${escHtml(firstOpen.title)}</span>${icon('arrowRight')}</a></section>
  <section class="rail-card card"><span class="eyebrow">Other phases</span><ul class="rail-list">${PHASES.map(q => `<li><a href="/phase/${q.id}" data-link ${q.id === p.id ? 'aria-current="page" style="font-weight:800"' : ''}>${icon('folder')}${q.n}. ${escHtml(q.title)}</a></li>`).join('')}</ul></section>`;
}
export function renderBookmarks() {
  wide(false);
  const list = store.getState().bookmarks.map(id => TOPIC_BY_ID.get(id)).filter(Boolean);
  $('main').innerHTML = `${head('<a href="/" data-link>Home</a><i>/</i><span>Bookmarks</span>', 'Bookmarks', 'Lessons you saved to come back to. Use the Bookmark button on any lesson to add it here.')}
  <div class="page scroll">${list.length ? `<ul class="topic-list" style="grid-template-columns:1fr">${list.map(t => `<li style="display:flex;gap:8px;align-items:center"><a class="topic-item" style="flex:1" href="/lesson/${t.id}" data-link>${store.isDone(t.id) ? icon('checkCircle', 'class="is-done"') : icon('file')}<span>${escHtml(t.title)}</span><small>Phase ${t.phase.n} · ${escHtml(t.category.title)}</small></a><button class="btn-ghost btn-sm" data-unbm="${t.id}" aria-label="Remove bookmark for ${escHtml(t.title)}">${icon('close')}Remove</button></li>`).join('')}</ul>` : `<div class="empty">No bookmarks yet. Open a lesson and press Bookmark to save it here.</div>`}</div>`;
  $('rail').innerHTML = continueCard();
  $('main').querySelectorAll('[data-unbm]').forEach(b => b.addEventListener('click', () => { store.toggleBookmark(b.dataset.unbm); renderBookmarks(); document.dispatchEvent(new CustomEvent('aieme:changed')); }));
}
export function renderProgress({ onExport, onImport, onReset }) {
  wide(false);
  const s = store.getState(); const done = store.doneCount();
  const recent = Object.entries(s.lessons).filter(([, r]) => r.ts).sort((a, b) => b[1].ts - a[1].ts).slice(0, 8).map(([id]) => TOPIC_BY_ID.get(id)).filter(Boolean);
  const quizzes = Object.values(s.lessons).filter(r => Object.keys(r.quiz || {}).length);
  $('main').innerHTML = `${head('<a href="/" data-link>Home</a><i>/</i><span>Progress</span>', 'Your progress', 'Progress is saved in this browser only. Export it to a file to back it up or move it to another device.')}
  <div class="page scroll">
    <div class="stat-row">
      <div class="stat card"><b>${done}</b><span>of ${TOTAL} lessons done</span></div>
      <div class="stat card"><b>${Math.round((done / TOTAL) * 100)}%</b><span>Course complete</span></div>
      <div class="stat card"><b>${PHASES.filter(p => store.phaseDone(p) === store.phaseTotal(p)).length}</b><span>Phases finished</span></div>
      <div class="stat card"><b>${quizzes.length}</b><span>Checks attempted</span></div>
    </div>
    <div class="section-title"><h2>By phase</h2></div>
    <div class="card" style="padding:14px 16px;display:grid;gap:12px;margin-bottom:18px">${PHASES.map(p => `<a href="/phase/${p.id}" data-link style="text-decoration:none;display:grid;grid-template-columns:minmax(0,1fr) 220px 70px;gap:12px;align-items:center"><span style="font-weight:600">${p.n}. ${escHtml(p.title)}</span>${bar(store.phaseDone(p), store.phaseTotal(p))}<span class="muted tnum" style="text-align:end">${store.phaseDone(p)} / ${store.phaseTotal(p)}</span></a>`).join('')}</div>
    <div class="section-title"><h2>Back up or restore</h2></div>
    <div class="card" style="padding:14px 16px;margin-bottom:18px"><p class="muted" style="margin:0 0 6px">The export is a JSON file with lesson steps viewed, completion, quiz answers, bookmarks and settings. Importing merges it with what is already here.</p>
      <div class="form-row"><button class="btn-ghost" id="pExport">${icon('download')}Export progress</button><button class="btn-ghost" id="pImport">${icon('upload')}Import progress</button><button class="btn-ghost" id="pReset">${icon('replay')}Reset all progress</button></div></div>
    <div class="section-title"><h2>Recently opened</h2></div>
    ${recent.length ? `<ul class="topic-list">${recent.map(topicItem).join('')}</ul>` : '<div class="empty">Nothing yet. Open any lesson to start.</div>'}
  </div>`;
  $('rail').innerHTML = continueCard();
  $('pExport').addEventListener('click', onExport);
  $('pImport').addEventListener('click', () => document.getElementById('importFile').click());
  $('pReset').addEventListener('click', onReset);
}
export function renderAbout() {
  wide(false);
  $('main').innerHTML = `${head('<a href="/" data-link>Home</a><i>/</i><span>About</span>', 'About AI Engineering Made Easy', 'An open, interactive course for people who want to build, evaluate, secure and run AI applications.')}
  <div class="page scroll"><div class="article__inner prose">
    <p>AI Engineering Made Easy teaches the complete AI Engineering syllabus in thirteen phases. The goal is the one the syllabus sets: become an engineer who can build, evaluate, deploy, secure, monitor and maintain AI-powered applications. Training foundation models from scratch is out of scope.</p>
    <h3 style="font-size:15px;margin:18px 0 8px">How the lessons are made</h3>
    <p>Every syllabus topic has its own lesson with a stable address, an animated diagram made for that topic, a written explanation, practical examples, a recap and a short knowledge check. Diagrams run on one shared animation engine, but each scene is drawn for its own concept.</p>
    <p>Technical facts were checked against official documentation, original papers and recognised standards. Lessons that cover fast-moving tools or protocols are marked as fast-moving and list the sources used. Content was last reviewed on ${REVIEWED}. Check the linked sources before relying on version-specific details.</p>
    <h3 style="font-size:15px;margin:18px 0 8px">Author</h3>
    <p>Built by <a href="https://github.com/wasique11" target="_blank" rel="noopener noreferrer">wasique11</a> on GitHub.</p>
    <h3 style="font-size:15px;margin:18px 0 8px">Your data</h3>
    <p>There is no account and no server-side storage. Progress, bookmarks, quiz answers and preferences live in your browser's local storage. Use Export on the Progress page to keep a copy.</p>
    <h3 style="font-size:15px;margin:18px 0 8px">Accessibility</h3>
    <ul><li>Every control works from the keyboard. Arrow keys step through lessons, Space pauses, R replays, P toggles autoplay, 0 fits the diagram, and Ctrl K or Cmd K opens search.</li><li>The motion button in the top bar, or your system's reduced-motion setting, turns animations into instant changes while keeping step-by-step explanations.</li><li>Light and dark themes follow your system until you choose one.</li></ul>
  </div></div>`;
  $('rail').innerHTML = continueCard() + howCard();
}
export function renderNotFound() {
  wide(false);
  $('main').innerHTML = `${head('<a href="/" data-link>Home</a>', 'Page not found', 'That address does not match a lesson or page. Lesson addresses look like /lesson/p8-3-cosine-similarity.')}<div class="page"><a class="btn-ghost" href="/" data-link>${icon('arrowLeft')}Back to the start</a></div>`;
  $('rail').innerHTML = continueCard();
}
export { TOPICS };

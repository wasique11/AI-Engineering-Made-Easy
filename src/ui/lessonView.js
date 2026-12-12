// Lesson page: head, stage with HUD and tools, step timeline, guide rail, article and quiz.
import { icon } from './icons.js';
import { escHtml, inline, paras, highlight } from './format.js';
import { Stage, packetColor } from '../engine/stage.js';
import { Player } from '../engine/player.js';
import { TOPICS, TOPIC_BY_ID } from '../curriculum/index.js';
import * as store from '../app/store.js';
import { setQuery, navigate } from '../app/router.js';
import { toast } from './toast.js';
import { currentLayout } from '../app/layout.js';
import { REFS, REVIEWED } from '../content/refs.js';

const SPEEDS = [0.5, 1, 1.5, 2];
let active = null;
export function destroyLesson() { if (active) { active.destroy(); active = null; } }

// Quiz options are shown in a stable shuffled order per question (seeded by lesson ID and question
// index), so the position of the right answer carries no hint. Stored answers keep the original index.
export function optionOrder(id, qi, n) {
  let h = 2166136261; for (const ch of `${id}#${qi}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const order = [...Array(n).keys()];
  for (let k = n - 1; k > 0; k--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const r = (h >>> 8) % (k + 1); [order[k], order[r]] = [order[r], order[k]]; }
  return order;
}
export function renderLesson(topic, lesson, { step = 0, tab = 'visual', onChange } = {}) {
  destroyLesson();
  const main = document.getElementById('main'), rail = document.getElementById('rail');
  document.getElementById('body').classList.remove('is-wide');
  const n = lesson.steps.length;
  const prevT = TOPICS[topic.index - 1], nextT = TOPICS[topic.index + 1];
  const tagLevel = { Beginner: '', Intermediate: 'tag--violet', Advanced: 'tag--mint' }[lesson.level] ?? '';
  main.innerHTML = `
  <header class="lesson-head">
    <nav class="crumb" aria-label="Breadcrumb"><a href="/phase/${topic.phase.id}" data-link>${String(topic.phase.n).padStart(2, '0')}. ${escHtml(topic.phase.title)}</a><i>/</i><span>${escHtml(topic.category.title)}</span><i>/</i><span>Lesson ${topic.category.topics.findIndex(t => t.id === topic.id) + 1} of ${topic.category.topics.length}</span></nav>
    <div class="lesson-head__row">
      <h1 class="lesson-title" title="${escHtml(topic.title)}">${escHtml(topic.title)}</h1>
      <div class="lesson-tags">
        <span class="tag">${icon('clock')}${lesson.minutes} min</span>
        <span class="tag ${tagLevel}">${escHtml(lesson.level)}</span>
        <span class="tag tag--violet">${n} steps</span>
      </div>
    </div>
    <p class="lesson-sub">${inline(lesson.summary)}</p>
    <div class="lesson-bar">
      <div class="tabs" role="tablist" aria-label="Lesson views">
        <button class="tab" role="tab" id="tab-visual" aria-controls="pane-visual" data-tab="visual">${icon('play')}Visual</button>
        <button class="tab" role="tab" id="tab-read" aria-controls="pane-read" data-tab="read">${icon('book')}Read</button>
        <button class="tab" role="tab" id="tab-quiz" aria-controls="pane-quiz" data-tab="quiz">${icon('quiz')}Check</button>
      </div>
      <span class="lesson-bar__spacer"></span>
      <button class="tag" id="bmBtn" aria-pressed="false">${icon('bookmark')}<span>Bookmark</span></button>
      <button class="tag tag--mint" id="doneBtn" aria-pressed="false">${icon('check')}<span>Mark complete</span></button>
    </div>
  </header>
  <div class="stage-wrap" id="pane-visual" role="tabpanel" aria-labelledby="tab-visual">
    <div class="stage" id="stage">
      <div class="hud" id="hud" aria-live="polite"></div>
      <div class="tools" role="toolbar" aria-label="Animation controls">
        <button class="tool" id="fitBtn" hidden title="Fit diagram (0)">${icon('fit')}<span>Fit</span></button>
        <button class="tool" id="replayBtn" title="Replay this step (R)">${icon('replay')}<span>Replay</span></button>
        <button class="tool" id="pauseBtn" title="Pause (Space)" aria-pressed="false">${icon('pause')}<span>Pause</span></button>
        <button class="tool" id="autoBtn" title="Play through all steps automatically (P)" aria-pressed="false">${icon('arrowRight')}<span>Autoplay</span></button>
        <div class="speed-wrap"><button class="tool" id="speedBtn" aria-haspopup="menu" aria-expanded="false" title="Animation speed">${icon('speed')}<span id="speedLbl">1x</span></button>
          <div class="menu" id="speedMenu" role="menu">${SPEEDS.map(s => `<button class="menu__item" role="menuitemradio" data-speed="${s}">${s}x</button>`).join('')}</div></div>
        <button class="tool tool--fs" id="fsBtn" title="Full screen diagram">${icon('expand')}</button>
      </div>
      <div class="legend" id="legend">${(lesson.legend || []).map(([l, k]) => `<span><i class="${String(k).startsWith('sq') ? 'sq' : ''}" style="background:${packetColor(String(k).replace(/^sq:/, ''))}"></i>${escHtml(l)}</span>`).join('')}</div>
      <div class="fs-bar"><button class="tool" id="fsPrev" aria-label="Previous step">${icon('arrowLeft')}</button><span id="fsCount"></span><button class="tool" id="fsNext" aria-label="Next step">${icon('arrowRight')}</button><button class="tool" id="fsClose">${icon('close')}<span>Close</span></button></div>
    </div>
    <section class="timeline card" aria-label="Lesson steps">
      <div class="timeline__head"><span class="eyebrow">In this lesson</span><span id="stepOf">Step 1 of ${n}</span></div>
      <ol class="steps" id="steps" style="--n:${n}">
        <div class="steps__rail" aria-hidden="true"><div class="steps__fill" id="stepsFill"></div></div>
        ${lesson.steps.map((s, i) => `<li><button class="step-dot" data-step="${i}" aria-label="Step ${i + 1}: ${escHtml(s.title)}"><b>${i + 1}</b><span>${escHtml(s.short || s.title)}</span></button></li>`).join('')}
      </ol>
    </section>
  </div>
  <div class="article scroll" id="pane-read" role="tabpanel" aria-labelledby="tab-read" hidden>${articleHtml(topic, lesson, prevT, nextT)}</div>
  <div class="article scroll" id="pane-quiz" role="tabpanel" aria-labelledby="tab-quiz" hidden></div>`;

  rail.innerHTML = `
  <section class="guide card" aria-live="polite">
    <div class="guide__meta"><span class="eyebrow" id="gStep">Step 1 / ${n}</span><span class="pill" id="gChap"></span></div>
    <div class="guide__scroll scroll" id="gScroll"><div class="guide__content" id="gContent"></div></div>
    <div class="guide__nav"><button class="btn-ghost" id="backBtn">${icon('arrowLeft')}Back</button><button class="btn-pop btn-next" id="nextBtn"><span id="nextLbl">Next</span>${icon('arrowRight')}</button></div>
    <div class="guide__hint kbd-hint"><kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause · <kbd>P</kbd> autoplay</div>
  </section>
  <section class="goals card"><span class="eyebrow">You'll learn</span><ul id="goals">${lesson.goals.map((g, i) => `<li data-goal="${i}"><span class="check">${icon('check')}</span><span>${inline(g)}</span></li>`).join('')}</ul></section>`;

  const $ = id => document.getElementById(id);
  const stageEl = $('stage');
  const stage = new Stage(stageEl, { onZoom: z => { const b = $('fitBtn'); if (z && b.hidden) { b.hidden = false; b.classList.add('is-fresh'); } else if (!z) b.hidden = true; } });
  let prevHud = {};
  const player = new Player(stage, lesson, {
    onStep: (i, st, dir) => {
      $('gStep').textContent = `Step ${i + 1} / ${n}`;
      $('stepOf').textContent = `Step ${i + 1} of ${n}`;
      $('fsCount').textContent = `${i + 1} / ${n}`;
      const chap = $('gChap'); chap.textContent = st.chapter || topic.category.title; chap.className = `pill ${chapterTone(st.chapter)}`;
      swapGuide(st, dir);
      document.querySelectorAll('.step-dot').forEach((d, k) => { d.classList.toggle('is-current', k === i); d.classList.toggle('is-done', k < i || store.stepsSeen(topic.id).includes(k)); d.setAttribute('aria-current', k === i ? 'step' : 'false'); });
      $('stepsFill').style.width = n > 1 ? `${(i / (n - 1)) * 100}%` : '0%';
      $('backBtn').disabled = i === 0;
      const last = i === n - 1;
      $('nextLbl').textContent = last ? (nextT ? `Next lesson: ${nextT.title}` : 'Take the knowledge check') : `Next: ${lesson.steps[i + 1].title}`;
      renderHud(st.hud || [], prevHud); prevHud = Object.fromEntries((st.hud || []).map(h => [h[0], String(h[1])]));
      store.visitStep(topic.id, i, n);
      updateGoals(); setQuery({ step: i > 0 ? i + 1 : null });
      onChange?.();
    },
    onState: s => {
      const pb = $('pauseBtn'); pb.innerHTML = s.paused ? `${icon('play')}<span>Play</span>` : `${icon('pause')}<span>Pause</span>`; pb.setAttribute('aria-pressed', s.paused); pb.title = s.paused ? 'Resume (Space)' : 'Pause (Space)';
      const ab = $('autoBtn'); ab.classList.toggle('is-on', s.auto); ab.setAttribute('aria-pressed', s.auto);
      ab.innerHTML = s.ended ? `${icon('replay')}<span>Play again</span>` : `${icon('arrowRight')}<span>${s.auto ? 'Autoplaying' : 'Autoplay'}</span>`;
    },
  });
  const speed = store.getPref('speed', 1); player.setSpeed(speed); syncSpeed(speed);

  function swapGuide(st, dir) {
    const scroll = $('gScroll'), content = $('gContent');
    const slide = dir < 0 ? '-14px' : '14px';
    scroll.style.setProperty('--slide', slide);
    if (content.childElementCount) { const ghost = content.cloneNode(true); ghost.removeAttribute('id'); ghost.className = 'guide__ghost guide__content'; scroll.appendChild(ghost); setTimeout(() => ghost.remove(), 160); }
    content.innerHTML = `<h2>${inline(st.title)}</h2><div class="prose">${paras(st.body)}</div>`
      + (st.changes ? `<div class="changes"><div class="changes__title">What changed</div><ul>${st.changes.map(([k, t]) => `<li><span class="badge badge--${k === '+' ? 'add' : k === '-' ? 'del' : 'mod'}">${k === '~' ? '~' : k === '-' ? '−' : '+'}</span><span>${inline(t)}</span></li>`).join('')}</ul></div>` : '')
      + (st.callout ? calloutHtml(st.callout) : '');
    scroll.scrollTop = 0;
  }
  function renderHud(h, prev) {
    $('hud').innerHTML = h.map(([l, v, s]) => `<div class="chip ${prev[l] != null && prev[l] !== String(v) ? 'is-flash' : ''}" data-status="${s || ''}"><span class="chip__label">${escHtml(l)}</span><span class="chip__value">${escHtml(v)}</span></div>`).join('');
  }
  function updateGoals() {
    const seen = store.stepsSeen(topic.id); const maxSeen = Math.max(-1, ...seen); const g = lesson.goals.length;
    document.querySelectorAll('#goals li').forEach((li, k) => { const at = Math.max(0, Math.ceil(((k + 1) * n) / g) - 1); const on = maxSeen >= at; li.classList.toggle('is-reached', on); li.querySelector('.check').classList.toggle('is-on', on); });
  }
  function syncSpeed(s) { $('speedLbl').textContent = `${s}x`; document.querySelectorAll('#speedMenu [data-speed]').forEach(b => b.setAttribute('aria-checked', Number(b.dataset.speed) === s)); }
  function syncBm() { const on = store.isBookmarked(topic.id); const b = $('bmBtn'); b.setAttribute('aria-pressed', on); b.innerHTML = `${icon(on ? 'bookmarkFill' : 'bookmark')}<span>${on ? 'Bookmarked' : 'Bookmark'}</span>`; }
  function syncDone() { const on = store.isDone(topic.id); const b = $('doneBtn'); b.setAttribute('aria-pressed', on); b.innerHTML = `${icon(on ? 'checkCircle' : 'check')}<span>${on ? 'Completed' : 'Mark complete'}</span>`; b.classList.toggle('tag--mint', !on); if (on) b.style.background = 'var(--green)'; else b.style.background = ''; }
  syncBm(); syncDone();

  // ----- tabs
  const setTab = t => {
    for (const k of ['visual', 'read', 'quiz']) { const on = k === t; $(`tab-${k}`).setAttribute('aria-selected', on); $(`tab-${k}`).tabIndex = on ? 0 : -1; $(`pane-${k}`).hidden = !on; }
    if (t === 'quiz') renderQuiz(); if (t === 'visual') requestAnimationFrame(() => stage.resize());
    player.setPaused(t !== 'visual' ? true : false);
    setQuery({ tab: t === 'visual' ? null : t });
  };
  document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
  document.querySelector('.tabs').addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; e.preventDefault(); e.stopPropagation();
    const ks = ['visual', 'read', 'quiz']; const cur = ks.findIndex(k => $(`tab-${k}`).getAttribute('aria-selected') === 'true');
    const nx = ks[(cur + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; setTab(nx); $(`tab-${nx}`).focus();
  });
  $('pane-read').addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b) { setTab('visual'); player.go(Number(b.dataset.goto)); } const q = e.target.closest('[data-open-quiz]'); if (q) setTab('quiz'); });

  // ----- quiz
  function renderQuiz() {
    const rec = store.lessonState(topic.id); const ans = rec?.quiz || {};
    const qs = lesson.quiz; const answered = Object.keys(ans).length; const right = qs.filter((q, i) => ans[i] === q.answer).length;
    $('pane-quiz').innerHTML = `<div class="article__inner quiz">
      <div class="quiz__summary card"><span class="quiz__score">${right} / ${qs.length}</span><span class="muted">${answered < qs.length ? `Answer each question to see an explanation. ${answered} of ${qs.length} answered.` : right === qs.length ? 'All correct. Nicely done.' : 'Read the explanations, then try again if you like.'}</span><span class="lesson-bar__spacer"></span>${answered ? `<button class="btn-ghost btn-sm" id="quizReset">${icon('replay')}Try again</button>` : ''}</div>
      ${qs.map((q, i) => { const a = ans[i]; const done = a != null; return `<section class="q card" data-q="${i}"><div class="q__head"><b>Q${i + 1}</b><p>${inline(q.q)}</p></div><div class="q__opts" role="group" aria-label="Question ${i + 1} options">${(order => order.map((j, pos) => `<button class="q__opt ${done && j === q.answer ? 'is-right' : ''} ${done && j === a && a !== q.answer ? 'is-wrong' : ''}" data-opt="${j}" ${done ? 'disabled' : ''} aria-pressed="${done && j === a}"><span class="key">${'ABCD'[pos]}</span><span>${inline(q.options[j])}</span></button>`).join(''))(optionOrder(topic.id, i, q.options.length))}</div>${done ? `<div class="q__explain" role="status"><b>${a === q.answer ? 'Correct.' : `Not quite. The answer is ${'ABCD'[optionOrder(topic.id, i, q.options.length).indexOf(q.answer)]}.`}</b> ${inline(q.explain)}</div>` : ''}</section>`; }).join('')}
      <div class="article__foot">${nextT ? `<a class="btn-pop btn-next" style="flex:none;padding:0 16px" href="/lesson/${nextT.id}" data-link><span>Next lesson: ${escHtml(nextT.title)}</span>${icon('arrowRight')}</a>` : ''}</div></div>`;
    $('quizReset')?.addEventListener('click', () => { store.resetQuiz(topic.id); renderQuiz(); });
  }
  $('pane-quiz').addEventListener('click', e => {
    const b = e.target.closest('[data-opt]'); if (!b || b.disabled) return;
    const qi = Number(b.closest('[data-q]').dataset.q); store.answerQuiz(topic.id, qi, Number(b.dataset.opt), lesson.quiz.length);
    renderQuiz(); syncDone(); onChange?.();
    document.querySelector(`[data-q="${qi}"] .q__opt`)?.closest('.q')?.querySelector('.q__explain')?.focus?.();
  });

  // ----- controls
  $('backBtn').addEventListener('click', () => player.prev());
  $('nextBtn').addEventListener('click', () => {
    if (player.i < n - 1) player.next();
    else if (nextT) { navigate(`/lesson/${nextT.id}`); }
    else setTab('quiz');
  });
  $('steps').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) player.go(Number(b.dataset.step)); });
  $('replayBtn').addEventListener('click', () => player.replay());
  $('pauseBtn').addEventListener('click', () => player.togglePause());
  $('autoBtn').addEventListener('click', () => player.setAuto(!player.auto || player.ended));
  $('fitBtn').addEventListener('click', () => stage.fit());
  const menu = $('speedMenu'), sb = $('speedBtn');
  const closeMenu = () => { menu.classList.remove('is-open'); sb.setAttribute('aria-expanded', 'false'); };
  sb.addEventListener('click', e => { e.stopPropagation(); const o = menu.classList.toggle('is-open'); sb.setAttribute('aria-expanded', o); if (o) menu.querySelector('[aria-checked=true]')?.focus(); });
  menu.addEventListener('click', e => { const b = e.target.closest('[data-speed]'); if (!b) return; const s = Number(b.dataset.speed); player.setSpeed(s); store.setPref('speed', s); syncSpeed(s); closeMenu(); sb.focus(); });
  menu.addEventListener('keydown', e => { const items = [...menu.querySelectorAll('[data-speed]')]; const i = items.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); items[(i + items.length - 1) % items.length].focus(); } if (e.key === 'Escape') { closeMenu(); sb.focus(); } e.stopPropagation(); });
  const docClick = e => { if (!e.target.closest('.speed-wrap')) closeMenu(); };
  document.addEventListener('click', docClick);
  $('bmBtn').addEventListener('click', () => { const on = store.toggleBookmark(topic.id); syncBm(); toast(on ? 'Bookmarked. Find it under Bookmarks.' : 'Bookmark removed.'); onChange?.(); });
  $('doneBtn').addEventListener('click', () => { const on = !store.isDone(topic.id); store.setDone(topic.id, on); syncDone(); toast(on ? 'Lesson marked complete.' : 'Lesson marked as not complete.'); onChange?.(); });
  // full screen (stack layout)
  let rotTimer;
  const setFull = on => { stageEl.classList.toggle('is-full', on); document.body.style.overflow = on ? 'hidden' : ''; requestAnimationFrame(() => stage.resize()); stageEl.querySelector('.rotate-hint')?.remove(); if (on && matchMedia('(orientation: portrait)').matches) { const h = document.createElement('div'); h.className = 'rotate-hint'; h.textContent = 'Turn sideways for a bigger view'; stageEl.appendChild(h); clearTimeout(rotTimer); rotTimer = setTimeout(() => h.remove(), 3600); } };
  $('fsBtn').addEventListener('click', () => setFull(true));
  $('fsClose').addEventListener('click', () => setFull(false));
  $('fsPrev').addEventListener('click', () => player.prev());
  $('fsNext').addEventListener('click', () => player.next());
  // keyboard
  const onKey = e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t.closest && t.closest('input, textarea, select, [contenteditable], .menu, .tabs, #tree, .search-dialog')) return;
    if ($('pane-visual').hidden) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); player.next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); player.prev(); }
    else if (e.key === ' ' && !(t.tagName === 'BUTTON' || t.tagName === 'A')) { e.preventDefault(); player.togglePause(); }
    else if (e.key === 'r' || e.key === 'R') { player.replay(); }
    else if (e.key === 'p' || e.key === 'P') { player.setAuto(!player.auto || player.ended); }
    else if (e.key === '0') { stage.fit(); }
    else if (e.key === 'Escape' && stageEl.classList.contains('is-full')) setFull(false);
  };
  document.addEventListener('keydown', onKey);
  const onMotion = () => player.replay();
  document.addEventListener('aieme:motion', onMotion);

  const startTab = ['read', 'quiz'].includes(tab) ? tab : 'visual';
  setTab(startTab);
  player.go(Math.max(0, Math.min(n - 1, step)));
  if (startTab !== 'visual') player.setPaused(true);
  active = { destroy() { player.destroy(); stage.destroy(); document.removeEventListener('keydown', onKey); document.removeEventListener('click', docClick); document.removeEventListener('aieme:motion', onMotion); document.body.style.overflow = ''; } };
  return active;
}

function chapterTone(ch = '') {
  const c = ch.toUpperCase();
  if (/RISK|ATTACK|FAIL|BUG|LEAK|PITFALL|WRONG|THREAT|DANGER/.test(c)) return 'pill--red';
  if (/RESULT|OUTCOME|DONE|FIX|DEFEN|SAFE|RECAP/.test(c)) return 'pill--green';
  if (/DATA|INPUT|SETUP|IDEA|BASICS|START/.test(c)) return '';
  if (/MATH|COMPUTE|SCORE|MEASURE|METRIC/.test(c)) return 'pill--blue';
  if (/TRAIN|LEARN|UPDATE|LOOP/.test(c)) return 'pill--amber';
  if (/MODEL|AGENT|TOOL/.test(c)) return 'pill--violet';
  return 'pill--ink';
}
function calloutHtml(c) {
  const ic = { warn: 'alert', tip: 'bulb', insight: 'spark', next: 'arrowRight' }[c.kind] || 'info';
  return `<div class="callout callout--${c.kind || 'tip'}"><span class="callout__icon">${icon(ic)}</span><div><div class="callout__title">${escHtml(c.title || ({ warn: 'Watch out', tip: 'Tip', insight: 'Insight', next: 'Next' }[c.kind] || 'Note'))}</div><div class="callout__body">${inline(c.text)}</div></div></div>`;
}
function articleHtml(topic, l, prevT, nextT) {
  const sec = (n, title, body) => body ? `<section><h3><span class="num">${n}</span>${title}</h3><div class="prose">${body}</div></section>` : '';
  let k = 0; const N = () => ++k;
  const code = (Array.isArray(l.code) ? l.code : l.code ? [l.code] : []).map(c => `<div class="codeblock"><div class="codeblock__bar"><span>${escHtml(c.lang)}</span><span>${escHtml(c.title || 'Example')}</span></div><pre><code>${highlight(c.src.replace(/^\n/, '').replace(/\s+$/, ''), c.lang)}</code></pre>${c.caption ? `<div class="codeblock__cap">${inline(c.caption)}</div>` : ''}</div>`).join('');
  const refs = (l.refs || []).map(r => (typeof r === 'string' ? REFS[r] : r)).filter(Boolean);
  const status = l.status === 'evolving' ? `<span class="tag tag--violet status-note">${icon('alert')}Fast-moving area: details reviewed ${REVIEWED}. Check the linked sources for changes.</span>` : '';
  return `<div class="article__inner">${status}
    ${sec(N(), 'What it is', paras(l.what))}
    ${sec(N(), 'Why it exists', paras(l.why))}
    ${l.analogy ? sec(N(), 'An analogy', paras(l.analogy)) : ''}
    ${sec(N(), 'How it works, step by step', `<ol class="steps-list">${l.steps.map((s, i) => `<li><div><b>${inline(s.title)}</b>${paras(s.body)}<button data-goto="${i}">Show step ${i + 1} in the diagram</button></div></li>`).join('')}</ol>`)}
    ${sec(N(), 'In practice', paras(l.examples.map(e => '- ' + e).join('\n')))}
    ${code ? sec(N(), l.codeTitle || 'Worked example', code) : ''}
    ${sec(N(), 'Details and limits', paras(l.details.map(e => '- ' + e).join('\n')))}
    ${l.myths?.length ? sec(N(), 'Common misconceptions', l.myths.map(([m, t]) => `<div class="myth"><b>${inline(m)}</b><span>${inline(t)}</span></div>`).join('')) : ''}
    ${sec(N(), 'Recap', paras(l.recap.map(e => '- ' + e).join('\n')))}
    ${refs.length ? sec(N(), 'Further reading', `<ul class="refs">${refs.map(r => `<li><a href="${escHtml(r.u)}" target="_blank" rel="noopener noreferrer">${escHtml(r.t)}</a><small>${escHtml(r.src || new URL(r.u).hostname)} · reviewed ${REVIEWED}</small></li>`).join('')}</ul>`) : ''}
    <div class="article__foot">
      ${prevT ? `<a class="btn-ghost" href="/lesson/${prevT.id}" data-link>${icon('arrowLeft')}${escHtml(prevT.title)}</a>` : ''}
      <button class="btn-ghost" data-open-quiz>${icon('quiz')}Check your understanding</button>
      ${nextT ? `<a class="btn-pop btn-next" style="flex:none;padding:0 16px" href="/lesson/${nextT.id}" data-link><span>Next: ${escHtml(nextT.title)}</span>${icon('arrowRight')}</a>` : ''}
    </div></div>`;
}
export { TOPIC_BY_ID };

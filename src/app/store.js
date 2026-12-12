// Learning progress, bookmarks and preferences, persisted in localStorage.
// Schema is versioned so exported files can be validated on import.
import { TOPIC_BY_ID, TOPICS, PHASES } from '../curriculum/index.js';

const KEY = 'aieme:progress';
const VERSION = 1;
const listeners = new Set();
const empty = () => ({ v: VERSION, lessons: {}, bookmarks: [], last: null, prefs: { speed: 1, openPhases: ['p1'] } });

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    return sanitize(data) || empty();
  } catch { return empty(); }
}
let state = read();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep in memory */ }
  for (const fn of listeners) fn(state);
}
export const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export const getState = () => state;

const lessonRec = id => (state.lessons[id] ||= { steps: [], done: false, quiz: {}, ts: 0 });
export function visitStep(id, step, total) {
  const r = lessonRec(id);
  if (!r.steps.includes(step)) r.steps.push(step);
  r.total = total; r.ts = Date.now();
  state.last = { id, step, ts: Date.now() };
  maybeComplete(id);
  save();
}
export function answerQuiz(id, qi, choice, qcount) {
  const r = lessonRec(id); r.quiz[qi] = choice; r.qcount = qcount; r.ts = Date.now();
  maybeComplete(id); save();
}
export function resetQuiz(id) { const r = lessonRec(id); r.quiz = {}; save(); }
function maybeComplete(id) {
  const r = state.lessons[id];
  if (!r || r.done) return;
  const allSteps = r.total && r.steps.length >= r.total;
  const quizDone = r.qcount && Object.keys(r.quiz).length >= r.qcount;
  if (allSteps && quizDone) { r.done = true; r.doneAt = Date.now(); r.auto = true; }
}
export function setDone(id, done) { const r = lessonRec(id); r.done = done; if (done) r.doneAt = Date.now(); save(); }
export const isDone = id => !!state.lessons[id]?.done;
export const lessonState = id => state.lessons[id] || null;
export const stepsSeen = id => state.lessons[id]?.steps || [];
export function toggleBookmark(id) {
  const i = state.bookmarks.indexOf(id);
  if (i >= 0) state.bookmarks.splice(i, 1); else state.bookmarks.unshift(id);
  save(); return i < 0;
}
export const isBookmarked = id => state.bookmarks.includes(id);
export const doneCount = () => TOPICS.filter(t => state.lessons[t.id]?.done).length;
export const phaseDone = p => p.categories.reduce((a, c) => a + c.topics.filter(t => state.lessons[t.id]?.done).length, 0);
export const phaseTotal = p => p.categories.reduce((a, c) => a + c.topics.length, 0);
export function setPref(k, v) { state.prefs[k] = v; save(); }
export const getPref = (k, d) => state.prefs[k] ?? d;
export function continueTarget() {
  if (state.last && TOPIC_BY_ID.has(state.last.id)) return state.last;
  const next = TOPICS.find(t => !state.lessons[t.id]?.done);
  return next ? { id: next.id, step: 0 } : null;
}
export function nextUnfinished(afterId) {
  const start = TOPIC_BY_ID.get(afterId)?.index ?? -1;
  return TOPICS.slice(start + 1).find(t => !state.lessons[t.id]?.done) || null;
}

// ---------- export / import ----------
export function exportData() {
  return JSON.stringify({ app: 'ai-engineering-made-easy', exportedAt: new Date().toISOString(), ...state }, null, 2);
}
function sanitize(d) {
  if (!d || typeof d !== 'object' || typeof d.lessons !== 'object' || Array.isArray(d.lessons)) return null;
  const out = empty();
  for (const [id, r] of Object.entries(d.lessons)) {
    if (!TOPIC_BY_ID.has(id) || !r || typeof r !== 'object') continue;
    out.lessons[id] = {
      steps: Array.isArray(r.steps) ? r.steps.filter(n => Number.isInteger(n) && n >= 0 && n < 50) : [],
      done: !!r.done, quiz: r.quiz && typeof r.quiz === 'object' ? Object.fromEntries(Object.entries(r.quiz).filter(([k, v]) => /^\d+$/.test(k) && Number.isInteger(v))) : {},
      ts: Number(r.ts) || 0, total: Number.isInteger(r.total) ? r.total : undefined, qcount: Number.isInteger(r.qcount) ? r.qcount : undefined, doneAt: Number(r.doneAt) || undefined,
    };
  }
  out.bookmarks = Array.isArray(d.bookmarks) ? [...new Set(d.bookmarks.filter(id => TOPIC_BY_ID.has(id)))] : [];
  out.last = d.last && TOPIC_BY_ID.has(d.last.id) ? { id: d.last.id, step: Number.isInteger(d.last.step) ? d.last.step : 0, ts: Number(d.last.ts) || 0 } : null;
  if (d.prefs && typeof d.prefs === 'object') {
    if ([0.5, 1, 1.5, 2].includes(d.prefs.speed)) out.prefs.speed = d.prefs.speed;
    if (Array.isArray(d.prefs.openPhases)) out.prefs.openPhases = d.prefs.openPhases.filter(x => PHASES.some(p => p.id === x));
  }
  return out;
}
export function importData(text, { merge = true } = {}) {
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error('That file is not valid JSON.'); }
  if (parsed.app && parsed.app !== 'ai-engineering-made-easy') throw new Error('That file was exported by a different app.');
  const clean = sanitize(parsed);
  if (!clean) throw new Error('That file does not contain AI Engineering Made Easy progress.');
  if (merge) {
    for (const [id, r] of Object.entries(clean.lessons)) {
      const cur = state.lessons[id];
      if (!cur) { state.lessons[id] = r; continue; }
      cur.steps = [...new Set([...cur.steps, ...r.steps])];
      cur.done = cur.done || r.done; cur.quiz = { ...cur.quiz, ...r.quiz }; cur.ts = Math.max(cur.ts, r.ts);
      cur.total ??= r.total; cur.qcount ??= r.qcount;
    }
    state.bookmarks = [...new Set([...state.bookmarks, ...clean.bookmarks])];
    if (clean.last && (!state.last || clean.last.ts > state.last.ts)) state.last = clean.last;
  } else state = clean;
  save();
  return Object.keys(clean.lessons).length;
}
export function resetAll() { state = empty(); save(); }

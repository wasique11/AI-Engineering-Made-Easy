// Authoring helpers for lesson scenes. Lessons are plain data; these functions only build objects.
// Iso entities take grid coordinates (x, y). Panels take grid coordinates too, or `at: [sx, sy]`.
export const blk = (x, y, o = {}) => ({ type: 'block', x, y, ...o });
export const srv = (x, y, o = {}) => ({ type: 'server', x, y, ...o });
export const db = (x, y, o = {}) => ({ type: 'db', x, y, ...o });
export const usr = (x, y, o = {}) => ({ type: 'person', x, y, ...o });
export const bot = (x, y, o = {}) => ({ type: 'robot', x, y, ...o });
export const doc = (x, y, o = {}) => ({ type: 'doc', x, y, ...o });
export const cld = (x, y, o = {}) => ({ type: 'cloud', x, y, ...o });
export const gpu = (x, y, o = {}) => ({ type: 'gpu', x, y, ...o });
export const stk = (x, y, layers, o = {}) => ({ type: 'stack', x, y, layers, ...o });
export const que = (x, y, o = {}) => ({ type: 'queue', x, y, ...o });
export const wall = (x, y, o = {}) => ({ type: 'wall', x, y, ...o });
export const ball = (x, y, o = {}) => ({ type: 'ball', x, y, ...o });
export const lock = (x, y, o = {}) => ({ type: 'lock', x, y, ...o });
export const shield = (x, y, o = {}) => ({ type: 'shield', x, y, ...o });
export const phone = (x, y, o = {}) => ({ type: 'phone', x, y, ...o });
export const laptop = (x, y, o = {}) => ({ type: 'laptop', x, y, ...o });
// Panels take screen coordinates of their centre (sx, sy); iso objects take grid units.
// xy(sx, sy) converts a screen position into grid units for iso objects: blk(...xy(140, 20)).
export const xy = (sx, sy) => [Math.round(((sx / 14 + sy / 7) / 2) * 100) / 100, Math.round(((sx / 14 - sy / 7) / 2) * 100) / 100];
const P = (type, sx, sy, o) => ({ type, at: [sx, sy], ...o });
export const card = (sx, sy, title, lines, o = {}) => P('card', sx, sy, { title, lines, ...o });
export const plot = (sx, sy, o = {}) => P('plot', sx, sy, o);
export const mx = (sx, sy, rows, o = {}) => P('matrix', sx, sy, { rows, ...o });
export const toks = (sx, sy, items, o = {}) => P('tokens', sx, sy, { items, ...o });
export const bars = (sx, sy, data, o = {}) => P('bars', sx, sy, { data, ...o });
export const tbl = (sx, sy, cols, rows, o = {}) => P('table', sx, sy, { cols, rows, ...o });
export const net = (sx, sy, layers, o = {}) => P('net', sx, sy, { layers, ...o });
export const txt = (sx, sy, t, o = {}) => P('text', sx, sy, { t, ...o });
export const meter = (sx, sy, items, o = {}) => P('meter', sx, sy, { items, ...o });
export const heat = (sx, sy, vals, o = {}) => P('heat', sx, sy, { vals, ...o });
// Links and events
export const ln = (from, to, o = {}) => ({ from, to, ...o });
export const pk = (route, l, o = {}) => ({ p: route, l, ...o });
export const set = (s, o = {}) => ({ set: s, ...o });
export const note = (id, t, o = {}) => ({ note: id, t, ...o });
export const par = (...evs) => ({ par: evs });
export const wait = ms => ({ wait: ms });
export const pulse = (id, c) => ({ pulse: id, c });
export const frame = ids => ({ frame: ids });
// Plot items
export const vec = (to, o = {}) => ({ k: 'vec', to, ...o });
export const pt = (at, o = {}) => ({ k: 'pt', at, ...o });
export const pts = (d, o = {}) => ({ k: 'pts', d, ...o });
export const curve = (d, o = {}) => ({ k: 'curve', d, ...o });
export const line = (from, to, o = {}) => ({ k: 'line', from, to, ...o });
export const area = (d, o = {}) => ({ k: 'area', d, ...o });
export const label = (at, t, o = {}) => ({ k: 'text', at, t, ...o });
export const hl = (v, o = {}) => ({ k: 'hline', v, ...o });
export const vl = (v, o = {}) => ({ k: 'vline', v, ...o });
export const rect = (from, to, o = {}) => ({ k: 'rect', from, to, ...o });
// Sample a function into plot points. Rounded to keep data light.
export const fn = (f, a, b, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [Math.round(x * 1000) / 1000, Math.round(f(x) * 1000) / 1000]; });
// Deterministic pseudo-random numbers so scenes look the same on every visit.
export function rng(seed = 7) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
export const cluster = (cx, cy, n, spread, c, seed = 3) => { const r = rng(seed); return Array.from({ length: n }, () => [Math.round((cx + gauss(r) * spread) * 100) / 100, Math.round((cy + gauss(r) * spread) * 100) / 100, c]); };
// Step and lesson builders
export const S = (title, chapter, body, scene = {}, extra = {}) => ({ title, chapter, body, scene, ...extra });
export const Q = (q, options, answer, explain) => ({ q, options, answer, explain });

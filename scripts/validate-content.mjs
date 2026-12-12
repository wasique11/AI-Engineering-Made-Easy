// Validates lesson content against the syllabus and the content style guide.
// Fails the build on: missing topics, incomplete lessons, broken quiz data, unknown refs,
// placeholder text, em/en dashes, banned phrasing, or two lessons sharing the same diagram.
import { readdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { transform } from 'esbuild';
const root = new URL('..', import.meta.url);
const { PHASES } = await import(new URL('src/curriculum/syllabus.js', root));
const { REFS } = await import(new URL('src/content/refs.js', root));
const TYPES = new Set(['block', 'server', 'db', 'person', 'robot', 'doc', 'cloud', 'gpu', 'stack', 'queue', 'wall', 'ball', 'lock', 'shield', 'phone', 'laptop', 'card', 'plot', 'matrix', 'tokens', 'bars', 'table', 'net', 'text', 'meter', 'heat']);
const BANNED = [/—/, /–/, /\bdelve\b/i, /\bin today's\b/i, /it'?s (important|worth) (to note|noting)/i, /\blet'?s dive\b/i, /\bgame[- ]changer\b/i, /\brevolutioni[sz]e/i, /\bseamless(ly)?\b/i, /\bunlock(s|ing)? the\b/i, /\bembark\b/i, /\bin the realm of\b/i, /\btapestry\b/i, /\bplaceholder\b/i, /\blorem\b/i, /\bTODO\b/, /\bTBD\b/, /\bcutting[- ]edge\b/i, /\bharness the power\b/i, /\bnavigate the complexities\b/i, /\bever-evolving\b/i, /\bdive deep\b/i, /\bsupercharge/i];
const { resolveScenes } = await import(new URL('src/engine/player.js', root));
const { BLOCK } = await import(new URL('src/engine/shapes.js', root));
const PLOT_NEED = { curve: ['d'], path: ['d'], area: ['d'], rect: ['from', 'to'], line: ['from', 'to'], hline: ['v'], vline: ['v'], vec: ['to'], pt: ['at'], pts: ['d'], text: ['at', 't'], arc: [] };
const ISO_ALL = new Set(['block', 'server', 'db', 'person', 'robot', 'doc', 'cloud', 'gpu', 'stack', 'queue', 'wall', 'ball', 'lock', 'shield', 'phone', 'laptop']);
const { C: MARKC } = await import(new URL('src/engine/shapes.js', root));
const MARK = new Set(Object.keys(MARKC));
const TONES = new Set(['paper', 'green', 'red', 'violet', 'amber', 'blue', 'dark', 'sand']);
const ISO_COLOR = new Set(['block', 'server', 'db', 'person', 'robot', 'cloud', 'gpu', 'queue', 'wall', 'stack']);
const errors = [], warnings = [];
// Duplicate keys in the reference registry silently overwrite each other, so treat them as errors.
{ const seen = new Set(); for (const m of readFileSync(new URL('src/content/refs.js', root), 'utf8').matchAll(/^  '([^']+)': r\(/gm)) { if (seen.has(m[1])) errors.push(`refs.js: duplicate key ${m[1]}`); seen.add(m[1]); } }
// Checks that every diagram reference resolves: entity colours, stack layers, link endpoints, packet routes, note and pulse targets.
function checkScenes(l) {
  let scenes; try { scenes = resolveScenes(l.steps); } catch (e) { errors.push(`${l.id}: scenes failed to resolve: ${e.message}`); return; }
  l.steps.forEach((st, i) => {
    const sc = scenes[i]; const where = `${l.id}: step ${i + 1}`;
    for (const [id, e] of Object.entries(sc.ents)) {
      if (ISO_COLOR.has(e.type) && e.color && !BLOCK[e.color]) errors.push(`${where} entity ${id} colour "${e.color}" is not a block palette name`);
      if (e.type === 'stack' && !Array.isArray(e.layers)) errors.push(`${where} entity ${id} stack layers must be an array`);
      if ([e.x, e.y].some(v => v !== undefined && !Number.isFinite(v))) errors.push(`${where} entity ${id} has a non-numeric position`);
      if (e.type === 'stack' && !Array.isArray(e.layers)) errors.push(`${where} entity ${id} stack needs a layers array`);
      if (ISO_ALL.has(e.type) && e.type !== 'ball' && e.c !== undefined) errors.push(`${where} entity ${id} uses c: on an iso object (use color:)`);
      if (e.type === 'plot') for (const it of Object.values(e.items || {})) { if (!it) continue; const need = PLOT_NEED[it.k]; if (!need) errors.push(`${where} plot ${id} has unknown item kind "${it.k}"`); else for (const f of need) if (it[f] === undefined) errors.push(`${where} plot ${id} item ${it.k} is missing "${f}"`); }
      if (e.tone && !TONES.has(e.tone)) errors.push(`${where} entity ${id} tone "${e.tone}" is not a panel tone`);
      if (!ISO_ALL.has(e.type)) { const walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'c' && typeof v === 'string' && !MARK.has(v) && !/^(#|var\()/.test(v)) errors.push(`${where} entity ${id} mark colour "${v}" is not a palette key`); else walk(v); } }; walk(e); }
    }
    for (const [id, lk] of Object.entries(st.scene?.links || {})) if (lk && (!sc.ents[lk.from] || !sc.ents[lk.to])) errors.push(`${where} link ${id} points at a missing entity`);
    for (const [id, lk] of Object.entries(st.scene?.links || {})) if (lk?.curve != null && Math.abs(lk.curve) > 1) errors.push(`${where} link ${id} curve ${lk.curve} is out of range (use -1 to 1)`);
    const ents = { ...sc.ents }, links = { ...sc.links };
    const walkEv = evs => { for (const ev of evs || []) {
      if (ev.par) { walkEv(ev.par); continue; }
      if (ev.p) for (const r of [].concat(ev.p)) if (!links[r]) errors.push(`${where} packet route uses missing link ${r}`);
      if (ev.note && !ents[ev.note]) errors.push(`${where} note targets missing entity ${ev.note}`);
      if (ev.pulse && !ents[ev.pulse]) errors.push(`${where} pulse targets missing entity ${ev.pulse}`);
      for (const [id, p] of Object.entries(ev.set || {})) { if (p === null) delete ents[id]; else { if (!ents[id] && !p.type) errors.push(`${where} set changes unknown entity ${id}`); ents[id] = { ...(ents[id] || {}), ...p }; } }
      for (const [id, lk] of Object.entries(ev.link || {})) { if (lk === null) delete links[id]; else links[id] = lk; }
    } };
    walkEv(st.events);
    for (const f of st.scene?.flows || []) for (const r of f.route || []) if (!sc.links[r]) errors.push(`${where} flow uses missing link ${r}`);
  });
}
const topics = PHASES.flatMap(p => p.categories.flatMap(c => c.topics.map(t => ({ ...t, cat: c.id }))));
const lessons = new Map();
const contentDir = new URL('src/content/', root);
for (const p of readdirSync(contentDir, { withFileTypes: true })) {
  if (!p.isDirectory()) continue;
  for (const f of readdirSync(new URL(`${p.name}/`, contentDir))) {
    if (!f.endsWith('.js')) continue;
    const catId = f.replace('.js', '');
    const filePath = new URL(`${p.name}/${f}`, contentDir).pathname;
    const { warnings: w = [] } = await transform(readFileSync(filePath, 'utf8'), { loader: 'js', sourcefile: filePath, logLevel: 'silent' });
    for (const x of w) errors.push(`${p.name}/${f}:${x.location?.line}: ${x.text}`);
    const mod = await import(pathToFileURL(filePath).href);
    for (const l of mod.default || []) {
      if (lessons.has(l.id)) errors.push(`${l.id}: defined twice`);
      lessons.set(l.id, { ...l, _file: `${p.name}/${f}`, _cat: catId });
    }
  }
}
const textOf = l => JSON.stringify([l.summary, l.goals, l.what, l.why, l.analogy, l.steps.map(s => [s.title, s.body, s.callout, s.changes]), l.examples, l.details, l.myths, l.recap, l.quiz, l.code]);
const sceneHashes = new Map();
const req = (l, k, test, msg) => { if (!test) errors.push(`${l.id}: ${msg || `missing ${k}`}`); };
let missing = 0;
for (const t of topics) {
  const l = lessons.get(t.id);
  if (!l) { missing++; errors.push(`${t.id}: no lesson for syllabus topic "${t.title}"`); continue; }
  if (l._cat !== t.cat) errors.push(`${t.id}: lesson is in ${l._file} but belongs to ${t.cat}`);
  req(l, 'summary', l.summary && l.summary.length > 20);
  req(l, 'minutes', Number.isInteger(l.minutes));
  req(l, 'level', ['Beginner', 'Intermediate', 'Advanced'].includes(l.level), 'level must be Beginner, Intermediate or Advanced');
  req(l, 'goals', Array.isArray(l.goals) && l.goals.length >= 3, 'needs at least 3 goals');
  req(l, 'what', l.what && l.what.length > 120, 'what is too short');
  req(l, 'why', l.why && l.why.length > 100, 'why is too short');
  req(l, 'analogy', l.analogy && l.analogy.length > 60, 'analogy is missing or too short');
  req(l, 'code', [].concat(l.code || []).length > 0 && [].concat(l.code).every(c => c && c.lang && typeof c.src === 'string' && c.src.trim().split('\n').length >= 3), 'needs a code sample with lang and at least 3 lines');
  req(l, 'refs', Array.isArray(l.refs) && l.refs.length >= 1, 'needs at least 1 reference');
  req(l, 'steps', Array.isArray(l.steps) && l.steps.length >= 4 && l.steps.length <= 8, 'needs 4 to 8 animation steps');
  req(l, 'examples', Array.isArray(l.examples) && l.examples.length >= 2, 'needs at least 2 practical examples');
  req(l, 'details', Array.isArray(l.details) && l.details.length >= 2, 'needs at least 2 details');
  req(l, 'myths', Array.isArray(l.myths) && l.myths.length >= 1, 'needs at least 1 misconception');
  req(l, 'recap', Array.isArray(l.recap) && l.recap.length >= 2, 'needs a recap');
  req(l, 'quiz', Array.isArray(l.quiz) && l.quiz.length >= 2 && l.quiz.length <= 3, 'needs 2 or 3 quiz questions');
  for (const [i, q] of (l.quiz || []).entries()) {
    if (!q.q || !Array.isArray(q.options) || q.options.length < 3 || q.options.length > 4) errors.push(`${l.id}: quiz ${i + 1} needs 3 or 4 options`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options || []).length) errors.push(`${l.id}: quiz ${i + 1} answer index out of range`);
    if (!q.explain || q.explain.length < 40) errors.push(`${l.id}: quiz ${i + 1} explanation too short`);
  }
  for (const r of l.refs || []) if (typeof r === 'string' && !REFS[r]) errors.push(`${l.id}: unknown reference key "${r}"`);
  if (!(l.refs || []).length) warnings.push(`${l.id}: no further reading`);
  const live = {};   // cumulative entities, merged the same way the player does
  for (const [i, s] of (l.steps || []).entries()) {
    if (!s.title || !s.body || s.body.length < 60) errors.push(`${l.id}: step ${i + 1} needs a title and a real explanation`);
    for (const [id, e] of Object.entries(s.scene?.ents || {})) {
      if (e === null) { delete live[id]; continue; }
      const m = e.type || e.replace || !live[id] ? e : { ...live[id], ...e };
      live[id] = m;
      if (!TYPES.has(m.type)) errors.push(`${l.id}: step ${i + 1} entity ${id} has unknown type ${m.type}`);
    }
  }
  checkScenes(l);
  if (!Object.keys(l.steps?.[0]?.scene?.ents || {}).length) errors.push(`${l.id}: first step has an empty scene`);
  const txt = textOf(l);
  for (const re of BANNED) if (re.test(txt)) errors.push(`${l.id}: banned text ${re}`);
  const h = createHash('sha1').update(JSON.stringify(l.steps.map(s => [s.scene, s.events]))).digest('hex');
  if (sceneHashes.has(h)) errors.push(`${l.id}: identical diagram to ${sceneHashes.get(h)}`); else sceneHashes.set(h, l.id);
}
for (const id of lessons.keys()) if (!topics.some(t => t.id === id)) errors.push(`${id}: lesson does not match any syllabus topic`);
const total = topics.length, have = total - missing;
console.log(`Syllabus topics: ${total}. Lessons found: ${have}. Errors: ${errors.length}. Warnings: ${warnings.length}.`);
if (process.argv.includes('--warn')) for (const w of warnings) console.log('warn', w);
if (errors.length) { errors.sort((a, b) => a.includes('no lesson for') - b.includes('no lesson for')); for (const e of errors.slice(0, 80)) console.error('error', e); if (errors.length > 80) console.error(`...and ${errors.length - 80} more`); process.exit(1); }

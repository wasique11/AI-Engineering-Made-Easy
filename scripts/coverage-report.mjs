// Writes docs/CURRICULUM_COVERAGE.md tables: one row per syllabus topic with its lesson stats.
// Usage: node scripts/coverage-report.mjs [--out docs/coverage-table.md]
import { readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const root = new URL('..', import.meta.url);
const { PHASES } = await import(new URL('src/curriculum/syllabus.js', root));
const lessons = new Map();
const contentDir = new URL('src/content/', root);
for (const d of readdirSync(contentDir, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  for (const f of readdirSync(new URL(`${d.name}/`, contentDir))) {
    if (!f.endsWith('.js')) continue;
    const mod = await import(pathToFileURL(new URL(`${d.name}/${f}`, contentDir).pathname).href);
    for (const l of mod.default || []) lessons.set(l.id, l);
  }
}
const outArg = process.argv.indexOf('--out');
const out = outArg > -1 ? process.argv[outArg + 1] : null;
let total = 0, covered = 0, evolving = 0, steps = 0, quiz = 0, refs = 0, longest = 0;
const lines = [];
for (const p of PHASES) {
  const pt = p.categories.reduce((n, c) => n + c.topics.length, 0);
  const pc = p.categories.reduce((n, c) => n + c.topics.filter(t => lessons.has(t.id)).length, 0);
  lines.push(`\n### Phase ${p.n}: ${p.title} (${pc} of ${pt})\n`);
  lines.push('| Section | Topic | Lesson route | Steps | Quiz | Refs | Status |', '|---|---|---|---|---|---|---|');
  for (const c of p.categories) for (const t of c.topics) {
    total++;
    const l = lessons.get(t.id);
    if (!l) { lines.push(`| ${c.n}. ${c.title} | ${t.title} | missing | | | | missing |`); continue; }
    covered++; steps += l.steps.length; quiz += l.quiz.length; refs += l.refs.length;
    for (const q of l.quiz) { const lens = q.options.map(o => o.length); if (lens[q.answer] === Math.max(...lens) && lens.filter(x => x === lens[q.answer]).length === 1) longest++; }
    if (l.status === 'evolving') evolving++;
    lines.push(`| ${c.n}. ${c.title} | ${t.title.replace(/\|/g, '\\|')} | \`/lesson/${l.id}\` | ${l.steps.length} | ${l.quiz.length} | ${l.refs.length} | ${l.status === 'evolving' ? 'evolving' : 'stable'} |`);
  }
}
const summary = [`Topics in syllabus: ${total}`, `Lessons written: ${covered}`, `Missing: ${total - covered}`, `Marked evolving: ${evolving}`, `Animation steps: ${steps}`, `Quiz questions: ${quiz}`, `Reference citations: ${refs}`, `Quiz questions whose correct option is the single longest: ${longest} of ${quiz}`];
console.log(summary.join('\n'));
if (out) writeFileSync(out, `${summary.map(s => `- ${s}`).join('\n')}\n${lines.join('\n')}\n`);
process.exit(covered === total ? 0 : 1);

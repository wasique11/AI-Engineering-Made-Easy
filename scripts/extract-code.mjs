// Writes every lesson code sample to a folder (one file per sample) so they can be run or linted.
// Usage: node scripts/extract-code.mjs <out-dir>
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const out = process.argv[2];
if (!out) { console.error('usage: node scripts/extract-code.mjs <out-dir>'); process.exit(2); }
mkdirSync(out, { recursive: true });
const EXT = { python: 'py', bash: 'sh', yaml: 'yaml', sql: 'sql', dockerfile: 'Dockerfile' };
const contentDir = new URL('../src/content/', import.meta.url);
let n = 0;
for (const d of readdirSync(contentDir, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  for (const f of readdirSync(new URL(`${d.name}/`, contentDir))) {
    const mod = await import(pathToFileURL(new URL(`${d.name}/${f}`, contentDir).pathname).href);
    for (const l of mod.default || []) [].concat(l.code || []).forEach((c, k) => {
      writeFileSync(`${out}/${l.id}__${k}.${EXT[c.lang] || 'txt'}`, c.src.replace(/^\n/, '')); n++;
    });
  }
}
console.log(`wrote ${n} samples to ${out}`);

// Checks every reference URL that a lesson cites.
// Usage: node scripts/check-links.mjs [--json out.json]
// Each URL is requested with curl (so HTTPS proxies and corporate CA bundles configured for curl apply),
// following redirects. Results: ok (2xx/3xx), broken (4xx/5xx), unreachable (DNS, TLS, timeout or a proxy refusal).
// Unreachable is not the same as broken: it means this machine could not test the link.
import { readdirSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
const root = new URL('..', import.meta.url);
const { REFS } = await import(new URL('src/content/refs.js', root));

const used = new Map();
for (const dir of readdirSync(new URL('src/content', root)).filter(d => /^p\d+$/.test(d)).sort()) {
  for (const f of readdirSync(new URL(`src/content/${dir}`, root)).filter(f => f.endsWith('.js'))) {
    const { default: lessons } = await import(new URL(`src/content/${dir}/${f}`, root));
    for (const l of lessons) for (const k of l.refs || []) {
      if (!REFS[k]) { console.error(`unknown ref ${k} in ${l.id}`); process.exitCode = 1; continue; }
      if (!used.has(k)) used.set(k, []);
      used.get(k).push(l.id);
    }
  }
}

async function check(url) {
  try {
    const { stdout } = await run('curl', ['-s', '-o', '/dev/null', '-L', '--max-time', '25', '-A', 'Mozilla/5.0 (link check)',
      '-w', '%{http_code} %{http_connect}', url]);
    const [code, connect] = stdout.trim().split(' ').map(Number);
    if (connect >= 400) return { status: 'unreachable', detail: `proxy CONNECT ${connect}` };
    if (code >= 200 && code < 400) return { status: 'ok', detail: String(code) };
    if ([401, 403, 429].includes(code)) return { status: 'unreachable', detail: `site refused automated check (${code})` };
    if (code === 0) return { status: 'unreachable', detail: 'no response' };
    return { status: 'broken', detail: String(code) };
  } catch (e) {
    const out = (e.stdout || '').trim().split(' ').map(Number);
    if (out[1] >= 400) return { status: 'unreachable', detail: `proxy CONNECT ${out[1]}` };
    return { status: 'unreachable', detail: `curl exit ${e.code}` };
  }
}

const keys = [...used.keys()].sort();
const results = {};
let i = 0;
async function worker() { while (i < keys.length) { const k = keys[i++]; results[k] = { url: REFS[k].u, lessons: used.get(k).length, ...(await check(REFS[k].u)) }; } }
await Promise.all(Array.from({ length: 12 }, worker));

const by = s => keys.filter(k => results[k].status === s);
console.log(`references cited: ${keys.length}; ok ${by('ok').length}; broken ${by('broken').length}; unreachable from here ${by('unreachable').length}`);
for (const k of by('broken')) console.log(`BROKEN ${results[k].detail} ${k} ${results[k].url}`);
const hosts = {};
for (const k of by('unreachable')) { const h = new URL(results[k].url).host; hosts[h] = (hosts[h] || 0) + 1; }
if (Object.keys(hosts).length) console.log('unreachable hosts:', Object.entries(hosts).sort((a, b) => b[1] - a[1]).map(([h, n]) => `${h} (${n})`).join(', '));
const j = process.argv.indexOf('--json');
if (j > 0) writeFileSync(process.argv[j + 1], JSON.stringify(results, null, 1));
if (by('broken').length) process.exitCode = 1;

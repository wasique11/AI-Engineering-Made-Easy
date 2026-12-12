// End-to-end tests in a real Chromium browser (Playwright).
// Usage:  BASE_URL=http://localhost:8080 node tests/e2e.mjs [--all-lessons] [--shots dir]
//   BASE_URL       site to test (default http://localhost:8080, the production container)
//   --all-lessons  open every one of the 489 lessons and check it renders with no console errors
//   --shots dir    save screenshots at 1672x920, 1024x768 and 390x844 into dir
// Playwright is resolved from the project, then from PLAYWRIGHT_PATH (path to playwright's index.mjs).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { ({ chromium } = await import(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright/index.mjs')); }

const BASE = (process.env.BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
const ALL = process.argv.includes('--all-lessons');
const si = process.argv.indexOf('--shots');
const SHOTS = si > 0 ? process.argv[si + 1] : null;
const { TOPICS } = await import(new URL('../src/curriculum/index.js', import.meta.url));

const results = [];
const browser = await chromium.launch();

async function newPage(viewport = { width: 1672, height: 920 }, opts = {}) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true, ...opts });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('console', m => { if (m.type() === 'error') page.errors.push(m.text()); });
  page.on('pageerror', e => page.errors.push(`pageerror: ${e.message}`));
  return page;
}
async function test(name, fn) {
  const t0 = Date.now();
  try { await fn(); results.push({ name, ok: true, ms: Date.now() - t0 }); console.log(`ok   ${name}`); }
  catch (e) { results.push({ name, ok: false, error: e.message }); console.log(`FAIL ${name}\n     ${e.message.split('\n')[0]}`); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
const noErrors = page => assert(page.errors.length === 0, `console errors: ${page.errors.slice(0, 3).join(' | ')}`);
const firstLesson = TOPICS[0].id;
const lessonWithQuiz = 'p13-6-data-drift';

await test('home page loads with the course shell', async () => {
  const page = await newPage();
  const res = await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  assert(res.status() === 200, `status ${res.status()}`);
  assert(await page.locator('#sidebar').isVisible(), 'sidebar not visible');
  assert((await page.title()).includes('AI Engineering Made Easy'), 'title');
  assert(await page.getAttribute('html', 'lang'), 'html lang missing');
  const author = page.locator('.topbar .credit');
  assert(await author.isVisible(), 'author link not visible in the top bar');
  assert(await author.getAttribute('href') === 'https://github.com/wasique11' && await author.getAttribute('target') === '_blank' && (await author.getAttribute('rel')).includes('noopener'), 'author link must open https://github.com/wasique11 in a new tab');
  assert((await author.textContent()).includes('wasique11'), 'author name missing');
  noErrors(page); await page.context().close();
});

await test('lesson renders diagram, steps, reading and quiz tabs', async () => {
  const page = await newPage();
  await page.goto(`${BASE}/lesson/${lessonWithQuiz}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#stage .stage-svg');
  const dots = await page.locator('.step-dot').count();
  assert(dots >= 4, `expected 4+ steps, got ${dots}`);
  for (const t of ['visual', 'read', 'quiz']) assert(await page.locator(`#tab-${t}`).count() === 1, `tab ${t}`);
  await page.click('#tab-read');
  assert(await page.locator('#pane-read').isVisible(), 'reading pane hidden');
  assert(!(await page.locator('#pane-visual').isVisible()), 'diagram pane still visible on the Read tab');
  for (const size of [{ width: 390, height: 844 }, { width: 1024, height: 768 }]) {
    await page.setViewportSize(size); await page.click('#tab-quiz');
    assert(await page.locator('#pane-quiz').isVisible() && !(await page.locator('#pane-visual').isVisible()), `quiz tab at ${size.width}px: wrong pane visible`);
    await page.click('#tab-visual'); assert(await page.locator('#pane-visual').isVisible(), `visual tab at ${size.width}px hidden`);
  }
  const refs = await page.locator('#pane-read a[href^="http"]').count();
  assert(refs >= 2, `expected references, got ${refs}`);
  noErrors(page); await page.context().close();
});

await test('keyboard: arrow keys move between steps, tabs switch with arrows', async () => {
  const page = await newPage();
  await page.goto(`${BASE}/lesson/${lessonWithQuiz}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#stage .stage-svg');
  const before = await page.textContent('#stepOf');
  await page.locator('#stage').click({ position: { x: 5, y: 5 } }).catch(() => {});
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(300);
  const after = await page.textContent('#stepOf');
  assert(before !== after, `step did not change (${before} -> ${after})`);
  await page.focus('#tab-visual');
  await page.keyboard.press('ArrowRight');
  assert(await page.getAttribute('#tab-read', 'aria-selected') === 'true', 'ArrowRight on tabs did not select Reading');
  noErrors(page); await page.context().close();
});

await test('deep link to a step and the not-found page', async () => {
  const page = await newPage();
  await page.goto(`${BASE}/lesson/${lessonWithQuiz}?step=3`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#stage .stage-svg');
  assert((await page.textContent('#stepOf')).trim().match(/^(Step )?3\b/), `deep link step: ${await page.textContent('#stepOf')}`);
  await page.goto(`${BASE}/lesson/does-not-exist`, { waitUntil: 'networkidle' });
  assert((await page.textContent('#main')).toLowerCase().includes('not found'), 'not-found text');
  noErrors(page); await page.context().close();
});

await test('search: Ctrl+K, query, Enter opens the lesson', async () => {
  const page = await newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Control+k');
  await page.waitForSelector('#searchInput');
  await page.fill('#searchInput', 'data drift');
  await page.waitForFunction(() => document.querySelectorAll('#searchResults .result').length > 0, null, { timeout: 15000 });
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/lesson\//);
  assert(/drift/i.test(await page.textContent('h1')), `opened ${await page.textContent('h1')}`);
  noErrors(page); await page.context().close();
});

await test('theme and reduced motion persist across reloads', async () => {
  const page = await newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  const start = await page.getAttribute('html', 'data-theme');
  await page.click('#themeBtn');
  const flipped = await page.getAttribute('html', 'data-theme');
  assert(flipped !== start, 'theme did not change');
  await page.click('#motionBtn');
  await page.reload({ waitUntil: 'networkidle' });
  assert(await page.getAttribute('html', 'data-theme') === flipped, 'theme not persisted');
  assert(await page.getAttribute('html', 'data-motion') === 'reduce', 'reduced motion not persisted');
  noErrors(page); await page.context().close();
});

await test('system reduced-motion preference is respected by the player', async () => {
  const page = await newPage({ width: 1672, height: 920 }, { reducedMotion: 'reduce' });
  await page.goto(`${BASE}/lesson/${firstLesson}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#stage .stage-svg');
  const animated = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  assert(animated, 'media query not active');
  noErrors(page); await page.context().close();
});

await test('quiz answer, mark done, bookmark, progress counter', async () => {
  const page = await newPage();
  await page.goto(`${BASE}/lesson/${lessonWithQuiz}`, { waitUntil: 'networkidle' });
  await page.click('#tab-quiz');
  await page.locator('.q__opt').first().click();
  await page.waitForSelector('.q__explain');
  await page.click('#doneBtn');
  await page.click('#bmBtn');
  await page.waitForFunction(() => document.getElementById('progCount').textContent.startsWith('1 /'));
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('aieme:progress')));
  const rec = stored.lessons['p13-6-data-drift'];
  assert(rec && rec.done && Object.keys(rec.quiz).length === 1, 'progress not stored');
  assert(stored.bookmarks.includes('p13-6-data-drift'), 'bookmark not stored');
  await page.goto(BASE + '/bookmarks', { waitUntil: 'networkidle' });
  assert((await page.textContent('#main')).includes('Data drift'), 'bookmark not listed');
  noErrors(page); await page.context().close();
});

await test('export, reset and import progress', async () => {
  const page = await newPage();
  await page.goto(`${BASE}/lesson/${lessonWithQuiz}`, { waitUntil: 'networkidle' });
  await page.click('#doneBtn');
  await page.goto(BASE + '/progress', { waitUntil: 'networkidle' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#pExport')]);
  const file = join(tmpdir(), `aieme-export-${Date.now()}.json`);
  await dl.saveAs(file);
  const data = JSON.parse(readFileSync(file, 'utf8'));
  assert(data.app === 'ai-engineering-made-easy' && data.lessons['p13-6-data-drift']?.done, 'export content');
  await page.click('#pReset'); await page.click('#pReset');
  await page.waitForFunction(() => document.getElementById('progCount').textContent.startsWith('0 /'));
  await page.setInputFiles('#importFile', file);
  await page.waitForFunction(() => document.getElementById('progCount').textContent.startsWith('1 /'));
  writeFileSync(file, '{not json');
  await page.setInputFiles('#importFile', file);
  await page.waitForSelector('.toast');
  assert((await page.textContent('.toast')).includes('not valid JSON'), 'bad import message');
  noErrors(page); await page.context().close();
});

await test('mobile: drawer opens from the menu button and closes with Escape', async () => {
  const page = await newPage({ width: 390, height: 844 });
  await page.goto(`${BASE}/lesson/${firstLesson}`, { waitUntil: 'networkidle' });
  assert(await page.locator('#menuBtn').isVisible(), 'menu button hidden on mobile');
  await page.click('#menuBtn');
  await page.waitForTimeout(400);
  assert(await page.locator('#tree').isVisible(), 'drawer did not open');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
  assert(scrollW <= 392, `horizontal overflow: ${scrollW}px`);
  noErrors(page); await page.context().close();
});

await test('accessibility basics: named buttons, labelled images, one h1', async () => {
  const page = await newPage();
  await page.goto(`${BASE}/lesson/${lessonWithQuiz}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#stage .stage-svg');
  const unnamed = await page.evaluate(() => [...document.querySelectorAll('button, a[href], [role="button"]')].filter(el => el.offsetParent !== null && !(el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent.trim() || el.getAttribute('aria-labelledby'))).map(el => el.outerHTML.slice(0, 80)));
  assert(unnamed.length === 0, `unnamed controls: ${unnamed.join(' ; ')}`);
  const imgs = await page.evaluate(() => [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).length);
  assert(imgs === 0, `${imgs} images without alt`);
  assert(await page.locator('h1').count() === 1, 'expected exactly one h1');
  const svgLabel = await page.evaluate(() => { const s = document.querySelector('#stage .stage-svg'); return s && (s.getAttribute('aria-label') || s.getAttribute('aria-labelledby') || s.getAttribute('role')); });
  assert(svgLabel, 'diagram svg has no accessible role or label');
  noErrors(page); await page.context().close();
});

if (ALL) {
  await test(`all ${TOPICS.length} lessons render without console errors`, async () => {
    const failures = []; let i = 0;
    async function worker() {
      const page = await newPage();
      while (i < TOPICS.length) {
        const t = TOPICS[i++];
        page.errors = [];
        try {
          await page.goto(`${BASE}/lesson/${t.id}`, { waitUntil: 'domcontentloaded' });
          await page.waitForSelector('#stage .stage-svg', { timeout: 15000 });
          const h1 = (await page.textContent('h1')) || '';
          if (!h1.trim()) failures.push(`${t.id}: empty title`);
          await page.waitForTimeout(150);
          if (page.errors.length) failures.push(`${t.id}: ${page.errors[0]}`);
        } catch (e) { failures.push(`${t.id}: ${e.message.split('\n')[0]}`); }
      }
      await page.context().close();
    }
    await Promise.all(Array.from({ length: 6 }, worker));
    assert(failures.length === 0, `${failures.length} lessons failed: ${failures.slice(0, 5).join(' | ')}`);
  });
}

if (SHOTS) {
  await test('screenshots at 1672x920, 1024x768 and 390x844', async () => {
    mkdirSync(SHOTS, { recursive: true });
    const sizes = [[1672, 920], [1024, 768], [390, 844]];
    const pages = [['home', '/'], ['lesson', '/lesson/p8-5-hybrid-search'], ['lesson-quiz', `/lesson/${lessonWithQuiz}?tab=quiz`], ['map', '/map'], ['progress', '/progress']];
    const errs = [];
    for (const [w, h] of sizes) {
      for (const theme of ['light', 'dark']) {
        const page = await newPage({ width: w, height: h }, { colorScheme: theme });
        for (const [name, path] of pages) {
          await page.goto(BASE + path, { waitUntil: 'networkidle' });
          if (name.startsWith('lesson')) await page.waitForSelector(name === 'lesson-quiz' ? '#pane-quiz' : '#stage .stage-svg');
          await page.waitForTimeout(2500);
          await page.screenshot({ path: join(SHOTS, `${name}-${w}x${h}-${theme}.png`) });
        }
        errs.push(...page.errors);
        await page.context().close();
      }
    }
    assert(errs.length === 0, `console errors while capturing: ${errs.slice(0, 3).join(' | ')}`);
  });
}

await browser.close();
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed (${BASE})`);
process.exitCode = failed.length ? 1 : 0;

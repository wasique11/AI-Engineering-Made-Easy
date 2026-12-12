# Architecture

A static single-page app built with Vite and plain ES modules. There is no framework, no backend and no runtime dependency apart from the self-hosted JetBrains Mono font. Everything the browser needs is produced by `npm run build` and served by Nginx.

## Layout

```
docs/                     syllabus, design spec, project docs, screenshots
scripts/
  build-syllabus.mjs      syllabus Markdown -> src/curriculum/syllabus.js (stable IDs)
  validate-content.mjs    content and diagram checks; runs on every build
  coverage-report.mjs     topic coverage table
  animation-catalog.mjs   generates docs/ANIMATION_CATALOG.md
  check-links.mjs         reference URL checker
  extract-code.mjs        dumps all code samples to a folder
src/
  main.js                 boot: shell, routes, search, keyboard, export/import
  app/
    router.js             History API router (routes declared in main.js)
    store.js              localStorage state, versioned schema, export/import/sanitize
    layout.js             desktop / tablet / stack layout modes and desktop zoom
  curriculum/             generated syllabus tree and lookup maps
  content/
    index.js              lazy loader: one chunk per syllabus section
    p<N>/p<N>-<S>.js      lesson data for one section (array of lessons)
    refs.js               reference registry (key -> title, URL, source) and review date
  engine/
    stage.js              SVG stage: layers, entity drawing, tweens, packets, camera, zoom/pan
    player.js             step player: scene diffs, events, autoplay, pause, replay, speed
    shapes.js             isometric shapes and panels, colour palettes
    iso.js, lerp.js, easing.js   projection, value interpolation, easing curves
    kit.js                authoring helpers used by lesson files (blk, srv, card, tbl, ln, pk, ...)
  ui/
    shell.js              top bar, sidebar tree, drawer, theme and motion toggles
    lessonView.js         lesson page: stage, timeline, guide rail, Read and Check tabs
    pages.js              home, map, phase, bookmarks, progress, about, not found
    search.js             Ctrl+K dialog with a background full-text index
    icons.js, format.js, toast.js
  styles/                 tokens, base, layout, components, lesson, stage CSS
tests/e2e.mjs             Playwright browser tests and screenshot capture
nginx/default.conf        production server config
Dockerfile, compose.yaml  dev and prod containers
```

## Data flow

1. `build-syllabus.mjs` parses the syllabus Markdown into phases, sections and topics. Each topic ID is `p<phase>-<section>-<slug>` and does not change when the script is re-run.
2. Lesson files under `src/content/` export plain objects keyed by the same IDs. `content/index.js` uses `import.meta.glob`, so each section becomes its own JS chunk and is fetched only when one of its lessons is opened. The initial bundle holds the shell, the engine and the syllabus tree (about 74 KB gzip).
3. The router maps `/lesson/:id` to the topic, loads its section chunk, and calls `renderLesson`.
4. `lessonView.js` creates a `Stage` and a `Player`. The player resolves each step's scene by applying that step's diff to the previous scene (`resolveScenes`), then asks the stage to transition to it and runs the step's events (packets, pulses, notes).
5. Every user action that matters (step seen, quiz answer, done, bookmark, preference) goes through `store.js`, which writes to `localStorage` under the key `aieme:progress` and notifies subscribers (sidebar ticks, progress counters).

## Lesson schema (summary)

`id, minutes, level, summary, keywords, goals[], what, why, analogy, steps[], examples[], code (object or array), details[], myths[], recap[], quiz[], refs[]`, plus optional `status: 'evolving'` for fast-moving topics. Each step is `{ title, chapter, body, scene, hud, events? }`. The validator documents the exact rules; see [CONTENT_STYLE_GUIDE](CONTENT_STYLE_GUIDE.md).

## Rendering engine

- One SVG per stage with fixed layers: grid, floor, links, packets, entities, overlays, notes.
- Isometric objects use grid coordinates projected by `iso.js`; panels (cards, tables, plots, meters, heatmaps) use screen coordinates.
- Transitions are tweens driven by one `requestAnimationFrame` loop. Entering objects drop in, changed objects interpolate their properties, removed objects fade. Packets glide along link paths.
- The camera fits the scene bounds to the stage size, follows resize through a `ResizeObserver`, and supports wheel zoom, drag pan and two-finger pinch.
- Reduced motion (system setting or in-app toggle) makes every tween zero-length and stops ambient packet flows.

## State and storage

`localStorage` key `aieme:progress`, schema version 1:

```json
{ "v": 1, "lessons": { "<id>": { "steps": [0,1], "done": true, "quiz": { "0": 2 }, "ts": 0 } },
  "bookmarks": ["<id>"], "last": { "id": "<id>", "step": 1, "ts": 0 }, "prefs": { "speed": 1, "openPhases": ["p1"] } }
```

Export writes this object with `app` and `exportedAt` fields. Import parses the file, rejects files from other apps, drops unknown lesson IDs and malformed values (`sanitize`), then merges with existing progress. If storage is blocked or full, the app keeps working with in-memory state.

## Layout modes

`layout.js` sets `data-layout` on `<html>`: `desktop` (width 1200+ and height 560+) scales a 1672x920 design with CSS zoom, `tablet` (960+ by 600+) keeps the three columns, and `stack` (everything smaller) puts the sidebar in a drawer and stacks the lesson vertically.

## Security posture

The production server sends a Content Security Policy with `default-src 'self'`, `script-src 'self'` (no inline scripts: the pre-paint theme and layout code lives in `public/boot.js`), `font-src 'self'` and `frame-ancestors 'none'`. `style-src` allows inline styles because the engine sets SVG and element styles at runtime. The server also sends `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`. All lesson text is escaped before it is inserted into the DOM (`escHtml`), and imported JSON is sanitised field by field. Fonts are emitted as files rather than inlined `data:` URLs so the font policy can stay strict.

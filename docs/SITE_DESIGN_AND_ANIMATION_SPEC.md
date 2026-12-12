# Site Design and Animation Spec

Look and layout of **Well-Kept Secrets** (WKS) plus the motion system of **Protocol Explorer** (PE), written so a coding agent can rebuild both without further explanation.

- WKS: https://well-kept-secrets.vercel.app/ (build `assets/index-BOXfxVzk.js`, `assets/index-6jFTgAKq.css`)
- PE: https://protocol-explorer-alpha.vercel.app/ (build `assets/index-CsSDR2OZ.js`, `assets/index-CZLM215n.css`)
- Both sites were inspected on 2026-12-09 by downloading their production HTML, CSS and JS bundles and taking screenshots at 1672 x 920. Every number below was read from those files unless it is marked **[derived]** (worked out from the code but not written literally) or **[unverified]** (not checked).
- Both sites are by the same designer (Dilum Sanjaya). Copy the design system and the motion behavior, but use your own name, logo, wording, illustrations and credit link. Do not reuse their brand, text or character art.

How to use this file: paste the whole file into the coding agent, or paste section 13 (the ready-made prompt) plus whichever sections the task needs.

---

## 1. What the reference sites are

| | WKS | PE |
|---|---|---|
| Purpose | Step-by-step security course; each lesson is an animated isometric diagram you step through | Protocol lessons; packets glide across a network diagram, decoded byte by byte |
| Stack | Vanilla JS modules built with Vite (`src/main.js`, `vite.config.js`), no framework, one SVG stage | Vanilla JS built with Vite, no framework, SVG stage |
| Font | JetBrains Mono variable (weights 100 to 800), self-hosted woff2, `font-display: swap` | Noto Sans Mono variable (400 to 800), self-hosted woff2 |
| Look | Warm paper, ink outlines, offset "pop" shadows, pastel isometric blocks | Cool white and navy, square corners, flat blue isometric line art |
| Theme | Light "Paper" default, dark "Midnight" via `html[data-theme=dark]`, stored in `localStorage['wks:scheme']` | Light or dark by system, override in `localStorage['protocol-explorer:theme']` |

The target site = WKS visuals everywhere + PE packet motion, camera moves and step player inside the WKS stage.

---

## 2. Page skeleton (WKS desktop)

Design canvas is **1672 x 920 CSS px**. Screenshot reference: `reference-wks.png` next to this file.

```
.window (grid: rows 54px | 1fr, 100vw x 100vh, overflow hidden)
 ├─ header.topbar (54px)
 │   [menu-btn (non-desktop only)] [brand: lock logo 30px + name 19px/800]
 │   nav.nav (Learn* | Challenges | Sandbox | Case Files)   *active = green pop button
 │   [search button 330x34, "Search lessons & concepts…", kbd Ctrl K]
 │   [language button EN ▾] [theme button 34x34] [credit: 28px black X tile + "designed by / @handle"]
 └─ .body (grid: 296px | minmax(0,1fr) | 376px)
     ├─ aside.sidebar      : "Course  80 lessons" root, collapsible module tree, Progress card at bottom
     ├─ main.sheet         : lesson head (crumb, title 30px/800, subtitle, tags), stage card, timeline card
     └─ aside.rail         : guide card (step text, Back / Next) + goals card ("You'll learn" checklist)
```

Body text runs inside cards. The center column holds the stage (the animated SVG) with a HUD row of metric chips at top left, tool buttons (Fit, Replay, Pause) at top right and a legend row at the bottom. Under the stage is the step timeline (numbered dots joined by a rail).

---

## 3. Design tokens (exact, from the WKS stylesheet)

Paste this block as `tokens.css`. Names such as `--c-fbf7f1` are the build's own names: the hex in the name is the light value, and dark mode overrides it. `--a-N` are alpha colors. Keep the names so the component rules in section 5 work unchanged.

```css
:root {
  --paper:#f4ebe0;
  --paper-2:#f7efe4;
  --sheet:#f9f2e8;
  --card:#f8f0e6;
  --card-2:#f6eee3;
  --line:#ddd3c5;
  --line-soft:#e6ddd0;
  --line-strong:#c6bbac;
  --edge:#46413b;
  --ink:#1d1b18;
  --ink-2:#34302b;
  --muted:#6f6961;
  --muted-2:#8b847a;
  --green:#cfe3b2;
  --green-2:#b2d491;
  --green-3:#7fc278;
  --green-tile:#e8efd9;
  --green-tile-line:#c9d6b3;
  --violet:#e7ddf5;
  --violet-tile:#ebe3f1;
  --violet-tile-line:#d5c8e2;
  --orange:#fcdcbd;
  --mint:#dff0de;
  --rust:#d0683a;
  --rust-2:#d97a4f;
  --pop-shadow:1.5px 2.5px 0 var(--drop);
  --card-shadow:inset 0 1px 0 var(--a-27), 0 1px 0 var(--a-28), 0 10px 22px -16px var(--a-29);
  --radius:12px;
  --font:"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  color-scheme:light;
  --drop:var(--ink);
  --drop-2:var(--ink-2);
  --c-12240f:#12240f;
  --c-1c7d92:#1c7d92;
  --c-1d7066:#1d7066;
  --c-1f3b1c:#1f3b1c;
  --c-1f63a0:#1f63a0;
  --c-24521c:#24521c;
  --c-2a7a3d:#2a7a3d;
  --c-2a9d8f:#2a9d8f;
  --c-2aa9c4:#2aa9c4;
  --c-2f86ce:#2f86ce;
  --c-2f8a43:#2f8a43;
  --c-3a449f:#3a449f;
  --c-3f8f4e:#3f8f4e;
  --c-3fa456:#3fa456;
  --c-434e61:#434e61;
  --c-4caf50:#4caf50;
  --c-5562d6:#5562d6;
  --c-5a43a6:#5a43a6;
  --c-5c564e:#5c564e;
  --c-5d564e:#5d564e;
  --c-5f584f:#5f584f;
  --c-5fae57:#5fae57;
  --c-626d26:#626d26;
  --c-64728a:#64728a;
  --c-6d4a0c:#6d4a0c;
  --c-713a71:#713a71;
  --c-7c63d0:#7c63d0;
  --c-7d241d:#7d241d;
  --c-8c9a3c:#8c9a3c;
  --c-8f2a22:#8f2a22;
  --c-8f8478:#8f8478;
  --c-8f877c:#8f877c;
  --c-8f887e:#8f887e;
  --c-9a9286:#9a9286;
  --c-9b4f9a:#9b4f9a;
  --c-a2302d:#a2302d;
  --c-a4824e:#a4824e;
  --c-a5650c:#a5650c;
  --c-a69d91:#a69d91;
  --c-a6d38b:#a6d38b;
  --c-a83a58:#a83a58;
  --c-a87a17:#a87a17;
  --c-b0a698:#b0a698;
  --c-b6ac9f:#b6ac9f;
  --c-b8602f:#b8602f;
  --c-b9b0a3:#b9b0a3;
  --c-bdb4a8:#bdb4a8;
  --c-bddb9e:#bddb9e;
  --c-c0392b:#c0392b;
  --c-c5bcb0:#c5bcb0;
  --c-cde6ba:#cde6ba;
  --c-d5b07a:#d5b07a;
  --c-d64541:#d64541;
  --c-d6e5f6:#d6e5f6;
  --c-d9577a:#d9577a;
  --c-dcefd2:#dcefd2;
  --c-e0a92e:#e0a92e;
  --c-e3ae3c:#e3ae3c;
  --c-e5534b:#e5534b;
  --c-e7efd9:#e7efd9;
  --c-e8834d:#e8834d;
  --c-e8a33a:#e8a33a;
  --c-ebbcb3:#ebbcb3;
  --c-eef3e2:#eef3e2;
  --c-f1e8db:#f1e8db;
  --c-f3eadd:#f3eadd;
  --c-f6cfc7:#f6cfc7;
  --c-f6e6c9:#f6e6c9;
  --c-f8d5cf:#f8d5cf;
  --c-faf3e9:#faf3e9;
  --c-fbe5bd:#fbe5bd;
  --c-fbebe7:#fbebe7;
  --c-fbf6ef:#fbf6ef;
  --c-fbf7f1:#fbf7f1;
  --c-fde3a7:#fde3a7;
  --c-ffffff:#fff;
  --a-1:#ffffff8c;
  --a-2:#ffffff59;
  --a-3:#ffffff47;
  --a-4:#fff0;
  --a-5:#fff9;
  --a-6:#503c2373;
  --a-7:#1d1b18e6;
  --a-8:#b2d491cc;
  --a-9:#faf5eeb3;
  --a-10:#ffffffb3;
  --a-11:#503c2314;
  --a-12:#fffcf7f2;
  --a-13:#fffc;
  --a-14:#503c230d;
  --a-15:#fbf7f1eb;
  --a-16:#7fc27800;
  --a-17:#7fc2788c;
  --a-18:#7fc2781f;
  --a-19:#b2d491a6;
  --a-20:#3a2c1c3d;
  --a-21:#3c281499;
  --a-22:#ffffff73;
  --a-23:#3c281473;
  --a-24:#3c28148c;
  --a-25:#1d1b1859;
  --a-26:#b2d491e6;
  --a-27:#ffffffa6;
  --a-28:#503c230f;
  --a-29:#503c2359;
}
:root[data-theme=dark] {
  color-scheme:dark;
  --paper:#111929;
  --paper-2:#131b2d;
  --sheet:#141e31;
  --card:#131d2f;
  --card-2:#121b2c;
  --line:#1b2841;
  --line-soft:#151f33;
  --line-strong:#293c63;
  --edge:#afb9ce;
  --ink:#dae1ef;
  --ink-2:#bdc9e2;
  --muted:#7e8fb0;
  --muted-2:#486bb1;
  --green:#3f4c2b;
  --green-2:#2e3b22;
  --green-3:#7fc278;
  --green-tile:#505c38;
  --green-tile-line:#3b422e;
  --violet:#493563;
  --violet-tile:#4f3e5c;
  --violet-tile-line:#41354e;
  --orange:#5a4531;
  --mint:#3c5c3a;
  --rust:#d0683a;
  --rust-2:#d97a4f;
  --drop:#050403;
  --drop-2:#0b0907;
  --c-12240f:#bde1b7;
  --c-1c7d92:#ade0eb;
  --c-1d7066:#aeeae3;
  --c-1f3b1c:#bddeba;
  --c-1f63a0:#1f63a0;
  --c-24521c:#bae5b3;
  --c-2a7a3d:#b3e5bf;
  --c-2a9d8f:#2a9d8f;
  --c-2aa9c4:#2aa9c4;
  --c-2f86ce:#2f86ce;
  --c-2f8a43:#2f8a43;
  --c-3a449f:#3a449f;
  --c-3f8f4e:#3f8f4e;
  --c-3fa456:#3fa456;
  --c-434e61:#c3cad5;
  --c-4caf50:#4caf50;
  --c-5562d6:#5562d6;
  --c-5a43a6:#5a43a6;
  --c-5c564e:#96a3be;
  --c-5d564e:#95a3be;
  --c-5f584f:#93a1bd;
  --c-5fae57:#5fae57;
  --c-626d26:#dde5b3;
  --c-64728a:#64728a;
  --c-6d4a0c:#ebd5ad;
  --c-713a71:#dcbcdc;
  --c-7c63d0:#7c63d0;
  --c-7d241d:#ebb2ad;
  --c-8c9a3c:#8c9a3c;
  --c-8f2a22:#ebb2ad;
  --c-8f8478:#486aaf;
  --c-8f877c:#4668ad;
  --c-8f887e:#4668ab;
  --c-9a9286:#405f9e;
  --c-9b4f9a:#9b4f9a;
  --c-a2302d:#a2302d;
  --c-a4824e:#a4824e;
  --c-a5650c:#ebd1ad;
  --c-a69d91:#3a568d;
  --c-a6d38b:#293820;
  --c-a83a58:#a83a58;
  --c-a87a17:#a87a17;
  --c-b0a698:#354e81;
  --c-b6ac9f:#314978;
  --c-b8602f:#b8602f;
  --c-b9b0a3:#2f4673;
  --c-bdb4a8:#2c426d;
  --c-bddb9e:#344226;
  --c-c0392b:#c0392b;
  --c-c5bcb0:#283b61;
  --c-cde6ba:#3c502d;
  --c-d5b07a:#d5b07a;
  --c-d64541:#d64541;
  --c-d6e5f6:#344961;
  --c-d9577a:#d9577a;
  --c-dcefd2:#415c33;
  --c-e0a92e:#e0a92e;
  --c-e3ae3c:#e3ae3c;
  --c-e5534b:#e5534b;
  --c-e7efd9:#4f5c38;
  --c-e8834d:#e8834d;
  --c-e8a33a:#e8a33a;
  --c-ebbcb3:#51312b;
  --c-eef3e2:#55603a;
  --c-f1e8db:#0f1624;
  --c-f3eadd:#101726;
  --c-f6cfc7:#5c3931;
  --c-f6e6c9:#5d4d32;
  --c-f8d5cf:#5f3a33;
  --c-faf3e9:#151f32;
  --c-fbe5bd:#5a4b30;
  --c-fbebe7:#694239;
  --c-fbf6ef:#162137;
  --c-fbf7f1:#172238;
  --c-fde3a7:#53472d;
  --c-ffffff:#1c2944;
  --a-1:#e2ecff08;
  --a-2:#e2ecff05;
  --a-3:#e2ecff04;
  --a-4:#e2ecff00;
  --a-5:#e2ecff09;
  --a-6:#000000cf;
  --a-7:#000000e6;
  --a-8:#689240a3;
  --a-9:#162036b3;
  --a-10:#e2ecff0b;
  --a-11:#00000025;
  --a-12:#1a263ff2;
  --a-13:#e2ecff0c;
  --a-14:#00000017;
  --a-15:#172238eb;
  --a-16:#7fc27800;
  --a-17:#7fc2788c;
  --a-18:#7fc2781f;
  --a-19:#68924085;
  --a-20:#0000006e;
  --a-21:#000000e6;
  --a-22:#e2ecff07;
  --a-23:#000000cf;
  --a-24:#000000e6;
  --a-25:#000000a1;
  --a-26:#689240b8;
  --a-27:#e2ecff0a;
  --a-28:#0000001c;
  --a-29:#000000a1;
}
```

Quick reference for the values used most:

| Role | Light | Dark |
|---|---|---|
| Page background `--paper` (also `theme-color`) | `#f4ebe0` | `#111929` |
| Card `--card` / recessed card `--paper-2` | `#f8f0e6` / `#f7efe4` | `#131d2f` / `#131b2d` |
| Center sheet `--sheet` | `#f9f2e8` | `#141e31` |
| Stage floor `--c-faf3e9` | `#faf3e9` | `#151f32` |
| Ink `--ink` / `--ink-2` | `#1d1b18` / `#34302b` | `#dae1ef` / `#bdc9e2` |
| Muted text `--muted` / `--muted-2` | `#6f6961` / `#8b847a` | `#7e8fb0` / `#486bb1` |
| Lines `--line` / `--line-soft` / `--line-strong` | `#ddd3c5` / `#e6ddd0` / `#c6bbac` | `#1b2841` / `#151f33` / `#293c63` |
| Primary accent `--green` (active button, current step) | `#cfe3b2` | `#3f4c2b` |
| Accent darker `--green-2` / `--green-3` | `#b2d491` / `#7fc278` | `#2e3b22` / `#7fc278` |
| Highlighter under words `--a-8` | `#b2d491cc` | `#689240a3` |
| Light button face `--c-fbf7f1` | `#fbf7f1` | `#172238` |
| Pop shadow `--pop-shadow` | `1.5px 2.5px 0 var(--drop)`, `--drop` = ink | `--drop: #050403` |
| Card shadow `--card-shadow` | `inset 0 1px 0 #ffffffa6, 0 1px 0 #503c230f, 0 10px 22px -16px #503c2359` | alpha values swap per block above |
| Radius `--radius` | `12px` (cards); buttons 8px; inputs 9px; sheet 14px | same |
| Status good / warn / bad | `#4caf50` / `#e8a33a` / `#e5534b` | same |

Diagram block colors (SVG gradients; top face runs `x1=0 y1=0 x2=.35 y2=1`, side faces vertical):

| Name | top[0] | top[1] | side[0] | side[1] |
|---|---|---|---|---|
| orange | `#fee6cc` | `#fcd4ad` | `#f9c697` | `#f3b47f` |
| green | `#e2f2d7` | `#d1e9c2` | `#c3e1b2` | `#b3d79f` |
| blue | `#dfebf9` | `#cde0f5` | `#bcd3ef` | `#a9c5e8` |
| yellow | `#fff3d6` | `#fee7b8` | `#fcdb9c` | `#f6cd82` |
| purple | `#f2eaf9` | `#e6dbf4` | `#d9cbef` | `#cbbae6` |
| red | `#fde6e2` | `#fbd6d0` | `#f7c4bc` | `#f0ada4` |
| slab (floor plates) | `#f7f0e7` | `#f0e7dc` | `#ece2d5` | `#e3d7c8` |
| store | `#f6f1fa` | `#ece4f4` | `#e2d8ee` | `#d6c9e6` |

Diagram outline ink `#211e1b`; darker ink `#1c1a17`. Muted arrow fill `#a59c90`.

Sidebar folder icon colors (fill / stroke): sand `#d5b07a/#a4824e`, violet `#7c63d0/#5a43a6`, green `#3fa456/#2a7a3d`, orange `#e8834d/#b8602f`, blue `#2f86ce/#1f63a0`, teal `#2a9d8f/#1d7066`, rose `#d9577a/#a83a58`, slate `#64728a/#434e61`, olive `#8c9a3c/#626d26`, gold `#e0a92e/#a87a17`, crimson `#d64541/#a2302d`, cyan `#2aa9c4/#1c7d92`, indigo `#5562d6/#3a449f`, plum `#9b4f9a/#713a71`. Path stroke-width 1.1px; the folder lip path has `stroke-opacity: .55`.

---

## 4. Typography

- One family for everything: `--font: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`, variable weight 100 to 800, subsets latin, latin-ext, greek, `font-display: swap`. Install with `@fontsource-variable/jetbrains-mono` **[derived: file names match Fontsource output]**.
- `body`: `font-size: 13px; line-height: 1.4; -webkit-font-smoothing: antialiased; font-feature-settings: "calt" 0, "liga" 0; overflow: hidden` (ligatures off so `->` stays two characters).
- Numbers that update: `font-variant-numeric: tabular-nums`.

| Element | Size / weight / extras |
|---|---|
| Brand name | 19px / 800, letter-spacing -.03em; last word gets a highlighter: `background: linear-gradient(transparent 56%, var(--a-8) 56%)`, padding 0 1px |
| Top nav item | 14px / 600, height 34px, padding 0 18px (active 0 24px), icon gap 10px |
| Lesson title | 30px / 800, line-height 1.12, letter-spacing -.015em, single line with ellipsis |
| Subtitle, crumb | 13px muted / 12.5px 500 ink-2 (crumb separator `/` in muted-2, margin 0 4px) |
| Guide step title | 19px / 800, line-height 1.25, letter-spacing -.01em, margin 14px 0 10px |
| Guide body paragraph | 12.8px, line-height 1.65, color ink-2, margin-bottom 10px |
| Eyebrow labels ("STEP 1 / 10", "IN THIS LESSON", "PROGRESS") | 14px default (12.5 to 13.5 in context) / 700, uppercase, letter-spacing .02em |
| Sidebar module title | 14px / 600; lesson row 13px / 500; counts 11px / 600 muted-2 |
| Chip label / value | 9.5px / 700 uppercase .04em / 15px / 800 |
| Tags (10 min, Beginner, 10 steps) | 11.5px / 600, height 25px, radius 13px |
| Buttons | 12 to 13px / 600 to 700 |
| Inline key term `.term` | 700 ink with highlighter `linear-gradient(transparent 58%, var(--a-19) 58%)` |
| `code` | border 1px line, bg `--c-f1e8db`, radius 4px, padding 1px 5px, .92em |
| Diagram text | same mono family; labels 9.5 to 12.5px, weight 700, fill `#211e1b` |

---

## 5. Components (exact rules)

### 5.1 Surfaces
- `.window`: `background: radial-gradient(120% 80% at 50% 0%, var(--a-2), transparent 60%), var(--paper)`. Paper grain overlay on `.window:after`: absolute inset 0, `opacity: .05`, `mix-blend-mode: multiply`, background is an inline SVG `feTurbulence type=fractalNoise baseFrequency=.85 numOctaves=3 stitchTiles=stitch` on a 220 x 220 tile with color matrix `0 0 0 0 0.3 / 0 0 0 0 0.25 / 0 0 0 0 0.18 / 0 0 0 1 0`, `pointer-events: none`.
- `.card`: bg `--card`, `border: 1px solid var(--line)`, radius 12px, `box-shadow: var(--card-shadow)`. Cards in the right rail use `--paper-2`.
- `.sheet` (center column): bg `linear-gradient(var(--a-2), var(--a-4) 220px), var(--sheet)`, border 1px line, radius 14px, shadow `inset 0 1px 0 var(--a-13), 0 1px 0 var(--a-14), 0 18px 40px -30px var(--a-6)`, margin 12px 0 14px 2px, padding 0 16px 16px, flex column.
- `.stage`: bg `--c-faf3e9`, flex 1, margin-top 12px, overflow hidden, relative. The SVG canvas sits at `inset: 58px 14px 34px` (room for HUD on top and legend below).

### 5.2 Top bar
- Height 54px, `padding-inline: 25px 18px`, `border-bottom: 1px solid var(--line-strong)`, bg `linear-gradient(var(--a-3), var(--a-4))`, shadow `0 1px 0 var(--a-5), 0 8px 18px -16px var(--a-6)`, z-index 20.
- Brand: gap 11px; logo SVG 30px (padlock: shackle stroke 2.4 round, body rect rx 3.4 filled `#f6cd82` stroke 1.8, keyhole circle r 2.2 plus stem) with `filter: drop-shadow(1px 1.5px 0 var(--a-7))`. Replace the padlock with your own mark drawn the same way.
- Nav: gap 18px, pushed with `margin-inline-start: auto` and `transform: translate(-20px)`. Items transparent with 1.5px transparent border, radius 8px; active item gets `.btn-pop` (below).
- Search: 330 x 34, radius 9px, `border: 1.3px solid var(--c-b6ac9f)`, bg `--a-9`, shadow `inset 0 1px 0 var(--a-10), 0 1px 0 var(--a-11)`, padding 0 7px 0 12px, gap 10px, hint 13px `--c-8f887e`. Hover or focus: border `--c-8f8478`, bg `--a-12`, `transition: background .15s, border-color .15s`. `kbd`: 11px / 600, border 1px `--c-c5bcb0`, bg `--paper-2`, radius 5px, padding 2px 6px.
- Language and theme buttons: same face as search; theme button 34 x 34, its icon rotates -18deg on hover with `transform .45s cubic-bezier(.34,1.56,.64,1)`.
- Credit: 28px ink tile, radius 8px, `box-shadow: 1.5px 2px 0 var(--a-25)`; hover rotates tile `rotate(-8deg) scale(1.06)` with the same spring; text small 9.5px muted over bold 12.5px with highlighter that grows from 58% to 20% on hover.
- Theme switch uses the View Transitions API with default animations turned off (`::view-transition-old/new(root){animation:none; mix-blend-mode:normal}`) so the swap is instant and flicker-free.

### 5.3 Buttons
- `.btn-pop` (primary, green): bg `--green`, `border: 1.5px solid var(--ink)`, `box-shadow: inset 0 1px 0 var(--a-1), var(--pop-shadow)`, radius 8px, weight 700. `:active` removes shadow and `transform: translate(1px, 1.5px)` (pressed look).
- `.btn-ghost`: height 38px, `border: 1.3px solid var(--ink-2)`, bg `--c-fbf7f1`, `box-shadow: 0 1.5px 0 var(--drop-2)`, radius 8px, padding 0 14px, gap 8px, 13px / 600. Disabled opacity .4.
- `.btn-next`: a `.btn-pop` that flexes to fill the row, height 38px, label left (2-line clamp) and arrow right, padding 0 14px 0 16px. Label reads "Next: <next step title>".
- `.tool` (stage tools): height 30px, same face as ghost, radius 8px, padding 0 11px, 12px / 600; hover bg `--c-ffffff`; active `box-shadow: 0 .5px 0 var(--drop-2); transform: translateY(1px)`; `.is-on` bg `--green`.
- Tag pills: border 1.3px ink-2, height 25px, radius 13px, shadow `inset 0 1px 0 var(--a-5), 0 1.5px 0 var(--drop-2)`; fills: sand `--c-f6e6c9`, violet `--violet` `#e7ddf5`, mint `--mint` `#dff0de`.
- Chapter pill (top right of guide, e.g. SETUP): height 22px, radius 11px, 10.5px / 800 uppercase .05em, border 1.3px ink-2, shadow `0 1.5px 0 var(--drop-2)`; fills sand, red `--c-f8d5cf` with text `--c-7d241d`, green, blue `--c-d6e5f6`, amber `--c-fbe5bd`, violet, ink (dark bg with `--c-fbf6ef` text).

### 5.4 Sidebar tree
- Sidebar padding `26px 13px 14px 25px`. Root row: folder glyph 22 x 18, "Course" 15px / 700, meta "80 lessons" 11px muted at the end.
- Module head: min-height 34px, chevron (rotates 90deg when open, `.3s cubic-bezier(.2,.7,.2,1)`), folder icon (margin-end 11px), "NN. Title" (2-line clamp, line-height 1.25), count "0/4" at end 11px / 600 muted-2.
- Expand animation: `.mod__body { display:grid; grid-template-rows: 0fr; transition: grid-template-rows .34s cubic-bezier(.2,.7,.2,1) }` and `1fr` when open, inner clip `min-height:0; overflow:hidden`. Lessons list fades in: `opacity 0 to 1 (.22s)` and `translateY(-6px) to none (.34s same curve)`, 40ms delay when opening.
- Tree lines: vertical line `border-inline-start: 1px solid var(--c-a69d91)` from top -2px to bottom 15px, 20px indent; each lesson has a 13px horizontal tick at 50% height; lesson rows min-height 30px, padding-start 25px.
- Lesson link: radius 8px, 1.5px transparent border, padding 2px 8px, `transition: background-color .3s, border-color .3s, box-shadow .3s`; hover underlines title (offset 3px); current lesson is bold (700) and shows the `.btn-pop` look (green, ink border, pop shadow) **[derived from the screenshot; the class is added in JS]**. Icons: file (available), lock (coming soon, muted, "SOON" badge 9.5px / 700 uppercase in a 1px line-strong 4px-radius box), check-circle `--c-2f8a43` when done.
- Search hit flash: `@keyframes lesson-found { 0%,40% { background-color: var(--c-f6e6c9); border-color: var(--c-d5b07a) } }` 1.6s ease-out.
- Progress card at the bottom: bg `--paper-2`, head 46px "PROGRESS ... 0 / 80 >"; body opens with the same grid-rows technique. Bar: 13px tall, radius 7px, border 1.3px `--c-5d564e`, bg `--c-fbf6ef`, fill `linear-gradient(var(--c-bddb9e), var(--green-2))` with 1.3px end border, `transition: width .6s`.
- Checkbox `.check`: 16px, radius 3px, border 1.3px `--c-8f877c`, bg `--c-fbf7f1`; on: bg `--c-a6d38b`, border `--c-1f3b1c`, the tick scales from .3 to 1 with `transform .32s cubic-bezier(.34,1.56,.64,1)` and `opacity .2s`. Half state: `linear-gradient(90deg, var(--c-cde6ba) 50%, var(--c-fbf7f1) 50%)`.

### 5.5 Lesson head and stage chrome
- Lesson head padding `18px 2px 0 18px`; row with title on the left and tags on the right (gap 24px; tags gap 9px).
- HUD (top-left of stage, `top:12px; inset-inline: 12px 210px`, gap 8px): `.chip` min-width 112px, radius 9px, border 1px line-strong, bg `--a-15`, shadow `0 1px 0 var(--a-11)`, padding `6px 11px 7px 12px`. A 3px status bar on the start edge (top/bottom 8px) colored good/warn/bad with `transition: background .4s`. Value color: warn `--c-a5650c`, bad `--c-c0392b`.
- Chip animations: value swap `value-in` .42s `cubic-bezier(.2,.7,.2,1)` from `opacity 0; translateY(4px)`. Changed chip flash 1.5s ease-out: `0% shadow 0 0 0 0 #7fc27800 / 15% 0 0 0 4px #7fc2788c and translateY(-2px) / 100% 0 0 0 10px #7fc27800`.
- Tools (top-right, `top:12px; inset-inline-end:12px`, gap 8px): Fit (only when zoomed, appears with `fresh-in` .3s), Replay, Pause.
- Legend (bottom-left, `bottom:10px; inset-inline-start:14px`, gap 16px, 11px muted): icon swatches 10px circles with 1.4px ink border, or the packet glyph itself.

### 5.6 Step timeline (below the stage)
- Card padding 10px 14px. Head: eyebrow "IN THIS LESSON" 13px and "Step 1 of 10" 11.5px / 600 muted.
- Steps are a CSS grid `repeat(var(--n), minmax(0,1fr))`. A rail sits behind the dots at `top: 13px`, height 1.3px, color `--c-b9b0a3`, inset by half a column on both ends: `inset-inline: calc(100% / var(--n) / 2)`. Its ink fill grows with `transition: width .7s cubic-bezier(.65,0,.35,1)`.
- Dot: 26px circle, border 1.3px `--c-5f584f`, bg `--card`, 11.5px / 700, `transition: background .3s, transform .3s`; hover bg `--c-ffffff`, `translateY(-1px)`. Done: bg `--c-e7efd9`, border ink-2. Current: bg `--green`, 1.5px ink border, `box-shadow: 1px 1.5px 0 var(--drop)`, `scale(1.08)`.
- Label under dot: 11.5px, line-height 1.3, min-height 2.6em, centered; current label bold ink. When labels do not fit, `.is-tight` hides all but the current one.

### 5.7 Right rail
- Rail padding `12px 14px 14px`, gap 14px. Guide card padding `15px 16px 12px`, flex column; content scrolls (thin scrollbar).
- Meta row: eyebrow "STEP 1 / 10" left; chapter pill + optional "read aloud" split button right.
- Step change animation: old content is cloned into a `.guide__ghost` layer that exits with `guide-out` .15s ease-in to `opacity:0; translateX(var(--slide))`; new children enter with `guide-in` .36s `cubic-bezier(.2,.7,.2,1)` from `opacity:0; translateX(var(--slide))`, delays .13s, .16s, .19s, .22s for children 1 to 4. `--slide` is a small positive or negative px value set from the step direction **[unverified: exact px; use 14px forward, -14px back]**.
- Callouts: radius 10px, padding `11px 12px 12px`, gap 11px, 28px icon tile (radius 8px, border 1.3px ink-2). Title 10px / 800 uppercase .06em muted. Variants: warn bg `--c-fbebe7` border `--c-ebbcb3` icon `--c-f6cfc7` with `--c-8f2a22`; tip bg `--green-tile` `#e8efd9` border `#c9d6b3` icon `--green`; insight bg `--violet-tile` `#ebe3f1` border `#d5c8e2` icon `--violet`; next bg `--c-fbf7f1`.
- "Changes" list: 16px badges `+` add (`--c-dcefd2`/`--c-24521c`), `-` del (`--c-f8d5cf`/`--c-8f2a22`), `~` mod (`--c-fbe5bd`/`--c-6d4a0c`).
- Takeaways list: 16px green check squares (`--c-a6d38b`, border `--c-1f3b1c`, radius 4px).
- Footer nav: Back (`.btn-ghost`) + Next (`.btn-next`), gap 10px, margin-top 14px. Hint row under it: 10.5px muted-2 with kbd keys: `← → step · R replay · Space pause`.
- Goals card: padding `13px 16px 12px`, eyebrow "YOU'LL LEARN", rows 12px muted with a checkbox; reached goals turn ink (`transition: color .3s`).

### 5.8 Overlays
- Menus (language, voice): border 1.5px ink, bg `--card`, radius 12 to 14px, `box-shadow: 3px 4px 0 var(--drop), 0 30px 60px -28px var(--a-24)`; closed `opacity:0; translateY(-6px to -8px)`; open with `opacity .16s, transform .22s cubic-bezier(.2,.7,.2,1)`, `transform-origin: 100% 0`. Selected row: border ink, bg `--c-eef3e2`, `box-shadow: 1.5px 2px 0 var(--drop)`.
- Search dialog: 740px wide, top 76px, centered, radius 14px, border 1.5px ink, shadow `3px 4px 0 var(--drop), 0 40px 80px -30px var(--a-21)`; enters from `translate(-50%,-12px) scale(.985)` with `opacity .16s, transform .22s` same curve. Backdrop `--a-20` with `backdrop-filter: blur(2px) saturate(.9)`. Input bar 60px, input 16px / 600. Result row grid `32px 1fr auto`, radius 10px; selected row like menus. Match highlight `mark { background: var(--c-fde3a7); box-shadow: inset 0 -1.5px 0 var(--c-e3ae3c) }`. Footer 40px with key hints.
- Toast: top 66px centered, border 1.5px ink, radius 12px, shadow `2px 3px 0 var(--drop), 0 18px 36px -18px var(--a-23)`, enters from `translate(-50%,-10px)` with `opacity .2s, transform .32s cubic-bezier(.2,.7,.2,1)`.

---

## 6. Diagram (stage) art system

- Everything in the stage is one inline `<svg class="stage-svg" preserveAspectRatio="xMidYMid meet">`, layers in this order: `stage-grid`, `layer-floor`, `layer-links`, `layer-packets`, `layer-ents`, `layer-over` (labels, tags), `layer-hud` (cards drawn in screen space).
- **Isometric projection** (2:1): `W(x, y, z) = [14 * (x + y), 7 * (x - y) - z]`, rounded to 2 decimals (`U = v => Math.round(v * 100) / 100`). One grid unit is 14 px across and 7 px down. Face transforms: top-right face `matrix(1 -0.5 0 1 X Y)`, left face `matrix(1 0.5 -1 0.5 X Y)`, right face `matrix(1 -0.5 1 0.5 X Y)` where `[X, Y] = W(x, y, z)`.
- **Floor grid**: `<pattern id="iso-grid" patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14"><path d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke="#a8916f" stroke-opacity=".3" stroke-width=".8"/></pattern>`, painted on a 10000 x 10000 rect and masked by a radial gradient (stops 0: 1, .42: .92, .78: .35, 1: 0) whose center follows the camera, radius `0.56 * view width`, squashed with `scale(1 0.6)`. The grid fades out toward the edges of whatever the camera shows.
- **Blocks**: prisms with a top face, left face and right face filled from the block palette (section 3), outline `#211e1b` about 1.4 to 1.5px, round joins, corner radius about 2 **[derived]**. A soft contact shadow ellipse under each object, opacity `.22 * (1 - min(1, lift/140) * .85)` so it fades as the object rises.
- **Labels**: rounded pill (full radius), 1.5px ink border, paper fill, 2.5px offset dark copy underneath (fake pop shadow), small icon + text 12.5px / 700 (see "Alice", "cell tower", "internet & cloud" in the screenshot).
- **Links**: `stroke: var(--ink); stroke-width: 1.9px; round caps and joins; fill none`; corners rounded with a quadratic curve of radius 9; ends trimmed to stop 3 to 4 units outside the shape outline; arrowheads `marker` path `M1,1.2 L9,5 L1,8.8 Z`, markerWidth 5.2, refX 8.6, orient auto-start-reverse. Styles: dashed `5 4.5`; off `#b0a698` 1.6px `4 5`; beat green `#3fa456` 2px `1.5 5.5`; cut red `#c0392b` 2px `7 6`; tunnel green 13px wide at .3 opacity; infected `#e5484d` 2.6px `7 6` marching (`stroke-dashoffset` to -13px in .7s linear, infinite); chain `#c8923a` 5px `8 4`.
- **Ambient idle motion** (CSS, all with `transform-box: fill-box; transform-origin: 50%`): steam 2.7s, radio arcs 1.5s, LED blink 1.6s `steps(2, jump-none)`, hover bob 3.2s (0 to -3px), spin .9s linear (slow 3.2s), glow 3s, ring wave 2.4s, alarm 1.1s, robot eye blink 4.2s (scaleY .1 at 95%), shake on hit .5s (±3px decaying). Disable all under `prefers-reduced-motion`.
- Illustrations (people, towers, buildings, servers) are hand-drawn SVG in this same ink-outline pastel style. Draw your own.

---

## 7. Responsive layout and browser zoom

### 7.1 WKS (use this for the new site)
Layout mode is decided in an inline script in `<head>` **before first paint** and again on every resize:

```js
const layout = (w, h) => w >= 1200 && h >= 560 ? 'desktop' : w >= 960 && h >= 600 ? 'tablet' : 'stack';
document.documentElement.dataset.layout = layout(innerWidth, innerHeight);
```

- **desktop**: the whole `.window` is scaled with CSS `zoom` so the 1672 x 920 design always fits:
  ```js
  const DESIGN = { w: 1672, h: 920 };
  const z = Math.min(1, innerWidth / DESIGN.w, innerHeight / DESIGN.h);
  win.style.zoom = z;
  win.style.width = `${innerWidth / z}px`;
  win.style.height = `${innerHeight / z}px`;
  ```
  It never scales above 1. On larger screens the middle grid column (`minmax(0,1fr)`) takes the extra room. Browser zoom works naturally: zooming out to 50% doubles `innerWidth`, so the zoom factor stays 1 and the layout gains space; zooming in shrinks the viewport and the factor drops below 1 until the layout switches to tablet. After resize the stage camera refits (section 9.4).
- **tablet**: columns `minmax(0,1fr) 340px`, `.window { height: 100dvh }`, sheet margin-start 12px. Top-bar nav hides; a 36px menu button opens the sidebar as a drawer: fixed, `width: min(330px, 88vw)`, 1.5px ink edge, shadow `0 0 60px -18px var(--a-6)`, slides from `translate(-105%)` with `transform .34s cubic-bezier(.2,.7,.2,1)` and `visibility 0s linear .34s` (so it is hidden after closing). Backdrop `--a-20` fades .25s. The drawer holds the nav as a 2-column grid. HUD chips become a horizontal scroller with an edge fade mask `linear-gradient(90deg, #000 calc(100% - 36px), transparent)`; tool buttons move to bottom-right and hide their text.
- **stack** (phones and short windows): page scrolls (`body { overflow: auto }`), sticky 54px top bar, columns become one flow. Stage height `clamp(300px, min(76vw, 68dvh), 580px)`. Portrait: stage is sticky at `top: 54px` with height `clamp(250px, min(82vw, 46dvh), 600px)` and a 6px paper ring shadow, while the step text scrolls under it. Back / Next become a fixed bottom bar (`padding: 10px max(12px, calc((100vw - 640px) / 2))` plus safe-area). A full-screen button expands the stage to `position: fixed; inset: 0` with its own step bar; in portrait a "Turn sideways for a bigger view" hint shows for 3.6s.
- Breakpoints inside stack: `width <= 639px` hides the language button and credit (moved into the drawer footer), search collapses to a 36px icon button, timeline dots shrink to 22px; `width <= 380px` brand 16px; `height <= 520px` landscape keeps the top bar non-sticky and gives the stage `calc(100dvh - 76px)`; `(hover: none)` hides keyboard hints.
- RTL is supported with logical properties everywhere (`inset-inline`, `margin-inline`, `padding-inline`). Keep using logical properties.

### 7.2 PE (for reference)
Uses the same zoom idea with five canvases: wide >= 1440 px wide draws a 1672 px canvas and scales it **up or down** (`zoom = width / 1672`); medium >= 1100 uses 1180; tablet >= 900 uses 900; narrow >= 640 uses 640; phone uses 380; below "wide" the zoom is capped at 1. When the layout class changes, a `.is-relaid` class is set for one frame to suppress transitions.

---

## 8. Motion foundations (shared by both sites)

### 8.1 Easing functions (exact)
```js
const inOutCubic = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;   // both sites: camera, morphs, scroll
const outCubic   = t => 1 - (1 - t) ** 3;                                     // entering things, line drawing
const inCubic    = t => t * t * t;                                            // PE exits, falling
const backOutWKS = t => 1 + 2.35 * (t - 1) ** 3 + 1.35 * (t - 1) ** 2;        // WKS rising objects (overshoot)
const backOutPE  = t => 1 + 2.2  * (t - 1) ** 3 + 1.2  * (t - 1) ** 2;        // PE packet pop-in, node rise
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = v => Math.max(0, Math.min(1, v));
```

CSS curves:
| Token | Value | Used for |
|---|---|---|
| WKS `--ease` | `cubic-bezier(.2, .7, .2, 1)` | almost every UI transition (menus, drawers, chevrons, value swaps) |
| WKS spring | `cubic-bezier(.34, 1.56, .64, 1)` | checkmarks, icon hovers |
| WKS rail | `cubic-bezier(.65, 0, .35, 1)` | timeline progress fill |
| PE `--ease-out` | `cubic-bezier(.16, 1, .3, 1)` | panels, text swaps, controls |
| PE `--ease-in` | `cubic-bezier(.5, 0, .75, 0)` | things leaving |
| PE `--relayout-time` | `.46s` | panel relayout when focus mode toggles |

### 8.2 The tween primitive (PE, use this)
Every animation is an awaitable tween driven by `requestAnimationFrame`, with a global speed and pause and a per-run cancel token:

```js
let speed = 1, paused = false;                 // speed options: [0.5, 1, 1.5, 2]
function tween(duration, token, onFrame = () => {}) {
  return new Promise(done => {
    let prev = null, elapsed = 0;
    const frame = now => {
      if (token.cancelled) return done();
      if (prev !== null && !paused) elapsed += (now - prev) * speed;   // pause freezes time, speed scales it
      prev = now;
      const d = typeof duration === 'function' ? duration() : duration;
      const t = d > 0 ? clamp01(elapsed / d) : 1;
      onFrame(t);
      t < 1 ? requestAnimationFrame(frame) : done();
    };
    requestAnimationFrame(frame);
  });
}
const wait = (ms, token) => tween(ms, token);   // sleeps obey speed and pause too
```
Web Animations started anywhere (`el.animate`) are registered in a set so that `setSpeed` sets their `playbackRate` and pause/resume calls `pause()`/`play()` on them.

---

## 9. Scene engine (WKS): how a step changes the diagram

Each lesson step has a `scene` object: `entities` (id to props: type, x, y, z, color, label, tags, lift, opacity...), `links` (id to `{from, to, pts, style, heads, label, lock}`), `flows` (ambient packet streams), and metric values for the HUD chips. Going to a step diffs the new scene against what is on screen.

### 9.1 Timings (exact constants)
```js
const T = { exit: 420, move: 820, enter: 680, stagger: 130, draw: 560 };  // ms
```
- **Exit** (entity not in the new scene): tween 420 ms inOutCubic to `opacity 0` plus a type-specific end state (default `lift: -22`, cards `lift: -10`, crowds `count: 0`), then removed.
- **Move/morph** (entity in both scenes but changed): starts after `exitDelay = exits ? 420 * .55 = 231 ms : 0`, lasts 820 ms inOutCubic. Numbers interpolate; text, tags and labels cross-fade (old fades out over the first 42%, new fades in from 55% to 95%); a shape that changes kind cross-fades between the two renders between 12% and 88%.
- **Enter** (new entity): start = `(moves ? exitDelay + 820 * .75 : exits ? 420 * .7 : 0) + index * 130 ms`, entities sorted back to front; lasts 680 ms; opacity and most props use outCubic, but `lift` uses backOutWKS so objects drop in from above (start lift 120 by default, devices and figures 40, crowds 26, cards -14) and settle with a small overshoot.
- **Links**: removed links fade opacity to 0 in 300 ms. New links draw in 560 ms with `stroke-dasharray: len len` and `stroke-dashoffset: len * (1 - draw)`; each starts 60 ms after both endpoint entities finish (at least `exitDelay + 820 * .6`), plus 90 ms per new link. Arrowheads attach only when `draw > .97`. Link labels fade in for `draw` from .6 to 1; lock badges scale from .6 to 1 over 260 ms.
- **Camera**: one tween from the current view to the new scene's framing, 820 ms inOutCubic, delayed `420 * .4 = 168 ms` when something exits.
- **Settle** (all done): ambient flows start and every new or changed entity gets a spotlight: an iso-diamond outline under it, `fill #7fc2781f, stroke #5fae57 2.4px`, CSS `spot` 1.5 s ease-out: `0% opacity 0 scale .75, 20% opacity 1, 100% opacity 0 scale 1.4`.
- Going to a step while a transition runs first jumps every tween to its end state (`finish`), so rapid clicking never stacks animations.

### 9.2 Ambient packet flows (WKS)
- Each flow: `{ route: [linkIds...], kind, rate /*per second*/, bounce, hold, fail, caption }`. Spawning uses an accumulator: `acc += dt * rate; while (acc >= 1) { acc--; spawn() }` with `acc` starting at .6 so the first packet appears quickly.
- Speed: `155 units/s * flow.speed * kindFactor`, kind factors `heavy .7, ping .85, slow .32`. Position comes from `path.getPointAtLength(distance)` on the link path, skipping the arrowhead (16 units) at the end.
- Between route segments the packet hides for a 0.16 s dwell. `bounce` sends it back along the same route after an optional `hold` (pulsing stroke 1.5 to 3.4 px, .8 s). On a link with `fail` probability it bursts red; on arrival it pops a green ring.
- Bursts: fail ring red `#e5534b` .65 s (`scale .7 to 1.25 to 2.3` fade) with a white X; ok ring green 1.6px .45 s (`scale .8 to 2`).
- Packet glyphs: request circle r 4.3 `#f3b47f`, heavy rounded square 12 `#e8834d`, ping circle r 3.6 `#f4fbef` with 2.1px `#2f8a43`, response `#9fd28f`, slow `#efb041`, mine `#b79ce6`, message square 9.6 `#efb041`, poison square `#e5534b` stroke `#5e1b16`; ink stroke 1.5px.
- The frame delta is capped: `dt = Math.min(0.05, (now - last) / 1000)` so a background tab does not teleport packets.

### 9.3 One loop
The stage owns one `requestAnimationFrame` loop that runs forever: `tick(now)` updates the camera tween, entity tweens, link tweens, re-sorts depth if anything moved, updates link geometry, then advances packets. Pause stops packet advancement only.

### 9.4 Camera framing, zoom and pan (WKS)
- The camera is the SVG `viewBox` `{x, y, w, h}`. Framing for a scene = bounding box of all entity shapes fitted into the stage size minus 32 px (16 px per side), zoom clamped to `[0.3, 1.6]` (rounded down to steps of 0.05). Info cards (panels) are docked in a free corner (tr, br, tl, bl, tried in that order) chosen so they do not overlap shapes; if none fits the zoom drops to 70% and the card goes top-right.
- The HUD layer is counter-scaled so cards stay a fixed screen size: `hudScale = clamp(stageWidth / 780, .86, 1.16)`; cards are hidden (and shown inline in the guide instead) when the stage is narrower than 520 px.
- User zoom: ctrl/cmd + wheel zooms about the pointer (`factor = exp(-deltaY * .01)`), wheel pans when zoomed, two-finger pinch and drag on touch, double-click toggles 2x, key `0` fits. Max zoom `clamp(3.2 / pxPerUnit, 1.5, 6)`. Switching between zoomed and fitted blends the view over 360 ms inOutCubic.
- A `ResizeObserver` on the stage refits instantly (no animation) when its size changes.

---

## 10. Packet glide, camera follow and step player (PE): the "smooth" feel

This is the part to copy for message animation. Constants (exact):

```js
const SPEED = 0.21;          // units per ms along a lane (210 units/s); quick packets x2.4
const HOP_WAIT = 140;        // ms pause at each intermediate node (quick: 40)
const TYPE_MS = 55;          // per character when typing a URL
const CAMERA_MS = 1100;      // camera move
const FRAME_PAD = 14;        // padding around framed nodes
const MIN_VIEW_W = 470;      // never zoom in so far that fewer than 470 units are visible
const TRAIL = [10, 20, 30];  // trail dot offsets behind the packet, in units
const NOTE_HOLD = 1500;      // speech-note bubble hold
const STREAM_SPACING = 480;  // ms between packets of a burst
const GAP = { network: { event: 450, step: 1100, quick: 120 },
              sequence: { event: 260, step: 650,  quick: 80 } };
```

### 10.1 Lanes
- Between two nodes there are two parallel straight lanes, one per direction, offset 5.5 units to each side of the center line (11 apart):
  ```js
  function lanePair(a, b, [x1, y1], [x2, y2], off = 5.5) {
    const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len * off, ny = (x2 - x1) / len * off;
    return { [`${a}>${b}`]: [x1 + nx, y1 + ny, x2 + nx, y2 + ny], [`${b}>${a}`]: [x2 - nx, y2 - ny, x1 - nx, y1 - ny] };
  }
  const pointAt = ([x1, y1, x2, y2], t) => ({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t });
  ```
  A route between far nodes is a list of lane ids (client>router, router>internet, internet>dns).
- Idle lane: dashed `6 5`, width 2, light line color. Active lane (a packet is on it, reference-counted): stroke = packet color, width 2.4, arrow marker in the packet color, dashes marching `stroke-dashoffset: 0 to -11` every .55 s linear.
- Lanes appear by drawing from start to end in 520 ms outCubic and disappear in 300 ms (`1 - inCubic`).

### 10.2 One packet (exact sequence)
1. Mark every lane of the route active.
2. Build the packet group: halo circle r 13 at .18 opacity, core circle r 6 with a 2 px stroke in the panel/background color, and a **tag** above it (`translate(0 -16)`): colored header rect (height 22, rx 3) with the label (12.5px / 800, letter-spacing .06em, white or dark on amber), optional white body rect listing payload lines (11.5px / 600, 15 units per line) and an optional padlock glyph. Tag width = widest text + 16.
3. Build the **trail**: 3 circles behind it with radius `3.6 - i` (3.6, 2.6, 1.6) and opacity `.45 - i * .12` (.45, .33, .21), same color.
4. **Pop in** at the start of the first lane: 220 ms (quick 140) scale `0 to 1` with backOutPE.
5. For each lane: duration = `laneLength * fraction / SPEED` (quick: `/ (SPEED * 2.4)`), **linear** progress (constant speed reads as travel; easing is only used at the ends). Each frame: packet at `pointAt(lane, t)`, trail dot i at `pointAt(lane, max(0, t - TRAIL[i] / laneLength))` so the trail visibly lags and collapses into the packet at the start of each lane.
6. On reaching an intermediate node: bump the node (340 ms, `translateY(-5 * sin(PI * t))`), wait HOP_WAIT, continue with the next lane.
7. On arrival: pulse ring at the destination (700 ms, radius `14 + 46t`, opacity `.6 * (1 - t)`, stroke 2 in the packet color, not awaited), then shrink out 180 ms: scale `1 - inCubic(t)`, trail opacity `.3 * (1 - t)`. Remove, release lanes, wait 150 ms.
8. **Lost packet** (dropped at a given lane): it only travels 55% of that lane, then falls for 520 ms (`y + 26 * inCubic(t)`, scale `1 - .4t`, fade out), while a red X (12 x 12) pops in with backOutPE over the first half; hold 500 ms, X fades 250 ms.

Packet colors: navy `#0b3aa8`, blue `#1f6fe8`, green `#12a56b`, amber `#f2ac0a`, violet `#7656e0`, teal `#0e95a3`, slate `#5d6f95`. For the WKS look map them to the WKS packet palette in section 11.

### 10.3 Camera follow
- Each step event can name a **frame** (a named list of nodes, such as `local: [client, router]`, `lookup: [client, router, internet, dns]`). The camera fits the bounding box of those nodes plus FRAME_PAD:
  ```js
  function frameFor(nodes, stageW, stageH, reservedTop = 0) {
    const b = union(nodes.map(bbox));  // x, y, w, h with FRAME_PAD added on all sides
    const availH = Math.max(stageH - reservedTop, stageH / 2);
    const s = Math.min(stageW / b.w, availH / b.h, stageW / MIN_VIEW_W);
    return [b.x + b.w / 2 - stageW / s / 2, b.y + b.h / 2 - (reservedTop + availH / 2) / s, stageW / s, stageH / s];  // viewBox
  }
  ```
  If an overlay control would cover a framed node, the frame is recomputed with that control's height reserved at the top.
- A camera move tweens all four viewBox numbers together over CAMERA_MS with inOutCubic. Starting a new move cancels the previous one (each move has its own token) and starts from the current view, so moves chain smoothly.
- Resize: cancel any move and snap to the current frame.
- "Show" event (new nodes join the scene): start the camera move, after `CAMERA_MS * .45` (495 ms) bring nodes in one by one 200 ms apart; each rises 650 ms from 46 units above (`translateY(-46 * (1 - backOutPE(t)))`, opacity `min(1, t * 2.4)`) and pulses a ring; then draw the newly connected lanes; wait for the camera; wait 300 ms.
- "Focus" event (fewer nodes): nodes that leave go up 30 units with inCubic and fade over 380 ms, staggered 120 ms + 70 ms each; wait 250 ms; camera move; wait 250 ms.
- Text that sits in the diagram is counter-scaled on small stages: `labelScale = clamp(700 / stageWidthPx, 1, 1.8)`, packet tags use `1 + (labelScale - 1) * .6`, so labels stay readable on phones.

### 10.4 Step player (controls and pacing)
- A lesson = `start` frame + ordered `steps`, each with `events` (packet, stream, show, focus, camera, note, label, type-url, render). The player flattens them into one list and plays event by event:
  - after each event it waits `GAP.step` (1100 ms) if the next event belongs to a new step, `GAP.quick` (120 ms) if both events are quick, else `GAP.event` (450 ms). All waits obey speed and pause.
  - **Play/Pause** (Space) toggles; when finished the button becomes **Replay** (play/pause icon morphs via CSS `d: path(...)` and rotates 120deg / scales .6 into a replay icon with `rotate .4s, scale .4s var(--ease-out), opacity .25s`).
  - **Step** runs exactly one event then stops.
  - **Previous** (←) and clicking a step dot = `jump(step)`: cancel everything, instantly apply the end state of every earlier event (no animation), then **morph** from the old picture to the new one: camera from the old view over 880 ms, removed nodes leave staggered 60 ms, added nodes rise in after 250 ms + 110 ms each, lanes redraw after `500 + 110 * n` ms. Then continue playing.
  - **Reset** returns to the overview. **Speed** menu: 0.5x, 1x, 1.5x, 2x.
- UI text that changes (step title, counters) swaps with a slide: old text out 160 ms ease-in to `translateX(-24px)` opacity 0, new text in 300 ms ease-out from `translateX(24px)` (vertical variant: 10 px, 120 ms / 240 ms). If a swap is requested mid-exit, only the final text is shown.
- Lists that must scroll to the current row glide with inOutCubic over `clamp(280 + 0.8 * |distance|, 0, 650)` ms; any user wheel or touch cancels the glide.

---

## 11. Combining them: the target behavior

Use the WKS layout, colors, type and scene engine (section 9) and drive message animation with the PE glide (section 10) on WKS iso links:

| PE concept | In the new site |
|---|---|
| Lanes | WKS links (ink 1.9px, rounded corners). For two-way traffic draw two lanes 11 units apart, or run one link and send the reply back along it. Active lane: dashes `6 5` marching, stroked in the packet color. |
| Packet core + halo | Core = WKS glyph (circle r 4.3 or rounded square 9.6) with ink 1.5px outline; halo r 13 at .18 opacity in the same fill color. |
| Packet tag | WKS label pill style (paper fill, 1.5px ink border, 2.5px offset shadow, 9.5 to 12.5px / 700) floating 16 units above the packet. |
| Trail | 3 dots, radius 3.6 / 2.6 / 1.6, opacity .45 / .33 / .21, lagging 10 / 20 / 30 units, packet fill color. |
| Colors | request `#f3b47f`, response `#9fd28f`, message `#efb041`, attack/fail `#e5534b`, user-owned `#b79ce6`, heavy `#e8834d`, ok ring `#3fa456`. |
| Camera follow | WKS framing per step (section 9.4) plus PE per-event frames (section 10.3) with CAMERA_MS 1100 inOutCubic. |
| Step controls | WKS timeline dots + Back / Next in the rail; add Play / Pause, Step and Speed buttons to the stage tools row (`.tool` style). Keys: ← → step, Space play/pause, R replay, 0 fit. |
| Ambient traffic | WKS flows (section 9.2) keep running after a step settles. |

Scene spacing: place nodes on the iso grid in whole units, 4 to 8 units apart on the same row, so links are at least about 80 px long on screen; keep labels below objects and tags above. PE's stage keeps every node inside a 1672 x 920-ish world with nodes roughly 120 to 300 px apart (for example client (214,446), router (440,360), internet (732,458), DNS (701,180), web (812,206)).

---

## 12. Keeping it at 60 fps

- One `requestAnimationFrame` loop per stage; never one timer per object. Promise-based tweens also run on rAF.
- Animate only SVG attributes `transform`, `opacity`, `viewBox`, `stroke-dashoffset`, and CSS `transform`/`opacity`. No layout-affecting properties in the loop (the sidebar grid-rows trick is a CSS transition, not JS).
- Camera = `viewBox` change on one SVG, not transforms on hundreds of children.
- Round every coordinate to 2 decimals before writing it (`U()`), cache link lengths (`len`) and only call `getTotalLength`/`getPointAtLength` for links that carry packets.
- Cap the frame delta at 50 ms; pausing freezes accumulated time instead of comparing timestamps.
- Use a `ResizeObserver` on the stage and refit only when the size string actually changes.
- Depth sort entities only when something moved.
- `prefers-reduced-motion: reduce`: disable ambient CSS animations (WKS) and set all CSS animation and transition durations to `.001ms` (PE); JS tweens should jump to their end state.
- Do the theme and layout decisions in an inline `<head>` script so the first paint is already correct (no flash).

---

## 13. Ready-to-paste prompt

```text
Build a single-page interactive explainer site with Vite and vanilla JavaScript (no UI framework). Follow the attached spec file "Site Design and Animation Spec" exactly; it holds the exact colors, sizes and timings.

Look and layout: reproduce section 2 to 7 (Well-Kept Secrets style): 1672x920 design canvas scaled with CSS zoom on desktop, 54px top bar, three columns 296px | 1fr | 376px, JetBrains Mono everywhere at 13px base with ligatures off, warm paper palette and tokens.css from section 3, light theme default plus dark theme via html[data-theme=dark], ink outlines with offset "pop" shadows, green primary buttons, card shadows, paper grain overlay, sidebar course tree with animated grid-rows expand, step timeline under the stage, guide card with Back/Next on the right. Implement the desktop / tablet / stack layouts and breakpoints from section 7.1, decided in an inline head script before first paint.

Stage: one SVG with layers (grid, floor, links, packets, entities, over, hud), isometric projection W(x,y,z)=[14(x+y), 7(x-y)-z], masked iso floor grid that follows the camera, pastel prism blocks with #211e1b outlines (section 6).

Motion: implement section 8 (easings and the speed/pause-aware tween primitive), section 9 (scene diff engine with exit 420 / move 820 / enter 680 / stagger 130 / draw 560 ms, camera tween, spotlights, ambient packet flows at 155 units/s) and section 10 (packet glide with halo, tag and 3-dot trail at 0.21 units/ms, hop waits, arrival ring, lost packets, camera follow 1100 ms inOutCubic with frame padding 14 and minimum visible width 470, step player with gaps 450 / 1100 / 120 ms, play/pause/step/prev/jump/reset, speeds 0.5/1/1.5/2, text slide swaps). Combine them as described in section 11. Follow the 60 fps rules in section 12, including prefers-reduced-motion.

Content model: lessons -> steps; each step has title, chapter, body HTML, HUD metrics, a scene (entities, links, flows) and optional packet events. Put lesson data in plain JS modules.

Use my own site name, logo, text and illustrations; do not copy the reference sites' branding, wording or artwork. Keyboard: left/right arrows step, Space play/pause, R replay, 0 fit, Ctrl/Cmd+K search. Everything must work with logical CSS properties so RTL works.

When done, run it, take screenshots at 1672x920, 1024x768 and 390x844, and compare against reference-wks.png.
```

---

## 14. Not verified

- Exact `--slide` distance for the guide text slide (section 5.7): the value is set in JS at runtime and was not traced; 14px is a reasonable stand-in.
- Block corner radius and per-face stroke widths of every prism type (section 6): the renderer has many shape types; the values given are the common ones.
- The hand-drawn character and building artwork is not described in detail on purpose: draw original art in the same outline style.
- Behavior was read from minified production code; internal names in the snippets above are rewritten for clarity, the numbers are not.

// Entity renderers for the stage. Each renderer returns SVG markup in world coordinates.
// Iso objects follow the ink-outline pastel prism style (spec section 6). Flat panels
// (cards, plots, matrices, token rows, charts, networks) stand on the floor like info cards.
import { W, prism, poly, faceX, faceY, floorMatrix } from './iso.js';
import { U, clamp } from './easing.js';
import { iconPaths } from '../ui/icons.js';

export const INK = '#211e1b';
export const BLOCK = {
  orange: ['#fee6cc', '#fcd4ad', '#f9c697', '#f3b47f'],
  green: ['#e2f2d7', '#d1e9c2', '#c3e1b2', '#b3d79f'],
  blue: ['#dfebf9', '#cde0f5', '#bcd3ef', '#a9c5e8'],
  yellow: ['#fff3d6', '#fee7b8', '#fcdb9c', '#f6cd82'],
  purple: ['#f2eaf9', '#e6dbf4', '#d9cbef', '#cbbae6'],
  red: ['#fde6e2', '#fbd6d0', '#f7c4bc', '#f0ada4'],
  slab: ['#f7f0e7', '#f0e7dc', '#ece2d5', '#e3d7c8'],
  store: ['#f6f1fa', '#ece4f4', '#e2d8ee', '#d6c9e6'],
  dark: ['#4d5a73', '#3f4a61', '#323b4e', '#262d3d'],
  teal: ['#ddf3f0', '#c8ebe6', '#b3e0d9', '#9dd3cb'],
};
// Named stroke and fill colors for marks inside panels.
export const C = {
  o: '#e8834d', g: '#3fa456', b: '#2f86ce', p: '#7c63d0', r: '#d64541', y: '#e0a92e', t: '#2a9d8f',
  c: '#2aa9c4', pk: '#d9577a', s: '#64728a', k: 'var(--ink)', m: 'var(--muted)', w: 'var(--c-fbf7f1)',
};
export const col = c => (c && C[c]) || c || C.b;
// Soft fills for tinted cells and chips.
export const SOFT = { o: '#fcdcbd', g: '#d7ecc6', b: '#d6e5f6', y: '#fbe5bd', p: '#e7ddf5', r: '#f8d5cf', t: '#cdeee9', s: '#dde3ec', k: '#e4ddd2', pk: '#f7d3de', c: '#cdeef5' };
export const soft = c => SOFT[c] || c || 'var(--c-fbf7f1)';

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const CW = 0.6; // mono advance as a fraction of font size
export const textW = (s, fs) => String(s ?? '').length * fs * CW;
const titleW = t => (t ? String(t).length * 9.5 * (CW + 0.05) + 26 : 0); // uppercase, bold, letter-spaced panel titles
const fmtNum = (v, dp) => (typeof v === 'number' ? (dp == null ? (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2)) : v.toFixed(dp)) : String(v ?? ''));

// ---------- shared bits ----------
export function pill(cx, top, text, { icon, fs = 11, tone } = {}) {
  if (!text && !icon) return '';
  const iw = icon ? fs + 4 : 0;
  const w = U(textW(text, fs) + 16 + iw), h = fs + 9;
  const x = U(cx - w / 2), y = U(top);
  const toneCls = tone ? ` pill-${tone}` : '';
  return `<g class="lbl${toneCls}"><rect class="lbl-sh" x="${x + 1.5}" y="${y + 2.5}" width="${w}" height="${h}" rx="${h / 2}"/>`
    + `<rect class="lbl-bg" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/>`
    + (icon ? `<g transform="translate(${U(x + 7)} ${U(y + (h - fs) / 2)}) scale(${U(fs / 24)})" class="lbl-ic" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${iconPaths(icon)}</g>` : '')
    + `<text x="${U(x + 8 + iw + textW(text, fs) / 2)}" y="${U(y + h / 2 + fs * 0.36)}" text-anchor="middle" font-size="${fs}" class="lbl-t">${esc(text)}</text></g>`;
}
function tagAbove(cx, bottom, tag) {
  if (!tag) return '';
  const t = typeof tag === 'string' ? { t: tag } : tag;
  const fs = 10, w = U(textW(t.t, fs) + 12), h = 17, x = U(cx - w / 2), y = U(bottom - h);
  const fill = t.c ? soft(t.c) : 'var(--c-fbf7f1)';
  return `<g class="tag-above"><rect x="${x + 1}" y="${y + 1.5}" width="${w}" height="${h}" rx="4" class="lbl-sh"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" class="tag-bg"/><text x="${U(cx)}" y="${U(y + 12)}" text-anchor="middle" font-size="${fs}" class="lbl-t">${esc(t.t)}</text></g>`;
}
const shadowEllipse = (cx, cy, rx, ry, lift = 0) => `<ellipse class="contact" cx="${U(cx)}" cy="${U(cy)}" rx="${U(rx)}" ry="${U(ry)}" opacity="${U(0.22 * (1 - Math.min(1, lift / 140) * 0.85))}"/>`;

function prismMarkup(x, y, w, d, z, h, color, { r = 2 } = {}) {
  const pal = BLOCK[color] || BLOCK.slab;
  const { g, t } = prism(x, y, w, d, z, h);
  const key = BLOCK[color] ? color : 'slab';
  return `<polygon points="${poly([g[0], g[1], t[1], t[0]])}" fill="url(#side-${key})" class="ol"/>`
    + `<polygon points="${poly([g[1], g[2], t[2], t[1]])}" fill="url(#side-${key})" class="ol"/>`
    + `<polygon points="${poly([g[1], g[2], t[2], t[1]])}" fill="#000" opacity=".07" stroke="none"/>`
    + `<polygon points="${poly(t)}" fill="url(#top-${key})" class="ol"/>`;
  void pal; void r;
}
export function gradientDefs() {
  return Object.entries(BLOCK).map(([k, v]) =>
    `<linearGradient id="top-${k}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${v[0]}"/><stop offset="1" stop-color="${v[1]}"/></linearGradient>`
    + `<linearGradient id="side-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${v[2]}"/><stop offset="1" stop-color="${v[3]}"/></linearGradient>`).join('');
}

// ---------- iso entities ----------
// Each returns { body, label, port:{x,y,r}, base } where base is the floor centre for shadows.
const iso = {
  block(p) {
    const { x = 0, y = 0, z = 0, w = 2, d = 2, h = 22, color = 'blue' } = p;
    let s = prismMarkup(x, y, w, d, z, h, color);
    if (p.face) { const [X, Y] = W(x, y, z + h); s += `<text transform="${faceX(X, Y)}" x="${U(14 * w * 0.5)}" y="${U(h * 0.5 + 4)}" text-anchor="middle" font-size="${p.faceSize || 10}" font-weight="800" class="face-t">${esc(p.face)}</text>`; }
    if (p.glyph) { const [X, Y] = W(x + w / 2, y + d / 2, z + h); s += glyph(X, Y - 2, p.glyph, p.glyphColor); }
    return finish(p, s, W(x + w / 2, y + d / 2, z), W(x + w, y, z + 0)[1] + 4, Math.max(w, d) * 13, h, W(x + w / 2, y + d / 2, z + h)[1]);
  },
  server(p) {
    const { x = 0, y = 0, z = 0, w = 2, d = 2, n = 3, color = 'dark' } = p;
    let s = '', uh = 13;
    for (let i = 0; i < n; i++) {
      s += prismMarkup(x, y, w, d, z + i * (uh + 1.5), uh, color);
      const [X, Y] = W(x, y, z + i * (uh + 1.5) + uh);
      s += `<g transform="${faceX(X, Y)}"><path d="M5 ${uh / 2} H${U(14 * w - 12)}" class="slot"/><circle cx="${U(14 * w - 6)}" cy="${uh / 2}" r="1.6" class="led${i % 2 ? ' led-b' : ''}"/></g>`;
    }
    const top = n * (uh + 1.5);
    return finish(p, s, W(x + w / 2, y + d / 2, z), W(x + w, y, z)[1] + 4, Math.max(w, d) * 13, top, W(x + w / 2, y + d / 2, z + top)[1]);
  },
  db(p) {
    const { x = 0, y = 0, z = 0, r = 1.1, h = 32, color = 'store', bands = 3 } = p;
    const [cx, cy] = W(x, y, z); const rx = U(r * 19.8), ry = U(r * 9.9);
    const pal = BLOCK[color] || BLOCK.store;
    let s = '';
    const bh = h / bands;
    for (let i = 0; i < bands; i++) {
      const yb = cy - i * bh, yt = yb - bh + 2;
      s += `<path d="M${U(cx - rx)} ${U(yt)} V${U(yb)} A${rx} ${ry} 0 0 0 ${U(cx + rx)} ${U(yb)} V${U(yt)}" fill="${pal[2 + (i % 2)]}" class="ol"/>`;
      s += `<ellipse cx="${U(cx)}" cy="${U(yt)}" rx="${rx}" ry="${ry}" fill="${pal[i === bands - 1 ? 0 : 1]}" class="ol"/>`;
    }
    if (p.glyph) s += glyph(cx, cy - h - 2, p.glyph, p.glyphColor);
    return finish(p, s, [cx, cy], cy + ry + 4, rx, h, cy - h);
  },
  person(p) {
    const { x = 0, y = 0, z = 0, color = 'green' } = p;
    const [cx, cy] = W(x, y, z); const pal = BLOCK[color] || BLOCK.green;
    const s = `<path d="M${U(cx - 9)} ${U(cy)} V${U(cy - 16)} Q${U(cx - 9)} ${U(cy - 24)} ${U(cx)} ${U(cy - 24)} Q${U(cx + 9)} ${U(cy - 24)} ${U(cx + 9)} ${U(cy - 16)} V${U(cy)} A9 4.5 0 0 1 ${U(cx - 9)} ${U(cy)}Z" fill="${pal[3]}" class="ol"/>`
      + `<circle cx="${U(cx)}" cy="${U(cy - 32)}" r="7.5" fill="#f6dcc4" class="ol"/>`
      + `<path d="M${U(cx - 7.4)} ${U(cy - 33)} Q${U(cx - 6)} ${U(cy - 41)} ${U(cx)} ${U(cy - 40)} Q${U(cx + 7)} ${U(cy - 40)} ${U(cx + 7.4)} ${U(cy - 33)} Q${U(cx + 2)} ${U(cy - 36)} ${U(cx - 7.4)} ${U(cy - 33)}Z" fill="#3b3128" class="ol-thin"/>`;
    return finish(p, s, [cx, cy], cy + 8, 11, 40, cy - 40);
  },
  robot(p) {
    const { x = 0, y = 0, z = 0, color = 'purple' } = p;
    const w = 1.6, d = 1.6, h = 24;
    let s = prismMarkup(x, y, w, d, z, h, color);
    const [X, Y] = W(x, y, z + h);
    s += `<g transform="${faceX(X, Y)}"><g class="eye-blink"><rect x="5" y="7" width="5" height="7" rx="2" fill="${INK}"/><rect x="${U(14 * w - 10)}" y="7" width="5" height="7" rx="2" fill="${INK}"/></g><path d="M7 18 Q${U(14 * w / 2)} 21 ${U(14 * w - 7)} 18" class="ol" fill="none"/></g>`;
    const [ax, ay] = W(x + w / 2, y + d / 2, z + h);
    s += `<path d="M${ax} ${ay} V${U(ay - 9)}" class="ol"/><circle cx="${ax}" cy="${U(ay - 11)}" r="3" fill="#efb041" class="ol glow"/>`;
    return finish(p, s, W(x + w / 2, y + d / 2, z), W(x + w, y, z)[1] + 4, 14, h, ay - 14);
  },
  doc(p) {
    const { x = 0, y = 0, z = 0, n = 1, color } = p;
    const [X, Y] = W(x, y, z);
    const fill = color === 'red' ? '#fbd6d0' : color === 'green' ? '#e2f2d7' : color === 'blue' ? '#dfebf9' : color === 'yellow' ? '#fff3d6' : '#fffdf8';
    let s = '';
    for (let i = n - 1; i >= 0; i--) {
      const ox = i * 4, oy = -i * 2;
      s += `<g transform="${faceY(X + ox, Y + oy)}"><path d="M0 0 V-34 H18 L26 -26 V0Z" fill="${fill}" class="ol"/><path d="M18 -34 V-26 H26" fill="none" class="ol"/>`
        + (i === 0 ? `<path d="M5 -22 H18 M5 -16 H21 M5 -10 H16" class="doc-line"/>` : '') + '</g>';
    }
    if (p.mark === 'bad') s += `<g transform="translate(${U(X + 24)} ${U(Y - 44)})"><circle r="6.5" fill="#e5534b" class="ol"/><path d="M-2.5 -2.5 L2.5 2.5 M2.5 -2.5 L-2.5 2.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>`;
    if (p.mark === 'ok') s += `<g transform="translate(${U(X + 24)} ${U(Y - 44)})"><circle r="6.5" fill="#7fc278" class="ol"/><path d="M-3 0 L-1 2.2 L3 -2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
    return finish(p, s, [X + 13, Y - 6], Y + 6, 16, 40, Y - 46);
  },
  cloud(p) {
    const { x = 0, y = 0, z = 0, color = 'blue' } = p;
    const [cx, cy0] = W(x, y, z); const cy = cy0 - 16; const pal = BLOCK[color] || BLOCK.blue;
    const s = `<path d="M${U(cx - 30)} ${U(cy + 10)} a12 12 0 0 1 4 -22 a16 16 0 0 1 28 -6 a13 13 0 0 1 24 8 a10 10 0 0 1 4 20 Z" fill="${pal[1]}" class="ol"/>`
      + (p.glyph ? glyph(cx, cy - 2, p.glyph, p.glyphColor, true) : '');
    return finish(p, s, [cx, cy0], cy0 + 6, 30, 36, cy - 30);
  },
  gpu(p) {
    const { x = 0, y = 0, z = 0, w = 3, d = 2 } = p;
    let s = prismMarkup(x, y, w, d, z, 8, 'dark');
    s += `<g transform="${floorMatrix(x, y, z + 8)}"><circle cx="${U(w * 0.3)}" cy="${U(d / 2)}" r=".55" fill="#262d3d" stroke="#9fb0cf" stroke-width=".07" class="spin-slow"/><circle cx="${U(w * 0.7)}" cy="${U(d / 2)}" r=".55" fill="#262d3d" stroke="#9fb0cf" stroke-width=".07" class="spin-slow"/></g>`;
    return finish(p, s, W(x + w / 2, y + d / 2, z), W(x + w, y, z)[1] + 4, Math.max(w, d) * 13, 8, W(x + w / 2, y + d / 2, z + 8)[1]);
  },
  stack(p) {
    const { x = 0, y = 0, z = 0, w = 3, d = 2, layers = ['a', 'b'], lh = 11, gap = 5, colors } = p;
    let s = '';
    const n = layers.length;
    for (let i = 0; i < n; i++) {
      const zz = z + i * (lh + gap);
      const c = (colors && colors[i]) || (i % 2 ? 'purple' : 'blue');
      s += prismMarkup(x, y, w, d, zz, lh, c);
      const Y = W(x + w, y + d / 2, zz + lh / 2)[1];
      const X = Math.max(...[[x, y], [x + w, y], [x, y + d], [x + w, y + d]].map(([a, b]) => W(a, b, zz)[0]));
      if (layers[i] !== '') s += `<text x="${U(X + 8)}" y="${U(Y + 4)}" font-size="10" class="stack-t">${esc(layers[i])}</text>`;
    }
    const top = n * (lh + gap);
    return finish(p, s, W(x + w / 2, y + d / 2, z), W(x + w, y, z)[1] + 4, Math.max(w, d) * 13, top, W(x + w / 2, y + d / 2, z + top)[1]);
  },
  queue(p) {
    const { x = 0, y = 0, z = 0, n = 3, color = 'yellow', fill = n } = p;
    let s = '';
    for (let i = n - 1; i >= 0; i--) s += i < fill ? prismMarkup(x + i * 1.1, y, 0.9, 0.9, z, 12, color) : prismMarkup(x + i * 1.1, y, 0.9, 0.9, z, 2, 'slab');
    const [cx, cy] = W(x + n * 0.55, y + 0.45, z);
    return finish(p, s, [cx, cy], W(x + n * 1.1, y, z)[1] + 4, n * 8, 12, cy - 22);
  },
  wall(p) {
    const { x = 0, y = 0, z = 0, d = 3, h = 34, color = 'orange' } = p;
    let s = prismMarkup(x, y, 0.5, d, z, h, color);
    const [X, Y] = W(x + 0.5, y, z + h);
    let bricks = '';
    for (let r = 0; r < Math.floor(h / 8); r++) bricks += `<path d="M0 ${4 + r * 8} H${U(14 * d)}" class="brick"/>`;
    s += `<g transform="${faceY(X, Y)}">${bricks}</g>`;
    return finish(p, s, W(x + 0.25, y + d / 2, z), W(x + 0.5, y, z)[1] + 4, d * 9, h, W(x + 0.25, y + d / 2, z + h)[1]);
  },
  ball(p) {
    const { x = 0, y = 0, z = 0, r = 7, c = 'o' } = p;
    const [cx, cy] = W(x, y, z);
    const s = `<circle cx="${cx}" cy="${U(cy - r)}" r="${r}" fill="${col(c)}" class="ol"/><circle cx="${U(cx - r * 0.35)}" cy="${U(cy - r * 1.35)}" r="${U(r * 0.28)}" fill="#fff" opacity=".55"/>`;
    return finish(p, s, [cx, cy], cy + 6, r + 2, r * 2, cy - r * 2);
  },
  lock(p) {
    const { x = 0, y = 0, z = 0, open = 0 } = p;
    const [cx, cy] = W(x, y, z);
    const s = `<path d="M${U(cx - 6)} ${U(cy - 20)} V${U(cy - 26 - open * 6)} a6 6 0 0 1 12 0 V${U(cy - 22 - open * 6)}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
      + `<rect x="${U(cx - 10)}" y="${U(cy - 21)}" width="20" height="17" rx="3.4" fill="#f6cd82" class="ol"/><circle cx="${cx}" cy="${U(cy - 14)}" r="2.2" fill="${INK}"/><path d="M${cx} ${U(cy - 13)} V${U(cy - 9)}" stroke="${INK}" stroke-width="1.6"/>`;
    return finish(p, s, [cx, cy], cy + 4, 12, 30, cy - 34);
  },
  shield(p) {
    const { x = 0, y = 0, z = 0, color = 'green' } = p;
    const [cx, cy] = W(x, y, z); const pal = BLOCK[color] || BLOCK.green;
    const s = `<path d="M${cx} ${U(cy - 40)} L${U(cx + 15)} ${U(cy - 34)} V${U(cy - 20)} Q${U(cx + 15)} ${U(cy - 6)} ${cx} ${U(cy)} Q${U(cx - 15)} ${U(cy - 6)} ${U(cx - 15)} ${U(cy - 20)} V${U(cy - 34)}Z" fill="${pal[2]}" class="ol"/>`
      + (p.mark === 'bad' ? `<path d="M${U(cx - 5.5)} ${U(cy - 26)} L${U(cx + 5.5)} ${U(cy - 15)} M${U(cx + 5.5)} ${U(cy - 26)} L${U(cx - 5.5)} ${U(cy - 15)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
        : p.mark === 'none' ? '' : `<path d="M${U(cx - 6)} ${U(cy - 21)} L${U(cx - 1.5)} ${U(cy - 16)} L${U(cx + 7)} ${U(cy - 26)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);
    return finish(p, s, [cx, cy], cy + 5, 16, 40, cy - 44);
  },
  phone(p) {
    const { x = 0, y = 0, z = 0 } = p;
    let s = prismMarkup(x, y, 1, 0.3, z, 30, 'dark');
    const [X, Y] = W(x, y, z + 30);
    s += `<g transform="${faceX(X, Y)}"><rect x="2" y="3" width="10" height="22" rx="1.5" fill="#cde0f5" stroke="${INK}" stroke-width="1"/></g>`;
    return finish(p, s, W(x + 0.5, y + 0.15, z), W(x + 1, y, z)[1] + 4, 12, 30, W(x, y, z + 30)[1] - 4);
  },
  laptop(p) {
    const { x = 0, y = 0, z = 0 } = p;
    let s = prismMarkup(x, y, 2.2, 1.6, z, 3, 'slab');
    const [X, Y] = W(x, y + 1.6, z + 3);
    s += `<g transform="${faceX(X, Y)}"><path d="M0 0 V-24 H30.8 V0Z" fill="#3f4a61" class="ol"/><rect x="3" y="-21" width="24.8" height="18" fill="#cde0f5"/></g>`;
    return finish(p, s, W(x + 1.1, y + 0.8, z), W(x + 2.2, y, z)[1] + 4, 20, 26, Y - 30);
  },
};
function glyph(cx, cy, name, color, flat) {
  const c = color ? col(color) : INK;
  return `<g transform="translate(${U(cx - 9)} ${U(cy - 20)})"><rect x="-2" y="-2" width="22" height="22" rx="6" class="${flat ? 'glyph-bg flat' : 'glyph-bg'}"/><g transform="scale(.75)" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${iconPaths(name)}</g></g>`;
}
function finish(p, body, base, labelTop, footR, height, topY) {
  const [bx, by] = base;
  const label = p.label ? pill(bx, labelTop + 6, p.label, { icon: p.icon, tone: p.tone }) + (p.sub ? `<text x="${U(bx)}" y="${U(labelTop + 6 + 34)}" text-anchor="middle" font-size="10" class="sub-t">${esc(p.sub)}</text>` : '') : '';
  const tag = tagAbove(bx, topY - 6, p.tag);
  return { body: body + tag, label, base: [bx, by], footR, port: { x: bx, y: by - Math.min(height, 30) / 2, r: footR }, shadow: [bx, by, footR * 0.95, footR * 0.48] };
}

// ---------- flat panels ----------
const PANEL_TONES = { paper: 'var(--c-fbf7f1)', green: 'var(--green-tile)', red: 'var(--c-fbebe7)', violet: 'var(--violet-tile)', amber: 'var(--c-fbe5bd)', blue: 'var(--c-d6e5f6)', dark: '#1f2433', sand: 'var(--c-f6e6c9)' };
function panelFrame(p, w, h, inner) {
  const [ax, ay] = p.at ? p.at : W(p.x || 0, p.y || 0, p.z || 0);
  const x = U(p.at ? ax - w / 2 : ax - w / 2), y = U(p.at ? ay - h / 2 : ay - h - 8);
  const tone = PANEL_TONES[p.tone || 'paper'] || PANEL_TONES.paper;
  const hl = (p.glow || p.hl === true) ? `<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="14" class="panel-hl"/>` : '';
  let head = '';
  let off = 0;
  if (p.title) {
    off = 22;
    head = `<text x="${x + 11}" y="${y + 15}" font-size="9.5" font-weight="800" class="panel-title${p.tone === 'dark' ? ' on-dark' : ''}" letter-spacing=".05em">${esc(String(p.title).toUpperCase())}</text><path d="M${x + 1} ${y + 21.5} H${x + w - 1}" class="panel-rule"/>`;
  }
  const body = `${hl}<rect x="${x + 2}" y="${y + 3}" width="${w}" height="${h}" rx="10" class="panel-sh"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${tone}" class="panel-bg"/>${head}<g transform="translate(${x} ${y + off})">${inner(w, h - off)}</g>`;
  const label = p.label ? pill(x + w / 2, y + h + 8, p.label, { icon: p.icon }) : '';
  const tag = tagAbove(x + w / 2, y - 6, p.tag);
  return { body: body + tag, label, base: [x + w / 2, y + h], footR: w / 2, port: { x: x + w / 2, y: y + h / 2, r: Math.max(w, h) / 2, box: { x, y, w, h } }, shadow: [x + w / 2, y + h + 5, w * 0.4, 5] };
}
function lineItem(li) { return typeof li === 'string' ? { t: li } : li; }
const panels = {
  card(p) {
    const fs = p.fs || 11, lh = fs + 5.5;
    const lines = (p.lines || []).map(lineItem);
    const w = p.w || clamp(Math.max(titleW(p.title), ...lines.map(l => textW(l.t, l.b ? fs * 1.02 : fs) + 22 + (l.ind || 0) * fs * CW * 2)), 80, 560);
    const h = (p.title ? 22 : 0) + lines.length * lh + 14;
    return panelFrame(p, w, h, (iw) => lines.map((l, i) => {
      const yy = U(10 + i * lh + fs * 0.85);
      const bg = l.bg ? `<rect x="5" y="${U(yy - fs * 0.95)}" width="${iw - 10}" height="${U(lh - 1)}" rx="3" fill="${soft(l.bg)}"/>` : '';
      const strike = l.s ? `<path d="M10 ${U(yy - fs * 0.32)} H${U(12 + textW(l.t, fs))}" stroke="${C.r}" stroke-width="1.4"/>` : '';
      return `${bg}<text x="${U(11 + (l.ind || 0) * fs * CW * 2)}" y="${yy}" font-size="${fs}" ${l.b ? 'font-weight="800"' : ''} class="card-t${p.tone === 'dark' ? ' on-dark' : ''}" ${l.c ? `style="fill:${col(l.c)}"` : ''} opacity="${l.o ?? 1}" xml:space="preserve">${esc(l.t)}</text>${strike}`;
    }).join(''));
  },
  plot(p) {
    const w = p.w || 240, h = p.h || 180;
    const xr = p.xr || [-1, 5], yr = p.yr || [-1, 5];
    return panelFrame(p, w, h, (iw, ih) => {
      const pad = { l: 26, r: 12, t: 10, b: 22 };
      const pw = iw - pad.l - pad.r, ph = ih - pad.t - pad.b;
      const sx = v => U(pad.l + ((v - xr[0]) / (xr[1] - xr[0])) * pw);
      const sy = v => U(pad.t + ph - ((v - yr[0]) / (yr[1] - yr[0])) * ph);
      let s = `<defs><clipPath id="clip-${p._id}"><rect x="${pad.l}" y="${pad.t}" width="${pw}" height="${ph}"/></clipPath></defs>`;
      if (p.grid !== false) {
        const gx = p.gx || niceStep(xr), gy = p.gy || niceStep(yr);
        for (let v = Math.ceil(xr[0] / gx) * gx; v <= xr[1] + 1e-9; v += gx) s += `<path d="M${sx(v)} ${pad.t} V${pad.t + ph}" class="pl-grid"/>${p.ticks !== false ? `<text x="${sx(v)}" y="${pad.t + ph + 12}" font-size="8" text-anchor="middle" class="pl-tick">${fmtTick(v)}</text>` : ''}`;
        for (let v = Math.ceil(yr[0] / gy) * gy; v <= yr[1] + 1e-9; v += gy) s += `<path d="M${pad.l} ${sy(v)} H${pad.l + pw}" class="pl-grid"/>${p.ticks !== false ? `<text x="${pad.l - 4}" y="${U(sy(v) + 3)}" font-size="8" text-anchor="end" class="pl-tick">${fmtTick(v)}</text>` : ''}`;
      }
      if (xr[0] <= 0 && xr[1] >= 0) s += `<path d="M${sx(0)} ${pad.t} V${pad.t + ph}" class="pl-axis"/>`;
      if (yr[0] <= 0 && yr[1] >= 0) s += `<path d="M${pad.l} ${sy(0)} H${pad.l + pw}" class="pl-axis"/>`;
      if (p.xl) s += `<text x="${pad.l + pw}" y="${ih - 2}" font-size="8.5" text-anchor="end" class="pl-lab">${esc(p.xl)}</text>`;
      if (p.yl) s += `<text x="4" y="${pad.t + 2}" font-size="8.5" class="pl-lab" transform="rotate(-90 4 ${pad.t + 2}) translate(-${textW(p.yl, 8.5)} 6)">${esc(p.yl)}</text>`;
      s += `<g clip-path="url(#clip-${p._id})">`;
      const items = p.items || {};
      let over = '';
      for (const [, it] of Object.entries(items)) {
        const a = it._a ?? 1; if (a <= 0.001) continue;
        const c = col(it.c);
        const op = U((it.op ?? 1) * a);
        switch (it.k) {
          case 'curve': case 'path': {
            if (!it.d || it.d.length < 2) break;
            const d = it.d.map((q, i) => `${i ? 'L' : 'M'}${sx(q[0])} ${sy(q[1])}`).join(' ');
            s += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${it.w || 2}" ${it.dash ? `stroke-dasharray="${it.dash}"` : ''} stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`; break;
          }
          case 'area': {
            if (!it.d || it.d.length < 2) break;
            const base = Math.min(Math.max(0, yr[0]), yr[1]);  // close the shape down to the x axis
            const d = it.d.map((q, i) => `${i ? 'L' : 'M'}${sx(q[0])} ${sy(q[1])}`).join(' ') + ` L${sx(it.d[it.d.length - 1][0])} ${sy(base)} L${sx(it.d[0][0])} ${sy(base)}Z`;
            s += `<path d="${d}" fill="${c}" opacity="${U(op * (it.fo ?? 0.22))}"/>`; break;
          }
          case 'rect': s += `<rect x="${Math.min(sx(it.from[0]), sx(it.to[0]))}" y="${Math.min(sy(it.from[1]), sy(it.to[1]))}" width="${U(Math.abs(sx(it.to[0]) - sx(it.from[0])))}" height="${U(Math.abs(sy(it.to[1]) - sy(it.from[1])))}" fill="${c}" opacity="${U(op * (it.fo ?? 0.18))}"/>`; break;
          case 'line': s += `<path d="M${sx(it.from[0])} ${sy(it.from[1])} L${sx(it.to[0])} ${sy(it.to[1])}" stroke="${c}" stroke-width="${it.w || 1.6}" ${it.dash ? `stroke-dasharray="${it.dash}"` : ''} stroke-linecap="round" opacity="${op}"/>`; break;
          case 'hline': s += `<path d="M${pad.l} ${sy(it.v)} H${pad.l + pw}" stroke="${c}" stroke-width="${it.w || 1.4}" stroke-dasharray="${it.dash || '4 3'}" opacity="${op}"/>`; break;
          case 'vline': s += `<path d="M${sx(it.v)} ${pad.t} V${pad.t + ph}" stroke="${c}" stroke-width="${it.w || 1.4}" stroke-dasharray="${it.dash || '4 3'}" opacity="${op}"/>`; break;
          case 'vec': {
            const f = it.from || [0, 0];
            const x1 = sx(f[0]), y1 = sy(f[1]), x2 = sx(it.to[0]), y2 = sy(it.to[1]);
            const ang = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
            if (L < 1) break;
            const hx = U(x2 - 8 * Math.cos(ang)), hy = U(y2 - 8 * Math.sin(ang));
            over += `<g opacity="${op}"><path d="M${x1} ${y1} L${hx} ${hy}" stroke="${c}" stroke-width="${it.w || 2.4}" stroke-linecap="round"/><path d="M${x2} ${y2} L${U(x2 - 9 * Math.cos(ang - 0.42))} ${U(y2 - 9 * Math.sin(ang - 0.42))} L${U(x2 - 9 * Math.cos(ang + 0.42))} ${U(y2 - 9 * Math.sin(ang + 0.42))}Z" fill="${c}" stroke="${c}" stroke-width="1" stroke-linejoin="round"/>`
              + (it.l ? `<text x="${U(x2 + 5 * Math.cos(ang) + (it.lx || 0))}" y="${U(y2 + 5 * Math.sin(ang) + (it.ly || -3))}" font-size="9.5" font-weight="800" style="fill:${c}" class="halo-t">${esc(it.l)}</text>` : '') + '</g>'; break;
          }
          case 'pt': over += `<g opacity="${op}"><circle cx="${sx(it.at[0])}" cy="${sy(it.at[1])}" r="${it.r || 4.5}" fill="${c}" stroke="var(--ink)" stroke-width="1.2"/>${it.l ? `<text x="${U(sx(it.at[0]) + (it.lx ?? 7))}" y="${U(sy(it.at[1]) + (it.ly ?? -6))}" font-size="9.5" font-weight="700" class="halo-t pl-ptl" ${it.anchor ? `text-anchor="${it.anchor}"` : ''}>${esc(it.l)}</text>` : ''}</g>`; break;
          case 'pts': for (const q of it.d || []) { const qc = col(q[2] || it.c); over += `<circle cx="${sx(q[0])}" cy="${sy(q[1])}" r="${it.r || 3.6}" fill="${qc}" stroke="var(--ink)" stroke-width=".9" opacity="${U(op * (q[3] ?? 1))}"/>`; } break;
          case 'text': over += `<text x="${sx(it.at[0])}" y="${sy(it.at[1])}" font-size="${it.fs || 9.5}" font-weight="${it.fw || 700}" text-anchor="${it.anchor || 'middle'}" class="halo-t" style="fill:${it.c ? c : 'var(--ink)'}" opacity="${op}">${esc(it.t)}</text>`; break;
          case 'arc': {
            const r = it.r || 16; const a0 = it.a0 || 0, a1 = it.a1 || 0; const cx0 = sx(it.at ? it.at[0] : 0), cy0 = sy(it.at ? it.at[1] : 0);
            const x1 = U(cx0 + r * Math.cos(-a0)), y1 = U(cy0 + r * Math.sin(-a0)), x2 = U(cx0 + r * Math.cos(-a1)), y2 = U(cy0 + r * Math.sin(-a1));
            over += `<path d="M${x1} ${y1} A${r} ${r} 0 ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} ${a1 > a0 ? 0 : 1} ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="1.6" opacity="${op}"/>${it.l ? `<text x="${U(cx0 + (r + 8) * Math.cos(-(a0 + a1) / 2))}" y="${U(cy0 + (r + 8) * Math.sin(-(a0 + a1) / 2) + 3)}" font-size="9" font-weight="700" style="fill:${c}" opacity="${op}" text-anchor="middle">${esc(it.l)}</text>` : ''}`; break;
          }
          default: break;
        }
      }
      s += '</g>' + over;
      return s;
    });
  },
  matrix(p) {
    const rows = p.rows || [[0]]; const cs = p.cell || 30, ch = p.cellH || 24;
    const nr = rows.length, nc = rows[0].length;
    const rl = p.rowLabels ? Math.max(...p.rowLabels.map(s => textW(s, 9))) + 16 : 0;
    const cl = p.colLabels ? 14 : 0;
    const w = Math.max(rl + nc * cs + 20, titleW(p.title)), h = (p.title ? 22 : 0) + cl + nr * ch + 18;
    return panelFrame(p, w, h, () => {
      let s = '';
      const ox = 10 + rl, oy = 8 + cl;
      if (p.colLabels) p.colLabels.forEach((t, j) => { s += `<text x="${U(ox + j * cs + cs / 2)}" y="${oy - 4}" font-size="9" text-anchor="middle" class="pl-tick">${esc(t)}</text>`; });
      rows.forEach((r, i) => {
        if (p.rowLabels) s += `<text x="${ox - 10}" y="${U(oy + i * ch + ch / 2 + 3)}" font-size="9" text-anchor="end" class="pl-tick">${esc(p.rowLabels[i])}</text>`;
        r.forEach((v, j) => {
          const key = `${i},${j}`;
          const H = typeof p.hl === 'string' ? { [p.hl]: 'o' } : p.hl;  // 'r,c', 'rN' or 'cN' shorthand highlights in orange
          const hc = (H && typeof H === 'object' && (H[key] || H[`r${i}`] || H[`c${j}`])) || null;
          const heat = p.heat ? heatColor(typeof v === 'number' ? v : 0, p.heat) : null;
          const fill = hc ? soft(hc) : heat || 'var(--c-faf3e9)';
          s += `<rect x="${U(ox + j * cs + 1)}" y="${U(oy + i * ch + 1)}" width="${cs - 2}" height="${ch - 2}" rx="3" fill="${fill}" class="cell${hc ? ' cell-hl' : ''}" ${hc ? `style="stroke:${col(hc)}"` : ''}/>`;
          s += `<text x="${U(ox + j * cs + cs / 2)}" y="${U(oy + i * ch + ch / 2 + 3.5)}" font-size="${p.fs || 10}" text-anchor="middle" font-weight="${hc ? 800 : 600}" class="card-t">${esc(fmtNum(v, p.dp))}</text>`;
        });
      });
      s += `<path d="M${ox - 3} ${oy} h-3 v${nr * ch} h3 M${ox + nc * cs + 3} ${oy} h3 v${nr * ch} h-3" class="bracket"/>`;
      return s;
    });
  },
  tokens(p) {
    const items = (p.items || []).map(it => (typeof it === 'string' ? { t: it } : it));
    const fs = p.fs || 11, gap = 5, padX = 7, hh = fs + 10, maxW = p.maxW || 420;
    let x = 0, y = 0, lw = 0;
    const pos = items.map(it => {
      const w = Math.max(textW(it.t, fs) + padX * 2, it.sub != null ? textW(it.sub, 8.5) + 6 : 0, 16);
      if (x + w > maxW && x > 0) { x = 0; y += hh + (items.some(i => i.sub) ? 14 : 0) + gap; }
      const r = { x, y, w }; x += w + gap; lw = Math.max(lw, x); return r;
    });
    const rowsH = y + hh + (items.some(i => i.sub) ? 14 : 0);
    const w = Math.max(lw + 16, titleW(p.title)), h = (p.title ? 22 : 0) + rowsH + 18;
    return panelFrame(p, w, h, () => items.map((it, i) => {
      const q = pos[i]; const fill = it.c ? soft(it.c) : 'var(--c-faf3e9)';
      const a = it._a ?? 1;
      return `<g opacity="${U((it.o ?? 1) * a)}"><rect x="${U(9 + q.x)}" y="${U(9 + q.y)}" width="${U(q.w)}" height="${hh}" rx="5" fill="${fill}" class="tok${it.hl ? ' tok-hl' : ''}" ${it.c && it.hl ? `style="stroke:${col(it.c)}"` : ''}/><text x="${U(9 + q.x + q.w / 2)}" y="${U(9 + q.y + hh / 2 + fs * 0.36)}" font-size="${fs}" text-anchor="middle" font-weight="${it.hl ? 800 : 600}" class="card-t" xml:space="preserve">${esc(it.t)}</text>${it.sub != null ? `<text x="${U(9 + q.x + q.w / 2)}" y="${U(9 + q.y + hh + 11)}" font-size="8.5" text-anchor="middle" class="pl-tick">${esc(it.sub)}</text>` : ''}</g>`;
    }).join(''));
  },
  bars(p) {
    const data = p.data || []; const bw = p.bw || 26, gap = p.gap || 10, bh = p.bh || 90;
    const slot0 = Math.max(bw + gap, ...data.map(d => Math.max(textW(d.l, 9), textW(String(d.vl ?? ''), 9)) + 8));
    const slot = p.w ? Math.max(slot0, (p.w - 24) / Math.max(1, data.length)) : slot0;
    const max = p.max || Math.max(1e-9, ...data.map(d => Math.abs(d.v)));
    const w = Math.max(data.length * slot + 24, titleW(p.title)), h = (p.title ? 22 : 0) + bh + 40;
    return panelFrame(p, w, h, () => {
      let s = `<path d="M10 ${bh + 14} H${data.length * slot + 14}" class="pl-axis"/>`;
      data.forEach((d, i) => {
        const hgt = U(clamp(Math.abs(d.v) / max, 0, 1) * bh);
        const x = 14 + i * slot + (slot - bw) / 2 - 2; const a = d._a ?? 1;
        s += `<g opacity="${U(a * (d.o ?? 1))}"><rect x="${U(x)}" y="${U(bh + 14 - hgt)}" width="${bw}" height="${hgt}" rx="3" fill="${soft(d.c || 'b')}" stroke="${d.hl ? col(d.c || 'b') : 'var(--ink)'}" stroke-width="${d.hl ? 2.2 : 1.2}"/>`
          + `<text x="${U(x + bw / 2)}" y="${U(bh + 10 - hgt)}" font-size="9" text-anchor="middle" font-weight="700" class="card-t">${esc(d.vl ?? fmtNum(d.v, p.dp))}</text>`
          + `<text x="${U(x + bw / 2)}" y="${bh + 26}" font-size="9" text-anchor="middle" class="pl-tick">${esc(d.l)}</text></g>`;
      });
      return s;
    });
  },
  table(p) {
    const cols = p.cols || []; const rows = p.rows || []; const fs = p.fs || 10, rh = fs + 9;
    const cw = cols.map((c, j) => p.colW?.[j] || Math.max(textW(c, fs) , ...rows.map(r => textW(r[j], fs))) + 14);
    const w = Math.max(cw.reduce((a, b) => a + b, 0) + 16, titleW(p.title)), h = (p.title ? 22 : 0) + (rows.length + 1) * rh + 14;
    return panelFrame(p, w, h, (iw) => {
      let s = ''; let x = 8;
      const xs = cw.map(c => { const r = x; x += c; return r; });
      cols.forEach((c, j) => { s += `<text x="${U(xs[j] + 6)}" y="${U(7 + rh * 0.68)}" font-size="${fs - 0.5}" font-weight="800" class="panel-title">${esc(c)}</text>`; });
      s += `<path d="M6 ${U(7 + rh)} H${iw - 6}" class="panel-rule"/>`;
      rows.forEach((r, i) => {
        const y = 7 + (i + 1) * rh;
        const hc = p.hl?.[i];
        const a = p.rowA?.[i] ?? 1;
        if (hc) s += `<rect x="5" y="${U(y + 1)}" width="${iw - 10}" height="${rh - 1}" rx="3" fill="${soft(hc)}" opacity="${a}"/>`;
        r.forEach((v, j) => { const cc = p.cellC?.[`${i},${j}`]; s += `<text x="${U(xs[j] + 6)}" y="${U(y + rh * 0.7)}" font-size="${fs}" class="card-t" opacity="${a}" ${cc ? `style="fill:${col(cc)};font-weight:800"` : ''}>${esc(fmtNum(v, p.dp))}</text>`; });
      });
      return s;
    });
  },
  net(p) {
    const layers = p.layers || [2, 3, 1]; const w = p.w || 240, h = p.h || 150;
    return panelFrame(p, w, h, (iw, ih) => {
      const top = 10, bot = ih - (p.labels ? 20 : 10);
      const lx = i => U(24 + (i * (iw - 48)) / Math.max(1, layers.length - 1));
      const ny = (n, j) => U(top + ((j + 0.5) * (bot - top)) / n);
      const act = p.act || {}; const drop = new Set(p.drop || []);
      let s = '';
      for (let i = 0; i < layers.length - 1; i++) {
        const hl = p.edgeHL === i; const dir = p.dir === 'back' ? C.r : C.g;
        for (let a = 0; a < layers[i]; a++) for (let b = 0; b < layers[i + 1]; b++) {
          const dead = drop.has(`${i},${a}`) || drop.has(`${i + 1},${b}`);
          const wgt = p.wt?.[`${i},${a},${b}`];
          const stroke = dead ? 'var(--line-strong)' : hl ? dir : wgt != null ? (wgt >= 0 ? C.b : C.o) : 'var(--muted-2)';
          const sw = wgt != null ? U(0.6 + Math.min(2.4, Math.abs(wgt) * 2)) : hl ? 1.6 : 0.8;
          s += `<path d="M${lx(i)} ${ny(layers[i], a)} L${lx(i + 1)} ${ny(layers[i + 1], b)}" stroke="${stroke}" stroke-width="${sw}" opacity="${dead ? 0.35 : hl ? 0.85 : 0.5}"/>`;
        }
      }
      layers.forEach((n, i) => {
        for (let j = 0; j < n; j++) {
          const key = `${i},${j}`; const v = act[key] ?? act[`${i}`]; const dead = drop.has(key);
          const fill = dead ? 'var(--c-f1e8db)' : v != null ? heatColor(v, 'g') : (p.nodeC?.[i] ? soft(p.nodeC[i]) : 'var(--c-fbf7f1)');
          s += `<circle cx="${lx(i)}" cy="${ny(n, j)}" r="${p.r || 9}" fill="${fill}" stroke="var(--ink)" stroke-width="1.4"/>`;
          if (dead) s += `<path d="M${lx(i) - 5} ${ny(n, j) - 5} l10 10 m0 -10 l-10 10" stroke="${C.r}" stroke-width="1.6"/>`;
          if (p.vals?.[key] != null) s += `<text x="${lx(i)}" y="${U(ny(n, j) + 3)}" font-size="8" text-anchor="middle" font-weight="700" class="card-t">${esc(p.vals[key])}</text>`;
        }
        if (p.labels?.[i]) s += `<text x="${lx(i)}" y="${ih - 6}" font-size="9" text-anchor="middle" class="pl-tick">${esc(p.labels[i])}</text>`;
      });
      return s;
    });
  },
  meter(p) {
    const items = p.items || [{ l: p.l || '', v: p.v || 0 }];
    const w = p.w || Math.max(200, ...items.map(it => textW(it.l, 9.5) + textW(String(it.vl ?? '100%'), 9.5) + 44));
    const h = (p.title ? 22 : 0) + items.length * 26 + 12;
    return panelFrame(p, w, h, (iw) => items.map((it, i) => {
      const y = 8 + i * 26; const bw = iw - 20; const v = clamp(it.v, 0, 1);
      return `<text x="10" y="${y + 8}" font-size="9.5" font-weight="700" class="card-t">${esc(it.l)}</text><text x="${iw - 10}" y="${y + 8}" font-size="9.5" text-anchor="end" font-weight="800" class="card-t">${esc(it.vl ?? Math.round(v * 100) + '%')}</text>`
        + `<rect x="10" y="${y + 12}" width="${bw}" height="8" rx="4" class="meter-bg"/><rect x="10" y="${y + 12}" width="${U(Math.max(0.001, bw * v))}" height="8" rx="4" fill="${soft(it.c || 'g')}" stroke="${col(it.c || 'g')}" stroke-width="1.2"/>`;
    }).join(''));
  },
  text(p) {
    const fs = p.fs || 13; const [ax, ay] = p.at ? p.at : W(p.x || 0, p.y || 0, p.z || 0);
    const lines = String(p.t || '').split('\n');
    const body = lines.map((ln, i) => `<text x="${U(ax)}" y="${U(ay + i * fs * 1.3)}" font-size="${fs}" font-weight="${p.fw || 800}" text-anchor="${p.anchor || 'middle'}" class="free-t halo-t" ${p.c ? `style="fill:${col(p.c)}"` : ''}>${esc(ln)}</text>`).join('');
    const w = Math.max(...lines.map(l => textW(l, fs)));
    return { body, label: '', base: [ax, ay], footR: w / 2, port: { x: ax, y: ay - fs * 0.35, r: w / 2 + 6 }, shadow: null };
  },
  heat(p) {
    const vals = p.vals || [[0]]; const cs = p.cell || 26; const n = vals.length, m = vals[0].length;
    const rl = p.rowLabels ? Math.max(...p.rowLabels.map(s => textW(s, 9))) + 10 : 0;
    const ct = p.colLabels ? Math.max(...p.colLabels.map(s => textW(s, 9))) * 0.75 + 12 : 0;
    const w = Math.max(rl + m * cs + 20, titleW(p.title)), h = (p.title ? 22 : 0) + ct + n * cs + 16;
    return panelFrame(p, w, h, () => {
      let s = ''; const ox = 10 + rl, oy = 6 + ct;
      if (p.colLabels) p.colLabels.forEach((t, j) => { const x = U(ox + j * cs + cs / 2 + 3), y = oy - 4; s += `<text x="${x}" y="${y}" font-size="9" transform="rotate(-40 ${x} ${y})" class="pl-tick">${esc(t)}</text>`; });
      vals.forEach((r, i) => {
        if (p.rowLabels) s += `<text x="${ox - 5}" y="${U(oy + i * cs + cs / 2 + 3)}" font-size="9" text-anchor="end" class="pl-tick${p.rowHL === i ? ' strong' : ''}">${esc(p.rowLabels[i])}</text>`;
        r.forEach((v, j) => {
          const masked = p.mask && j > i;
          s += `<rect x="${U(ox + j * cs + 1)}" y="${U(oy + i * cs + 1)}" width="${cs - 2}" height="${cs - 2}" rx="3" fill="${masked ? 'var(--c-f1e8db)' : heatColor(v, p.c || 'p')}" class="cell" opacity="${p.rowHL != null && p.rowHL !== i ? 0.45 : 1}"/>`;
          if (p.showV && !masked) s += `<text x="${U(ox + j * cs + cs / 2)}" y="${U(oy + i * cs + cs / 2 + 3)}" font-size="8" text-anchor="middle" class="card-t">${v.toFixed(2).replace(/^0/, '')}</text>`;
        });
      });
      return s;
    });
  },
};
function niceStep([a, b]) { const r = b - a; const raw = r / 5; const p = 10 ** Math.floor(Math.log10(raw)); const m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
function fmtTick(v) { const r = Math.round(v * 1000) / 1000; return Math.abs(r) >= 1000 ? (r / 1000) + 'k' : String(r); }
const HEAT_BASE = { p: [124, 99, 208], g: [63, 164, 86], b: [47, 134, 206], o: [232, 131, 77], r: [214, 69, 65], t: [42, 157, 143] };
export function heatColor(v, c = 'p') {
  const [r, g, b] = HEAT_BASE[c] || HEAT_BASE.p; const t = clamp(v, 0, 1);
  const mix = (a, bb) => Math.round(a + (bb - a) * (0.12 + 0.88 * t));
  return `rgb(${mix(250, r)},${mix(244, g)},${mix(234, b)})`;
}

export const RENDERERS = { ...iso, ...panels };
export const ISO_TYPES = new Set(Object.keys(iso));
export function renderEntity(id, p) {
  const fn = RENDERERS[p.type] || RENDERERS.block;
  return fn({ ...p, _id: id });
}

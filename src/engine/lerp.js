// Deep interpolation of scene props. Numbers and #rrggbb colours blend; strings switch at the midpoint;
// keyed objects that gain or lose keys fade them with an `_a` alpha so sub-items enter and leave smoothly.
const HEX = /^#([0-9a-f]{6})$/i;
const hexToRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgbToHex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
export function lerpDeep(a, b, t) {
  if (t >= 1) return b;
  if (t <= 0 && a !== undefined) return a;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (typeof a === 'string' && typeof b === 'string') {
    if (HEX.test(a) && HEX.test(b)) { const x = hexToRgb(a), y = hexToRgb(b); return rgbToHex(x.map((v, i) => v + (y[i] - v) * t)); }
    return t < 0.5 ? a : b;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length === b.length) return b.map((v, i) => lerpDeep(a[i], v, t));
    // Different lengths: keep shared prefix blending, fade new items in / old items out.
    const n = Math.max(a.length, b.length); const out = [];
    for (let i = 0; i < n; i++) {
      if (i < a.length && i < b.length) out.push(lerpDeep(a[i], b[i], t));
      else if (i < b.length) out.push(withAlpha(b[i], t));
      else if (t < 0.5) out.push(withAlpha(a[i], 1 - t * 2));
    }
    return out;
  }
  if (isObj(a) && isObj(b)) {
    const out = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (k in a && k in b) out[k] = lerpDeep(a[k], b[k], t);
      else if (k in b) out[k] = withAlpha(b[k], t);
      else out[k] = withAlpha(a[k], 1 - t);
    }
    return out;
  }
  return t < 0.5 ? (a === undefined ? b : a) : b;
}
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function withAlpha(v, a) { return isObj(v) ? { ...v, _a: (v._a ?? 1) * a } : v; }
export function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b || !a || !b || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) if (!deepEqual(a[k], b[k])) return false;
  return true;
}
// True when any visible text differs, so the renderer cross-fades labels (spec 9.1).
export function textChanged(a, b) {
  if (typeof a === 'string' && typeof b === 'string') return a !== b && !HEX.test(a);
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (k !== 'type' && k !== 'tone' && k !== 'color' && k !== 'c' && textChanged(a[k], b[k])) return true;
    return false;
  }
  return false;
}

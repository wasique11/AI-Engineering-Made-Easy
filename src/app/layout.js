// Layout mode and desktop zoom (spec 7.1). The head script sets the first value before paint.
const DESIGN = { w: 1672, h: 920 };
const layoutOf = (w, h) => (w >= 1200 && h >= 560 ? 'desktop' : w >= 960 && h >= 600 ? 'tablet' : 'stack');
const subs = new Set();
export const onLayout = fn => { subs.add(fn); return () => subs.delete(fn); };
export const currentLayout = () => document.documentElement.dataset.layout;
export function applyLayout(win) {
  const d = document.documentElement;
  const mode = layoutOf(innerWidth, innerHeight);
  const changed = d.dataset.layout !== mode;
  if (changed) { d.classList.add('is-relaid'); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('is-relaid'))); }
  d.dataset.layout = mode;
  if (win) {
    if (mode === 'desktop') {
      const z = Math.min(1, innerWidth / DESIGN.w, innerHeight / DESIGN.h);
      win.style.zoom = z; win.style.width = `${innerWidth / z}px`; win.style.height = `${innerHeight / z}px`;
    } else { win.style.zoom = ''; win.style.width = ''; win.style.height = ''; }
  }
  if (changed) for (const fn of subs) fn(mode);
}
export function initLayout(win) {
  applyLayout(win);
  let raf = 0;
  addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => applyLayout(win)); });
}

// Isometric projection (2:1) from spec section 6: one grid unit is 14px across and 7px down.
import { U } from './easing.js';
export const W = (x, y, z = 0) => [U(14 * (x + y)), U(7 * (x - y) - z)];
export const pt = (p) => `${p[0]},${p[1]}`;
// Plane transforms. Floor plane in grid units: (u along x, v along y).
export const floorMatrix = (x, y, z = 0) => { const [X, Y] = W(x, y, z); return `matrix(14 7 14 -7 ${X} ${Y})`; };
// Vertical plane running along x (front-left face) and along y (front-right face), local units are px.
export const faceX = (X, Y) => `matrix(1 0.5 0 1 ${U(X)} ${U(Y)})`;
export const faceY = (X, Y) => `matrix(1 -0.5 0 1 ${U(X)} ${U(Y)})`;
// Prism corners. Returns screen points for the ground and top rings.
export function prism(x, y, w, d, z, h) {
  const g = [W(x, y, z), W(x + w, y, z), W(x + w, y + d, z), W(x, y + d, z)];
  const t = [W(x, y, z + h), W(x + w, y, z + h), W(x + w, y + d, z + h), W(x, y + d, z + h)];
  return { g, t };
}
export const poly = pts => pts.map(pt).join(' ');
// An iso diamond (footprint) as a polygon string, used for spotlights and shadows.
export const diamond = (x, y, w, d, z = 0) => poly([W(x, y, z), W(x + w, y, z), W(x + w, y + d, z), W(x, y + d, z)]);

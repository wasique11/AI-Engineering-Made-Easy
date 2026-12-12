// Easing functions and helpers, exact values from spec section 8.1.
export const inOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const outCubic = t => 1 - (1 - t) ** 3;
export const inCubic = t => t * t * t;
export const backOutWKS = t => 1 + 2.35 * (t - 1) ** 3 + 1.35 * (t - 1) ** 2;
export const backOutPE = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
export const linear = t => t;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = v => Math.max(0, Math.min(1, v));
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const U = v => Math.round(v * 100) / 100;

// The stage: one SVG, one requestAnimationFrame loop, a scene-diff engine (spec section 9)
// and packet glides with camera follow (spec section 10). All motion runs on an engine clock
// that obeys the global speed and pause, so play, pause and speed controls affect everything.
import { inOutCubic, outCubic, inCubic, backOutWKS, backOutPE, lerp, clamp01, clamp, U } from './easing.js';
import { W, diamond } from './iso.js';
import { renderEntity, gradientDefs, ISO_TYPES, pill, col, esc, INK } from './shapes.js';
import { lerpDeep, textChanged, deepEqual } from './lerp.js';

export const T = { exit: 420, move: 820, enter: 680, stagger: 130, draw: 560 };
const SPEED = 0.21, HOP_WAIT = 140, CAMERA_MS = 1100, FRAME_PAD = 14;
const TRAIL = [10, 20, 30];
const FLOW_SPEED = 155, KIND = { heavy: 0.7, ping: 0.85, slow: 0.32 };
const PACKET = { request: '#f3b47f', response: '#9fd28f', message: '#efb041', attack: '#e5534b', fail: '#e5534b', user: '#b79ce6', mine: '#b79ce6', heavy: '#e8834d', ok: '#3fa456', data: '#8ec5ec', token: '#cbbae6', slow: '#efb041', ping: '#f4fbef' };
export const packetColor = c => PACKET[c] || col(c) || PACKET.request;
const NS = 'http://www.w3.org/2000/svg';
const MARKERS = { ink: 'var(--ink)', g: '#3fa456', r: '#c0392b', o: '#e8834d', b: '#2f86ce', p: '#7c63d0', y: '#c8923a', m: '#b0a698' };
const reduceQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
export const prefersReduced = () => reduceQuery.matches || document.documentElement.dataset.motion === 'reduce';

const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

export class Stage {
  constructor(host, { interactive = true, onZoom, onLegend } = {}) {
    this.host = host; this.interactive = interactive; this.onZoom = onZoom || (() => {}); this.onLegend = onLegend;
    this.speed = 1; this.paused = false; this.et = 0; this.last = null;
    this.tweens = new Set(); this.ents = new Map(); this.links = new Map();
    this.flows = []; this.flowPackets = new Set(); this.activeLanes = new Map();
    this.cam = { x: -200, y: -150, w: 400, h: 300 }; this.camTween = null; this.userView = null; this.frameIds = null;
    this.sortDirty = true; this.destroyed = false; this.uid = Math.random().toString(36).slice(2, 7);
    this.build();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.svg);
    if (interactive) this.bindInput();
  }

  build() {
    const id = this.uid;
    const svg = this.svg = el('svg', { class: 'stage-svg', preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'Animated lesson diagram' });
    const markers = Object.entries(MARKERS).map(([k, c]) => `<marker id="mk-${k}-${id}" viewBox="0 0 10 10" markerWidth="5.2" markerHeight="5.2" refX="8.6" refY="5" orient="auto-start-reverse" markerUnits="strokeWidth"><path d="M1,1.2 L9,5 L1,8.8 Z" style="fill:${c}"/></marker>`).join('');
    svg.innerHTML = `<defs>${gradientDefs()}${markers}
      <pattern id="iso-grid-${id}" patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14"><path d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke="#a8916f" stroke-opacity=".3" stroke-width=".8"/></pattern>
      <radialGradient id="grid-fade-${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="400"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".42" stop-color="#fff" stop-opacity=".92"/><stop offset=".78" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="grid-mask-${id}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#grid-fade-${id})"/></mask>
      </defs>`;
    this.gridFade = svg.querySelector(`#grid-fade-${id}`);
    this.L = {};
    for (const name of ['grid', 'floor', 'links', 'packets', 'ents', 'over', 'notes']) this.L[name] = el('g', { class: `layer-${name}` }, svg);
    el('rect', { x: -5000, y: -5000, width: 10000, height: 10000, fill: `url(#iso-grid-${id})`, mask: `url(#grid-mask-${id})` }, this.L.grid);
    this.measure = el('g', { opacity: 0, 'aria-hidden': 'true', style: 'pointer-events:none' }, svg);
    this.host.appendChild(svg);
  }

  // ---------- clock and tweens ----------
  tween(dur, onFrame = () => {}, { delay = 0, ease = t => t, token } = {}) {
    return new Promise(done => {
      const tw = { start: this.et + delay * 1, dur: prefersReduced() ? 0 : dur, delay, onFrame, ease, done, token };
      if (prefersReduced()) { tw.start = this.et; }
      this.tweens.add(tw);
    });
  }
  wait(ms, token) { return this.tween(ms, undefined, { token }); }
  waitReal(ms, token) { // pacing waits (autoplay) still apply under reduced motion
    return new Promise(done => { const tw = { start: this.et, dur: ms, onFrame: () => {}, ease: t => t, done, token, keep: true }; this.tweens.add(tw); });
  }
  finishAll() {
    // Jump every running tween to its end state so rapid clicks never stack animations.
    let guard = 0;
    while (this.tweens.size && guard++ < 20) {
      const list = [...this.tweens]; this.tweens.clear();
      for (const tw of list) { try { tw.onFrame(tw.ease(1)); } catch (e) { console.error(e); } tw.done(); }
    }
  }
  cancelEvents() { for (const p of [...this.evPackets || []]) p.remove(); this.evPackets = new Set(); this.L.notes.replaceChildren(); this.activeLanes.clear(); for (const l of this.links.values()) this.styleLane(l); }
  setSpeed(s) { this.speed = s; }
  setPaused(p) { this.paused = p; this.host.classList.toggle('is-paused', p); }

  loop(now) {
    if (this.destroyed) return;
    const dtReal = this.last == null ? 16 : Math.min(50, now - this.last);
    this.last = now;
    const dt = this.paused ? 0 : dtReal * this.speed;
    this.et += dt;
    // tweens
    if (this.tweens.size) {
      for (const tw of [...this.tweens]) {
        if (tw.token && tw.token.cancelled) { this.tweens.delete(tw); tw.done(); continue; }
        if (this.et < tw.start) continue;
        const t = tw.dur > 0 ? clamp01((this.et - tw.start) / tw.dur) : 1;
        try { tw.onFrame(tw.ease(t)); } catch (e) { console.error(e); }
        if (t >= 1) { this.tweens.delete(tw); tw.done(); }
      }
    }
    // entities that changed this frame
    for (const e of this.ents.values()) if (e.dirty) this.renderEnt(e);
    if (this.sortDirty) this.depthSort();
    for (const l of this.links.values()) if (l.dirty || this.ents.get(l.def.from)?.moved || this.ents.get(l.def.to)?.moved) this.layoutLink(l);
    for (const e of this.ents.values()) e.moved = false;
    if (dt > 0) this.advanceFlows(dt / 1000);
    this.raf = requestAnimationFrame(this.loop);
  }

  // ---------- scene diff ----------
  async setScene(scene, { instant = false } = {}) {
    this.finishAll();
    this.cancelEvents();
    const reduced = prefersReduced() || instant;
    const nextEnts = scene.ents || {};
    this.sceneEnts = nextEnts; this.sceneLinks = scene.links || {};
    const nextLinks = Object.fromEntries(Object.entries(scene.links || {}).filter(([, l]) => nextEnts[l.from] && nextEnts[l.to] && !nextEnts[l.from].hidden && !nextEnts[l.to].hidden));
    const exits = [], moves = [], enters = [];
    for (const [id, e] of this.ents) if (!nextEnts[id] || nextEnts[id].hidden) exits.push(e);
    for (const [id, p] of Object.entries(nextEnts)) {
      if (p.hidden) continue;
      const cur = this.ents.get(id);
      if (!cur) enters.push([id, p]);
      else if (!deepEqual(cur.target, p)) moves.push([cur, p]);
    }
    const exitDelay = exits.length ? T.exit * 0.55 : 0;
    const enterBase = moves.length ? exitDelay + T.move * 0.75 : exits.length ? T.exit * 0.7 : 0;
    const proms = [];
    // exits
    for (const e of exits) {
      this.ents.delete(e.id);
      if (reduced) { e.remove(); continue; }
      const startLift = e.lift, startOp = e.opacity; const endLift = e.iso ? -22 : -10;
      proms.push(this.tween(T.exit, t => { e.lift = lerp(startLift, endLift, t); e.opacity = startOp * (1 - t); e.dirtyT = true; this.applyT(e); }, { ease: inOutCubic }).then(() => e.remove()));
    }
    // links removed
    for (const [id, l] of this.links) if (!nextLinks[id]) {
      this.links.delete(id);
      if (reduced) l.remove(); else proms.push(this.tween(300, t => { l.g.setAttribute('opacity', U(1 - t)); }).then(() => l.remove()));
    }
    // moves
    for (const [e, p] of moves) {
      const from = e.props, to = p; e.target = p;
      const tc = textChanged(from, to);
      if (reduced) { e.props = to; e.textAlpha = 1; e.dirty = true; e.moved = true; continue; }
      proms.push(this.tween(T.move, t => {
        e.props = lerpDeep(from, to, t); e.textAlpha = tc ? (t < 0.42 ? 1 - t / 0.42 : t < 0.55 ? 0 : Math.min(1, (t - 0.55) / 0.4)) : 1;
        e.dirty = true; e.moved = true; this.sortDirty = true;
      }, { delay: exitDelay, ease: inOutCubic }));
      e.changed = true;
    }
    // enters, back to front
    enters.sort((a, b) => this.baseY(a[1]) - this.baseY(b[1]));
    enters.forEach(([id, p], i) => {
      const e = this.makeEnt(id, p);
      const endLift = p.lift || 0;
      const startLift = p.type === 'person' || p.type === 'phone' || p.type === 'laptop' ? 40 : e.iso ? 120 : -14;
      e.changed = true;
      if (reduced) { e.lift = endLift; e.opacity = 1; this.applyT(e); return; }
      e.lift = startLift; e.opacity = 0; this.applyT(e);
      proms.push(this.tween(T.enter, t => { e.lift = lerp(startLift, endLift, backOutWKS(t)); e.opacity = outCubic(t); this.applyT(e); e.moved = true; }, { delay: enterBase + i * T.stagger }));
    });
    this.sortDirty = true;
    // camera
    this.frameIds = scene.frame || null;
    const target = this.computeFrame(nextEnts, scene.frame);
    if (target) {
      if (reduced || !this.hasFramed) { this.setCam(target); this.hasFramed = true; }
      else if (!this.userView) proms.push(this.camTo(target, T.move, exits.length ? T.exit * 0.4 : 0));
    }
    // links new or changed
    const linkStart = Math.max(exitDelay + T.move * 0.6, enters.length ? enterBase + (enters.length - 1) * T.stagger + T.enter * 0.5 : 0);
    let ni = 0;
    for (const [id, def] of Object.entries(nextLinks)) {
      const cur = this.links.get(id);
      if (cur && deepEqual(cur.def, def)) continue;
      if (cur) { cur.def = def; cur.dirty = true; this.styleLane(cur); continue; }
      const l = this.makeLink(id, def);
      if (reduced) { l.draw = 1; l.dirty = true; continue; }
      l.draw = 0; l.dirty = true;
      proms.push(this.tween(T.draw, t => { l.draw = t; l.dirty = true; }, { delay: linkStart + 60 + ni * 90, ease: outCubic }));
      ni++;
    }
    // flows stop during transition
    this.flows = [];
    for (const p of this.flowPackets) p.g.remove(); this.flowPackets.clear();
    await Promise.all(proms);
    if (this.destroyed) return;
    // settle: spotlight changed entities and start ambient flows
    if (!reduced) for (const e of this.ents.values()) if (e.changed) this.spotlight(e);
    for (const e of this.ents.values()) e.changed = false;
    this.flows = (scene.flows || []).map(f => ({ ...f, acc: 0.6 }));
  }

  baseY(p) { return p.at ? p.at[1] + 1000 : W(p.x || 0, p.y || 0, 0)[1]; }

  makeEnt(id, p) {
    const g = el('g', { class: `ent ent-${p.type || 'block'}`, 'data-id': id }, this.L.ents);
    const lift = el('g', {}, g);
    const lbl = el('g', { class: 'ent-lbl' }, this.L.over);
    const lblLift = el('g', {}, lbl);
    const sh = el('g', {}, this.L.floor);
    const e = { id, g, lift: 0, opacity: 1, liftG: lift, lbl, lblLift, sh, props: p, target: p, textAlpha: 1, iso: ISO_TYPES.has(p.type || 'block'), dirty: true, moved: true,
      remove: () => { g.remove(); lbl.remove(); sh.remove(); } };
    this.ents.set(id, e);
    this.renderEnt(e);
    return e;
  }
  renderEnt(e) {
    const p = e.props;
    const geo = renderEntity(e.id, p);
    e.geo = geo;
    e.liftG.innerHTML = geo.body;
    e.lblLift.innerHTML = geo.label;
    if (e.textAlpha < 1) { for (const t of e.liftG.querySelectorAll('text')) t.setAttribute('opacity', U(e.textAlpha)); e.lblLift.setAttribute('opacity', U(e.textAlpha)); }
    else e.lblLift.removeAttribute('opacity');
    e.g.classList.toggle('is-dim', !!p.dim);
    e.g.classList.toggle('is-hl', !!p.glow);
    e.g.classList.toggle('shake', !!p.shake);
    e.g.classList.toggle('bob', !!p.bob);
    e.dirty = false; e.moved = true;
    this.applyT(e);
  }
  applyT(e) {
    const tr = `translate(0 ${U(-e.lift)})`;
    e.liftG.setAttribute('transform', tr); e.lblLift.setAttribute('transform', tr);
    const op = U(e.opacity * (e.props.dim ? 0.35 : 1) * (e.props.op ?? 1));
    e.g.setAttribute('opacity', op); e.lbl.setAttribute('opacity', op);
    const s = e.geo.shadow;
    if (s) e.sh.innerHTML = `<ellipse class="contact" cx="${U(s[0])}" cy="${U(s[1])}" rx="${U(s[2])}" ry="${U(s[3])}" opacity="${U(0.22 * (1 - Math.min(1, Math.max(0, e.lift) / 140) * 0.85) * e.opacity)}"/>`;
    else e.sh.innerHTML = '';
  }
  depthSort() {
    const list = [...this.ents.values()].sort((a, b) => (a.props.zi || 0) - (b.props.zi || 0) || (a.geo.base[1] - b.geo.base[1]));
    for (const e of list) { this.L.ents.appendChild(e.g); this.L.over.appendChild(e.lbl); }
    this.sortDirty = false;
  }
  spotlight(e) {
    const p = e.props; let s;
    if (e.iso && p.x != null) {
      const w = p.w || (p.type === 'db' ? 2.2 : 2), d = p.d || 2;
      const ox = p.type === 'db' || p.type === 'person' || p.type === 'ball' || p.type === 'lock' || p.type === 'shield' || p.type === 'cloud' ? -w / 2 : 0;
      s = el('polygon', { points: diamond(p.x + ox - 0.4, p.y + (ox ? -d / 2 : 0) - 0.4, w + 0.8, d + 0.8), class: 'spot' }, this.L.floor);
    } else if (e.geo.port.box) {
      const b = e.geo.port.box; s = el('rect', { x: b.x - 6, y: b.y - 6, width: b.w + 12, height: b.h + 12, rx: 14, class: 'spot spot-panel' }, this.L.floor);
    } else return;
    setTimeout(() => s.remove(), 1600);
  }

  // ---------- links ----------
  makeLink(id, def) {
    const g = el('g', { class: 'link' }, this.L.links);
    const path = el('path', { class: 'link-path' }, g);
    const label = el('g', { class: 'link-lbl' }, this.L.over);
    const l = { id, def, g, path, label, draw: 1, len: 0, dirty: true, remove: () => { g.remove(); label.remove(); } };
    this.links.set(id, l);
    this.styleLane(l);
    return l;
  }
  styleLane(l) {
    const d = l.def; const st = d.style || 'solid';
    l.path.setAttribute('class', `link-path ls-${st}`);
    const active = this.activeLanes.get(l.id);
    if (active) { l.path.classList.add('is-active'); l.path.style.stroke = active.color; }
    else l.path.style.stroke = d.c ? col(d.c) : '';
    l.g.setAttribute('opacity', d.op ?? 1);
  }
  portOf(id) {
    const e = this.ents.get(id);
    if (!e) return null;
    const p = e.geo.port;
    return { x: p.x, y: p.y - Math.max(0, e.lift), r: p.r, box: p.box };
  }
  layoutLink(l) {
    const d = l.def; const a = this.portOf(d.from), b = this.portOf(d.to);
    l.dirty = false;
    if (!a || !b) { l.path.setAttribute('d', ''); return; }
    const pts = [[a.x, a.y], ...(d.via || []).map(v => W(v[0], v[1], v[2] || 0)), [b.x, b.y]];
    trimEnd(pts, 0, a, d.trimA); trimEnd(pts, pts.length - 1, b, d.trimB);
    const dstr = roundedPath(pts, d.via ? 9 : 0, d.curve);
    l.path.setAttribute('d', dstr);
    l.len = l.path.getTotalLength();
    const draw = l.draw;
    if (draw < 1) { l.path.style.strokeDasharray = `${U(l.len)} ${U(l.len)}`; l.path.style.strokeDashoffset = U(l.len * (1 - draw)); }
    else { l.path.style.strokeDasharray = ''; l.path.style.strokeDashoffset = ''; }
    const heads = d.heads ?? 'end'; const active = this.activeLanes.get(l.id);
    const mk = active ? active.mk : markerKey(d);
    const mref = `url(#mk-${mk}-${this.uid})`;
    if (draw > 0.97 && heads !== 'none') {
      if (heads === 'end' || heads === 'both') l.path.setAttribute('marker-end', mref); else l.path.removeAttribute('marker-end');
      if (heads === 'start' || heads === 'both') l.path.setAttribute('marker-start', mref); else l.path.removeAttribute('marker-start');
    } else { l.path.removeAttribute('marker-end'); l.path.removeAttribute('marker-start'); }
    if (d.label) {
      const mid = l.path.getPointAtLength(l.len * (d.lpos ?? 0.5));
      const a2 = clamp01((draw - 0.6) / 0.4);
      l.label.innerHTML = pill(mid.x, mid.y - 9, d.label, { fs: 9.5, icon: d.icon });
      l.label.setAttribute('opacity', U(a2 * (d.op ?? 1)));
    } else l.label.innerHTML = '';
  }

  // ---------- camera ----------
  stageSize() { const r = this.svg.getBoundingClientRect(); const z = parseFloat(getComputedStyle(this.svg.closest('.window') || document.body).zoom) || 1; return { w: Math.max(50, r.width / (z || 1)), h: Math.max(50, r.height / (z || 1)) }; }
  computeFrame(ents, frameIds) {
    const ids = frameIds && frameIds.length ? frameIds : Object.keys(ents).filter(k => !ents[k].hidden && !ents[k].noFrame);
    if (!ids.length) return null;
    let markup = '';
    for (const id of ids) { const p = ents[id]; if (!p) continue; const g = renderEntity(id, { ...p, lift: 0 }); markup += g.body + g.label; }
    this.measure.innerHTML = markup;
    let bb; try { bb = this.measure.getBBox(); } catch { bb = null; }
    this.measure.innerHTML = '';
    if (!bb || !bb.width) return null;
    return this.fitBox({ x: bb.x - FRAME_PAD, y: bb.y - FRAME_PAD, w: bb.width + FRAME_PAD * 2, h: bb.height + FRAME_PAD * 2 });
  }
  fitBox(b) {
    const { w: sw, h: sh } = this.stageSize();
    let z = Math.min((sw - 32) / b.w, (sh - 32) / b.h);
    z = clamp(Math.floor(z / 0.05) * 0.05, 0.3, 1.6);
    if (sw < 520) z = Math.max(z, Math.min((sw - 16) / b.w, (sh - 16) / b.h)); // phones: use the room
    const w = sw / z, h = sh / z;
    this.lastFit = { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w, h, box: b };
    return { ...this.lastFit };
  }
  setCam(c) {
    this.cam = { x: c.x, y: c.y, w: c.w, h: c.h };
    this.svg.setAttribute('viewBox', `${U(c.x)} ${U(c.y)} ${U(c.w)} ${U(c.h)}`);
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
    this.gridFade.setAttribute('cx', U(cx)); this.gridFade.setAttribute('cy', U(cy / 0.6)); this.gridFade.setAttribute('r', U(0.56 * c.w));
    this.gridFade.setAttribute('gradientTransform', 'scale(1 0.6)');
    const { w: sw } = this.stageSize();
    this.svg.style.setProperty('--ls', clamp(700 / sw, 1, 1.8) * (c.w / sw) > 1 ? String(clamp(700 / sw, 1, 1.8)) : '1');
  }
  camTo(target, dur = CAMERA_MS, delay = 0, token) {
    if (this.camTween) this.camTween.cancelled = true;
    const tok = this.camTween = { cancelled: false };
    const from = { ...this.cam };
    return this.tween(dur, t => { if (tok.cancelled || token?.cancelled) return; this.setCam({ x: lerp(from.x, target.x, t), y: lerp(from.y, target.y, t), w: lerp(from.w, target.w, t), h: lerp(from.h, target.h, t) }); }, { delay, ease: inOutCubic });
  }
  currentFrame() { const ents = {}; for (const [id, e] of this.ents) ents[id] = e.target; return this.computeFrame(ents, this.frameIds); }
  resize() {
    const r = this.svg.getBoundingClientRect(); const key = `${Math.round(r.width)}x${Math.round(r.height)}`;
    if (key === this.sizeKey || !r.width) return; this.sizeKey = key;
    if (this.camTween) this.camTween.cancelled = true;
    if (this.userView) { this.userView = null; this.onZoom(false); }
    const f = this.currentFrame(); if (f) this.setCam(f);
  }
  fit(animated = true) {
    this.userView = null; this.onZoom(false);
    const f = this.currentFrame(); if (!f) return;
    if (animated && !prefersReduced()) this.camTo(f, 360); else this.setCam(f);
  }
  zoomAt(factor, px, py) {
    const { w: sw, h: sh } = this.stageSize(); const c = this.cam;
    const wx = c.x + (px / sw) * c.w, wy = c.y + (py / sh) * c.h;
    const fitW = this.lastFit ? this.lastFit.w : c.w;
    const nw = clamp(c.w / factor, fitW / 6, fitW * 1.5), nh = nw * (c.h / c.w);
    const nc = { x: wx - (px / sw) * nw, y: wy - (py / sh) * nh, w: nw, h: nh };
    this.userView = nc; this.setCam(nc); this.onZoom(Math.abs(nw - fitW) > 1);
  }
  bindInput() {
    const svg = this.svg; const pts = new Map(); let lastPinch = null, drag = null;
    const local = ev => { const r = svg.getBoundingClientRect(); const { w: sw } = this.stageSize(); const k = sw / r.width; return [(ev.clientX - r.left) * k, (ev.clientY - r.top) * k]; };
    svg.addEventListener('wheel', ev => {
      if (ev.ctrlKey || ev.metaKey) { ev.preventDefault(); const [x, y] = local(ev); this.zoomAt(Math.exp(-ev.deltaY * 0.01), x, y); }
      else if (this.userView) { ev.preventDefault(); const { w: sw } = this.stageSize(); const k = this.cam.w / sw; const nc = { ...this.cam, x: this.cam.x + ev.deltaX * k, y: this.cam.y + ev.deltaY * k }; this.userView = nc; this.setCam(nc); }
    }, { passive: false });
    svg.addEventListener('dblclick', ev => { const [x, y] = local(ev); if (this.userView) this.fit(); else this.zoomAt(2, x, y); });
    svg.addEventListener('pointerdown', ev => {
      pts.set(ev.pointerId, local(ev)); svg.setPointerCapture?.(ev.pointerId);
      if (pts.size === 1 && this.userView) { drag = { p: local(ev), cam: { ...this.cam } }; this.host.classList.add('is-dragging'); }
    });
    svg.addEventListener('pointermove', ev => {
      if (!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, local(ev));
      if (pts.size === 2) {
        const [a, b] = [...pts.values()]; const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (lastPinch) this.zoomAt(dist / lastPinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        lastPinch = dist; drag = null;
      } else if (drag) {
        const [x, y] = local(ev); const { w: sw } = this.stageSize(); const k = this.cam.w / sw;
        const nc = { ...drag.cam, x: drag.cam.x - (x - drag.p[0]) * k, y: drag.cam.y - (y - drag.p[1]) * k }; this.userView = nc; this.setCam(nc);
      }
    });
    const up = ev => { pts.delete(ev.pointerId); if (pts.size < 2) lastPinch = null; if (!pts.size) { drag = null; this.host.classList.remove('is-dragging'); } };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  }

  // ---------- ambient flows (spec 9.2) ----------
  advanceFlows(dt) {
    if (prefersReduced()) return;
    for (const f of this.flows) {
      f.acc += dt * (f.rate || 0.6);
      while (f.acc >= 1) { f.acc--; this.spawnFlowPacket(f); }
    }
    for (const p of [...this.flowPackets]) {
      if (p.dwell > 0) { p.dwell -= dt; if (p.dwell <= 0) p.g.style.display = ''; continue; }
      const l = this.links.get(p.route[p.seg]);
      if (!l || !l.len) { p.g.remove(); this.flowPackets.delete(p); continue; }
      p.dist += FLOW_SPEED * (p.f.speed || 1) * (KIND[p.f.kind] || 1) * dt;
      const end = Math.max(1, l.len - 16);
      if (p.dist >= end) {
        p.seg += 1; p.dist = 0;
        if (p.seg >= p.route.length) {
          const pt = l.path.getPointAtLength(p.rev ? 16 : end);
          if (p.f.fail && Math.random() < p.f.fail) this.burst(pt.x, pt.y, false); else if (!p.f.quiet) this.burst(pt.x, pt.y, true);
          if (p.f.bounce && !p.rev) { p.rev = true; p.route = [...p.route].reverse(); p.seg = 0; p.dwell = (p.f.hold || 0.16); p.g.style.display = 'none'; continue; }
          p.g.remove(); this.flowPackets.delete(p); continue;
        }
        p.dwell = 0.16; p.g.style.display = 'none'; continue;
      }
      const L = p.rev ? l.len - p.dist : p.dist;
      const q = l.path.getPointAtLength(clamp(p.rev ? L : L, 0, l.len));
      p.g.setAttribute('transform', `translate(${U(q.x)} ${U(q.y)})`);
    }
  }
  spawnFlowPacket(f) {
    if (!f.route?.length || !this.links.get(f.route[0])) return;
    const g = el('g', { class: 'fpk' }, this.L.packets);
    g.innerHTML = glyphMarkup(f.kind || 'request', f.c);
    this.flowPackets.add({ f, g, route: [...f.route], seg: 0, dist: 0, dwell: 0, rev: false });
  }
  burst(x, y, ok) {
    const g = el('g', { transform: `translate(${U(x)} ${U(y)})`, class: ok ? 'burst ok' : 'burst bad' }, this.L.packets);
    g.innerHTML = ok ? '<circle r="7" fill="none" stroke="#3fa456" stroke-width="1.6"/>' : '<circle r="8" fill="#e5534b" stroke="#e5534b" stroke-width="2" fill-opacity=".25"/><path d="M-3 -3 L3 3 M3 -3 L-3 3" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>';
    setTimeout(() => g.remove(), ok ? 460 : 660);
  }

  // ---------- events (spec 10) ----------
  async runEvent(ev, token) {
    if (!ev || token?.cancelled) return;
    if (ev.par) { await Promise.all(ev.par.map(e => this.runEvent(e, token))); return; }
    if (ev.wait) { await this.wait(ev.wait, token); return; }
    if (ev.p) { await this.glide(ev, token); return; }
    if (ev.set || ev.link) { await this.applyDelta(ev, token); return; }
    if (ev.note) { await this.note(ev, token); return; }
    if (ev.pulse) { const pp = this.portOf(ev.pulse); if (pp) this.ring(pp.x, pp.y, packetColor(ev.c || 'ok'), token); await this.wait(350, token); return; }
    if (ev.frame !== undefined) {
      const ents = {}; for (const [id, e] of this.ents) ents[id] = e.target;
      this.frameIds = ev.frame;
      const f = this.computeFrame(ents, ev.frame); if (f && !this.userView) await this.camTo(f, CAMERA_MS, 0, token); return;
    }
  }
  async applyDelta(ev, token) {
    const proms = [];
    for (let [id, props] of Object.entries(ev.set || {})) {
      const e = this.ents.get(id);
      if (props === null) { if (e) { this.ents.delete(id); proms.push(this.tween(T.exit, t => { e.opacity = 1 - t; e.lift = -22 * t; this.applyT(e); }, { ease: inOutCubic }).then(() => e.remove())); } continue; }
      if (!e) {
        if (props.hidden) continue;
        props = { ...(this.sceneEnts?.[id] || {}), ...props, hidden: false };  // reveal an entity declared hidden in the scene
        const ne = this.makeEnt(id, props); const startLift = ne.iso ? 46 : -10; ne.lift = startLift; ne.opacity = 0; this.applyT(ne);
        proms.push(this.tween(650, t => { ne.lift = lerp(startLift, props.lift || 0, backOutPE(t)); ne.opacity = Math.min(1, t * 2.4); this.applyT(ne); ne.moved = true; }));
        this.sortDirty = true; continue;
      }
      const from = e.props, to = { ...e.target, ...props }; e.target = to; const tc = textChanged(from, to);
      proms.push(this.tween(ev.ms || 620, t => { e.props = lerpDeep(from, to, t); e.textAlpha = tc ? (t < 0.42 ? 1 - t / 0.42 : t < 0.55 ? 0 : Math.min(1, (t - 0.55) / 0.4)) : 1; e.dirty = true; e.moved = true; this.sortDirty = true; }, { ease: inOutCubic, token }));
    }
    // links declared in the scene whose endpoints just became visible are drawn now
    const revealLinks = {};
    for (const [id, def] of Object.entries(this.sceneLinks || {})) {
      if (this.links.get(id) || (ev.link && id in ev.link)) continue;
      const vis = k => { const en = this.ents.get(k); return en && !(en.target || {}).hidden; };
      if (vis(def.from) && vis(def.to)) revealLinks[id] = def;
    }
    for (const [id, def] of Object.entries({ ...revealLinks, ...(ev.link || {}) })) {
      const cur = this.links.get(id);
      if (def === null) { if (cur) { this.links.delete(id); proms.push(this.tween(300, t => cur.g.setAttribute('opacity', U(1 - t))).then(() => cur.remove())); } continue; }
      if (cur) { cur.def = def; cur.dirty = true; this.styleLane(cur); continue; }
      const l = this.makeLink(id, def); l.draw = 0;
      proms.push(this.tween(520, t => { l.draw = t; l.dirty = true; }, { ease: outCubic }));
    }
    const structural = Object.values(ev.set || {}).some(v => v === null) || Object.keys(ev.set || {}).some(id => !this.ents.get(id) || this.ents.get(id).opacity < 1 || !proms.length);
    if (structural && !this.userView && !this.frameIds) { const f = this.currentFrame(); if (f) proms.push(this.camTo(f, 720, 0, token)); }
    await Promise.all(proms);
  }
  ring(x, y, color, token) {
    const c = el('circle', { cx: U(x), cy: U(y), r: 14, fill: 'none', stroke: color, 'stroke-width': 2 }, this.L.packets);
    this.tween(700, t => { c.setAttribute('r', U(14 + 46 * t)); c.setAttribute('opacity', U(0.6 * (1 - t))); }, { token }).then(() => c.remove());
  }
  async note(ev, token) {
    const pp = this.portOf(ev.note); if (!pp) return;
    const e = this.ents.get(ev.note); const top = e?.iso ? pp.y - 46 : (pp.box ? pp.box.y - 8 : pp.y - 30);
    const g = el('g', { class: 'note' }, this.L.notes);
    const fs = 10.5; const w = Math.min(260, ev.t.length * fs * 0.6 + 20);
    const x = pp.x - w / 2, y = top - 26;
    g.innerHTML = `<rect x="${U(x + 2)}" y="${U(y + 3)}" width="${U(w)}" height="22" rx="8" class="lbl-sh"/><rect x="${U(x)}" y="${U(y)}" width="${U(w)}" height="22" rx="8" class="note-bg"/><path d="M${U(pp.x - 5)} ${U(y + 22)} l5 6 l5 -6" class="note-bg"/><text x="${U(pp.x)}" y="${U(y + 15)}" text-anchor="middle" font-size="${fs}" class="lbl-t">${esc(ev.t)}</text>`;
    await this.tween(220, t => g.setAttribute('opacity', U(t)), { token });
    await this.wait(ev.hold || 1500, token);
    if (!ev.keep) { await this.tween(250, t => g.setAttribute('opacity', U(1 - t)), { token }); g.remove(); }
  }
  async glide(ev, token) {
    const route = (Array.isArray(ev.p) ? ev.p : [ev.p]).map(id => this.links.get(id)).filter(Boolean);
    if (!route.length) return;
    const color = packetColor(ev.c || 'request'); const back = !!ev.back; const quick = !!ev.quick;
    const mkKey = Object.entries({ g: '#3fa456', r: '#e5534b', o: '#e8834d', p: '#b79ce6' }).find(([, v]) => v === color)?.[0] || 'ink';
    for (const l of route) { const a = this.activeLanes.get(l.id) || { n: 0, color, mk: mkKey }; a.n++; a.color = color; this.activeLanes.set(l.id, a); this.styleLane(l); l.dirty = true; }
    const g = el('g', { class: 'pk' }, this.L.packets);
    const trail = TRAIL.map((_, i) => el('circle', { r: 3.6 - i, fill: color, opacity: 0.45 - i * 0.12 }, g));
    const core = el('g', {}, g);
    const inner = el('g', { transform: 'scale(0.001)' }, core);
    inner.innerHTML = `<circle r="13" fill="${color}" opacity=".18"/>` + (ev.sq ? `<rect x="-4.8" y="-4.8" width="9.6" height="9.6" rx="2" fill="${color}" stroke="${INK}" stroke-width="1.5"/>` : `<circle r="5" fill="${color}" stroke="${INK}" stroke-width="1.5"/>`)
      + (ev.l ? packetTag(ev.l, ev.lines, color) : '');
    this.evPackets = this.evPackets || new Set(); this.evPackets.add(g);
    const release = () => { for (const l of route) { const a = this.activeLanes.get(l.id); if (a) { a.n--; if (a.n <= 0) this.activeLanes.delete(l.id); } this.styleLane(l); l.dirty = true; } };
    const pos = (l, t) => { const L = l.len || 1; const d = back ? L * (1 - t) : L * t; const q = l.path.getPointAtLength(clamp(d, 0, L)); return [q.x, q.y]; };
    const place = (l, t) => {
      const [x, y] = pos(l, t); core.setAttribute('transform', `translate(${U(x)} ${U(y)})`);
      trail.forEach((c, i) => { const [tx, ty] = pos(l, Math.max(0, t - TRAIL[i] / (l.len || 1))); c.setAttribute('cx', U(tx)); c.setAttribute('cy', U(ty)); });
    };
    const first = back ? route[route.length - 1] : route[0];
    const ordered = back ? [...route].reverse() : route;
    if (ev.follow) { const ids = ev.follow; const ents = {}; for (const [id, e] of this.ents) ents[id] = e.target; const f = this.computeFrame(ents, ids); if (f && !this.userView) this.camTo(f, CAMERA_MS, 0, token); }
    place(first, 0);
    await this.tween(quick ? 140 : 220, t => inner.setAttribute('transform', `scale(${U(Math.max(0.001, backOutPE(t)))})`), { token });
    try {
      for (let i = 0; i < ordered.length; i++) {
        const l = ordered[i]; const lost = ev.lost != null && ev.lost === i;
        const frac = lost ? 0.55 : 1;
        const dur = ((l.len || 1) * frac) / (quick ? SPEED * 2.4 : SPEED);
        await this.tween(dur, t => place(l, t * frac), { token });
        if (token?.cancelled) return;
        if (lost) {
          const [x, y] = pos(l, frac);
          const xg = el('g', { transform: `translate(${U(x)} ${U(y - 22)})` }, this.L.packets);
          xg.innerHTML = '<circle r="8" fill="#e5534b" stroke="#211e1b" stroke-width="1.4"/><path d="M-3.2 -3.2 L3.2 3.2 M3.2 -3.2 L-3.2 3.2" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>';
          await this.tween(520, t => { core.setAttribute('transform', `translate(${U(x)} ${U(y + 26 * inCubic(t))})`); inner.setAttribute('transform', `scale(${U(1 - 0.4 * t)})`); g.setAttribute('opacity', U(1 - t)); xg.setAttribute('opacity', U(Math.min(1, backOutPE(Math.min(1, t * 2))))); }, { token });
          await this.wait(500, token);
          await this.tween(250, t => xg.setAttribute('opacity', U(1 - t)), { token });
          xg.remove(); return;
        }
        if (i < ordered.length - 1) {
          const mid = back ? l.def.from : l.def.to;
          const me = this.ents.get(mid);
          if (me) this.tween(340, t => { me.liftG.setAttribute('transform', `translate(0 ${U(-me.lift - 5 * Math.sin(Math.PI * t))})`); }, { token });
          await this.wait(quick ? 40 : HOP_WAIT, token);
        }
      }
      const lastL = ordered[ordered.length - 1]; const [ex, ey] = pos(lastL, 1);
      this.ring(ex, ey, color, token);
      await this.tween(180, t => { core.setAttribute('transform', `translate(${U(ex)} ${U(ey)})`); inner.setAttribute('transform', `scale(${U(Math.max(0.001, 1 - inCubic(t)))})`); trail.forEach(c => c.setAttribute('opacity', U(0.3 * (1 - t)))); }, { token });
      if (ev.then) await this.applyDelta(ev.then, token);
    } finally {
      g.remove(); this.evPackets?.delete(g); release();
    }
    await this.wait(150, token);
  }

  // Draw a whole scene instantly (used for thumbnails and the home hero).
  destroy() { this.destroyed = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.tweens.clear(); this.svg.remove(); }
}

function markerKey(d) {
  if (d.style === 'cut' || d.c === 'r') return 'r';
  if (d.style === 'beat' || d.c === 'g') return 'g';
  if (d.style === 'off') return 'm';
  if (d.style === 'chain') return 'y';
  if (d.c && MARKERS[d.c]) return d.c;
  return 'ink';
}
function trimEnd(pts, idx, port, custom) {
  const other = pts[idx === 0 ? 1 : idx - 1]; const p = pts[idx];
  const dx = other[0] - p[0], dy = other[1] - p[1]; const L = Math.hypot(dx, dy) || 1;
  let r;
  if (custom != null) r = custom;
  else if (port.box) { // distance from centre to the box edge along the direction, plus a gap
    const b = port.box; const hx = b.w / 2 + 6, hy = b.h / 2 + 6;
    r = Math.min(Math.abs(dx) > 0.01 ? hx / Math.abs(dx / L) : 1e9, Math.abs(dy) > 0.01 ? hy / Math.abs(dy / L) : 1e9);
  } else r = port.r * 0.85 + 5;
  r = Math.min(r, L * 0.45);
  pts[idx] = [p[0] + (dx / L) * r, p[1] + (dy / L) * r];
}
function roundedPath(pts, rad, curve) {
  if (curve && pts.length === 2) {
    const [a, b] = pts; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; const dx = b[0] - a[0], dy = b[1] - a[1];
    const cx = mx - dy * curve, cy = my + dx * curve;
    return `M${U(a[0])} ${U(a[1])} Q${U(cx)} ${U(cy)} ${U(b[0])} ${U(b[1])}`;
  }
  let d = `M${U(pts[0][0])} ${U(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
    const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1;
    const r = Math.min(rad, d1 / 2, d2 / 2);
    const a = [p1[0] - ((p1[0] - p0[0]) / d1) * r, p1[1] - ((p1[1] - p0[1]) / d1) * r];
    const b = [p1[0] + ((p2[0] - p1[0]) / d2) * r, p1[1] + ((p2[1] - p1[1]) / d2) * r];
    d += ` L${U(a[0])} ${U(a[1])} Q${U(p1[0])} ${U(p1[1])} ${U(b[0])} ${U(b[1])}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L${U(last[0])} ${U(last[1])}`;
}
function glyphMarkup(kind, c) {
  const fill = c ? packetColor(c) : packetColor(kind);
  if (kind === 'heavy') return `<rect x="-6" y="-6" width="12" height="12" rx="2.5" fill="${fill}" stroke="${INK}" stroke-width="1.5"/>`;
  if (kind === 'message' || kind === 'poison') return `<rect x="-4.8" y="-4.8" width="9.6" height="9.6" rx="2" fill="${kind === 'poison' ? '#e5534b' : fill}" stroke="${kind === 'poison' ? '#5e1b16' : INK}" stroke-width="1.5"/>`;
  if (kind === 'ping') return '<circle r="3.6" fill="#f4fbef" stroke="#2f8a43" stroke-width="2.1"/>';
  return `<circle r="4.3" fill="${fill}" stroke="${INK}" stroke-width="1.5"/>`;
}
function packetTag(label, lines = [], color) {
  const fs = 10.5; const lw = Math.max(label.length * fs * 0.62, ...(lines || []).map(l => l.length * 9.5 * 0.6)) + 16;
  const h = 18 + (lines?.length ? lines.length * 13 + 6 : 0);
  const x = -lw / 2, y = -16 - h;
  return `<g class="pk-tag"><rect x="${U(x + 1.5)}" y="${U(y + 2.5)}" width="${U(lw)}" height="${h}" rx="6" class="lbl-sh"/><rect x="${U(x)}" y="${U(y)}" width="${U(lw)}" height="${h}" rx="6" class="lbl-bg"/><rect x="${U(x)}" y="${U(y)}" width="${U(lw)}" height="18" rx="6" fill="${color}" stroke="${INK}" stroke-width="1.5"/>`
    + `<text x="0" y="${U(y + 12.5)}" text-anchor="middle" font-size="${fs}" font-weight="800" letter-spacing=".04em" fill="${INK}">${esc(label)}</text>`
    + (lines || []).map((ln, i) => `<text x="${U(x + 8)}" y="${U(y + 32 + i * 13)}" font-size="9.5" font-weight="600" class="lbl-t">${esc(ln)}</text>`).join('') + '</g>';
}

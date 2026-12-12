// Step player (spec 10.4): resolves cumulative step scenes, plays each step's transition and
// events, and drives autoplay, pause, replay, jump and speed. UI is notified through callbacks.
const GAP = { event: 450, step: 1100, quick: 120 };

export function resolveScenes(steps) {
  let cur = { ents: {}, links: {}, flows: [] };
  const out = [];
  for (const st of steps) {
    const d = st.scene || {};
    const base = d.reset ? { ents: {}, links: {}, flows: [] } : cur;
    const next = { ents: { ...base.ents }, links: { ...base.links }, flows: d.flows !== undefined ? d.flows : base.flows, frame: d.frame };
    for (const [id, p] of Object.entries(d.ents || {})) {
      if (p === null) delete next.ents[id];
      // a full spec (built by a kit helper, so it has a type) replaces the entity; a partial object merges into it
      else next.ents[id] = p.replace || p.type || !next.ents[id] ? stripReplace(p) : { ...next.ents[id], ...p };
    }
    for (const [id, l] of Object.entries(d.links || {})) { if (l === null) delete next.links[id]; else next.links[id] = l; }
    prune(next);
    out.push(next);
    // fold mid-step "set" and "link" events into the following step's starting point
    cur = { ents: { ...next.ents }, links: { ...next.links }, flows: next.flows };
    walk(st.events || [], ev => {
      for (const [id, p] of Object.entries(ev.set || {})) { if (p === null) delete cur.ents[id]; else cur.ents[id] = { ...(cur.ents[id] || {}), ...p }; }
      for (const [id, l] of Object.entries(ev.link || {})) { if (l === null) delete cur.links[id]; else cur.links[id] = l; }
      prune(cur);
      if (ev.then) { for (const [id, p] of Object.entries(ev.then.set || {})) { if (p === null) delete cur.ents[id]; else cur.ents[id] = { ...(cur.ents[id] || {}), ...p }; } for (const [id, l] of Object.entries(ev.then.link || {})) { if (l === null) delete cur.links[id]; else cur.links[id] = l; } }
    });
  }
  return out;
}
// Links whose endpoints no longer exist are dropped automatically.
function prune(sc) {
  for (const [id, l] of Object.entries(sc.links)) if (!sc.ents[l.from] || !sc.ents[l.to]) delete sc.links[id]; // links to hidden entities wait until they are revealed
  // ambient flows carried over from earlier steps stop once their lanes are gone
  if (sc.flows) sc.flows = sc.flows.filter(f => (f.route || []).every(r => sc.links[r]));
}
const stripReplace = p => { const { replace, ...rest } = p; return rest; };
function walk(evs, fn) { for (const e of evs) { if (e.par) walk(e.par, fn); else fn(e); } }
const words = s => String(s || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

export class Player {
  constructor(stage, lesson, { onStep, onState, onDone } = {}) {
    this.stage = stage; this.lesson = lesson; this.steps = lesson.steps;
    this.scenes = resolveScenes(this.steps);
    this.i = -1; this.auto = false; this.paused = false; this.token = null; this.busy = false; this.ended = false;
    this.onStep = onStep || (() => {}); this.onState = onState || (() => {}); this.onDone = onDone || (() => {});
  }
  get count() { return this.steps.length; }
  emit() { this.onState({ i: this.i, auto: this.auto, paused: this.paused, busy: this.busy, ended: this.ended }); }
  async go(i, { instant = false } = {}) {
    i = Math.max(0, Math.min(this.count - 1, i));
    if (this.token) this.token.cancelled = true;
    const token = this.token = { cancelled: false };
    const dir = i >= this.i ? 1 : -1;
    this.i = i; this.ended = false; this.busy = true;
    if (this.paused) { this.paused = false; this.stage.setPaused(false); }
    this.onStep(i, this.steps[i], dir); this.emit();
    await this.stage.setScene(this.scenes[i], { instant });
    if (token.cancelled) return;
    const evs = this.steps[i].events || [];
    await this.stage.wait(evs.length ? 250 : 0, token);
    for (let k = 0; k < evs.length; k++) {
      if (token.cancelled) return;
      await this.stage.runEvent(evs[k], token);
      if (k < evs.length - 1) await this.stage.wait(evs[k].quick && evs[k + 1].quick ? GAP.quick : GAP.event, token);
    }
    if (token.cancelled) return;
    this.busy = false; this.onDone(i); this.emit();
    if (this.auto) this.advance(token);
  }
  async advance(token) {
    const hold = GAP.step + Math.min(9000, Math.max(2600, words(this.steps[this.i].body) * 260));
    await this.stage.waitReal(hold, token);
    if (token.cancelled || !this.auto) return;
    if (this.i < this.count - 1) this.go(this.i + 1);
    else { this.auto = false; this.ended = true; this.emit(); }
  }
  next() { if (this.i < this.count - 1) this.go(this.i + 1); }
  prev() { if (this.i > 0) this.go(this.i - 1); }
  replay() { this.go(this.i < 0 ? 0 : this.i); }
  restart() { this.go(0); }
  setAuto(on) {
    this.auto = on;
    if (on && this.paused) this.setPaused(false);
    if (on && this.ended) { this.go(0); return; }
    if (on && !this.busy && this.token) this.advance(this.token);
    this.emit();
  }
  setPaused(p) { this.paused = p; this.stage.setPaused(p); this.emit(); }
  togglePause() { this.setPaused(!this.paused); }
  setSpeed(s) { this.stage.setSpeed(s); }
  destroy() { if (this.token) this.token.cancelled = true; }
}

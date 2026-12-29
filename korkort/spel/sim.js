/* The traffic: your car, everyone else, and the rules you are judged by. No drawing here, so the tests can run it in Node.
   Speeds are in m/s. s is how far a vehicle has come along its path, off how far to the right of it. */
(() => {
  const KS = window.KS, { norm, clamp, smooth, rng, Path } = KS;
  const { abs, min, max, sqrt, hypot, cos, sin, atan2, PI } = Math;
  const A = {}, B = {}, Q = {};

  const TYPE = {
    car: { len: 4.5, wid: 1.85, acc: 2.2, brk: 2.4 },
    van: { len: 5.6, wid: 2.05, acc: 1.8, brk: 2.2 },
    bus: { len: 12, wid: 2.5, acc: 1.1, brk: 1.7, top: 25 },
    truck: { len: 14, wid: 2.5, acc: .8, brk: 1.7, top: 24 },
    tractor: { len: 4.8, wid: 2.3, acc: 1, brk: 2, top: 8.3 },
    bike: { len: 1.8, wid: .7, acc: 1, brk: 2.2, top: 5.2, bike: true }
  };

  /* Time to cover d metres from speed v with acceleration a, up to top speed */
  const travel = (d, v, a, top = 14) => {
    if (d <= 0) return 0; top = max(top, v); const t = (top - v) / a, d1 = v * t + a * t * t / 2;
    return d1 >= d ? (sqrt(v * v + 2 * a * d) - v) / a : t + (d - d1) / top;
  };
  /* Follow the vehicle in front (the Intelligent Driver Model) */
  const follow = (c, v0, gap, vl, T = 1.6) => {
    const { v, acc: a, brk: b } = c; let r = v0 < .1 ? -b : v > v0 ? max(-b, a * (1 - (v / v0) ** 4)) : a * (1 - (v / v0) ** 4);
    if (gap < 900) { const q = 2.3 + max(0, v * T + v * (v - vl) / (2 * sqrt(a * b))); r = min(r, a * (1 - (q / max(gap, .3)) ** 2)); }
    return r;
  };
  /* Braking needed to stop in d metres. Infinity: no need to brake yet. */
  const halt = (v, d, b) => d < .12 ? (v > .02 ? -7 : 0) : v * v / (2 * d) > b * .65 ? -v * v / (2 * d) : Infinity;
  const rect = (a, b, m = 0) => { // do two vehicles touch?
    const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > ((a.len + b.len) / 2 + 2) ** 2) return false;
    for (const h of [a.h, a.h + PI / 2, b.h, b.h + PI / 2]) {
      const c = cos(h), s = sin(h), r = q => q.len / 2 * abs(cos(q.h - h)) + q.wid / 2 * abs(sin(q.h - h));
      if (abs(dx * c + dz * s) > r(a) + r(b) + m) return false;
    }
    return true;
  };

  /* Anything with wheels that drives itself */
  class Car {
    constructor(sim, o) {
      Object.assign(this, { sim, kind: 'car', v: 0, a: 0, s: 0, off: 0, lane: 0, blink: 0, f: 1, still: 0, need: 0, born: sim.t, brake: false }, TYPE[o.type || 'car'], o);
      this.moves = this.path.moves || []; this.k = 0;
      this.prof = this.path.profile ? this.path.profile(2, 1.6) : null;
      this.place();
    }
    get front() { return this.s + this.len / 2; }
    get rear() { return this.s - this.len / 2; }
    place() { const w = this.len * .3; this.path.at(this.s + w, this.off, A); this.path.at(this.s - w, this.off, B); this.x = (A.x + B.x) / 2; this.z = (A.z + B.z) / 2; this.h = atan2(A.z - B.z, A.x - B.x); }
    move(n) { for (const m of this.moves) if (m.n === n && this.rear < m.s1 + 4) return m; return null; }
    /* The vehicle in front on the same path: { gap, v, who } */
    leader(reach = 80) {
      const r = { gap: Infinity, v: 0, who: null }, c = cos(this.h), s = sin(this.h);
      for (const o of this.sim.movers) {
        if (o === this || o.gone) continue; const dx = o.x - this.x, dz = o.z - this.z, d2 = dx * dx + dz * dz;
        if (d2 > reach * reach || dx * c + dz * s < -2) continue;
        this.path.near(o.x, o.z, this.s, this.s + reach, Q); if (abs(Q.d - this.off) > (this.wid + o.wid) / 2 + .2) continue;
        const dh = abs(norm(o.h - this.path.at(Q.s, 0, A).h)), g = Q.s - this.s - this.len / 2 - (dh < .8 || dh > 2.3 ? o.len : o.wid) / 2;
        if (dh > 2.3 && abs(Q.d - this.off) > (this.wid + o.wid) / 2 - .3) continue; // oncoming, but there is room
        if (g > -2 && g < r.gap) { r.gap = max(g, .05); r.v = o.v * max(0, cos(dh)); r.who = o; }
      }
      return r;
    }
    /* Has to let someone through at junction m? Returns who, or null. */
    wait(m) {
      const { sim } = this, { n } = m;
      for (const o of sim.movers) {
        if (o === this || !o.moves || o.gone) continue;
        const q = o.move(n); if (!q || q.i === m.i) continue;
        const z = sim.touch(n, m, q); if (!z || o.rear - q.s0 > z.b1) continue;
        const over = o.front > q.line + .6, inside = o.front - q.s0 > z.b0 - .4;
        const out = travel(m.s0 + z.a1 - this.rear, this.v, this.acc * .8, this.me && sim.level.ice ? 3.8 : 6.5), into = travel(m.s0 + z.a0 - this.front, this.v, this.acc, 9);
        const clear = travel(q.s0 + z.b1 - o.rear, o.v, 1.4, max(5, o.v));
        const duty = m.round ? false : sim.W.yields(n, m.i, m.j, q.i, q.j, sim.lit(n)); if (o.me && !m.round && !duty) continue; // you should wait for this one: see blocked()
        if (inside || over && o.v > .4) { if (clear > into - .5 && !(over && !inside && travel(q.s0 + z.b0 - o.front, o.v, 1.4, max(5, o.v)) > out + 1)) return o; continue; }
        if (!duty) continue;
        if (o.v < .4 && o.still > (o.me ? 2.6 : 1.2)) continue; // stands still although it could go
        if (o.me ? q.line - o.front < 45 && o.v > .5 || travel(q.s0 + z.b0 - o.front, o.v, .3, o.v + 1) < out + 2 : travel(q.s0 + z.b0 - o.front, max(o.v, 3), .3, max(o.v, 4)) < out + 1.4) return o;
      }
      return null;
    }
    /* Your car is in the way of a vehicle that you should have let through */
    blocked(m) {
      const { sim } = this, P = sim.me; let q, z, duty;
      if (this.vs) { z = this.vs; duty = z.rule; if (this.rear > z.b1 || P.rear > z.a1) return null; q = { s0: 0, line: z.a0 - 1.2 }; m = { s0: 0 }; }
      else {
        q = P.move(m.n); if (!q || q.i === m.i) return null; z = sim.touch(m.n, m, q); if (!z) return null; z = { a0: z.b0, a1: z.b1, b0: z.a0, b1: z.a1 };
        if (this.rear - m.s0 > z.b1 || P.rear - q.s0 > z.a1) return null;
        duty = m.round ? (q.passed && q.others && q.others.includes(this) ? 'cirkulation' : null) : sim.W.yields(m.n, q.i, q.j, m.i, m.j, sim.lit(m.n));
      }
      const pf = P.front - q.s0, stop = P.v * P.v / 13;
      if (!(P.front > q.line + .8 && (pf > z.a0 - .3 || pf + stop > z.a0))) return null;
      /* Same way out: then the question is how hard the one behind has to brake to follow you, otherwise whether you are out of the way in time */
      if (!this.vs && (m.round || m.j === q.j)) {
        const gap = m.round ? z.b0 - (this.front - m.s0) + (P.rear - q.s0 - z.a0) : (m.s1 - this.front) - (q.s1 - P.rear), dv = max(0, this.v - P.v - 1), near = this.v > 2 && gap < this.v * .75;
        return near || dv ? { d: gap, duty, need: gap < .6 ? (this.v > 1 ? 9 : 0) : max(near ? 2 : 0, dv * dv / (2 * max(gap - 1.5, .3))) } : null;
      }
      const clear = travel(z.a1 - (P.rear - q.s0), P.v, 1.8, max(P.v, 6)), d = z.b0 - (this.front - m.s0);
      if (d > 0 && d / max(this.v, .5) > clear + .2) return null;
      return { d, duty, need: d > .4 ? this.v * this.v / (2 * d) : this.v > 1 ? 9 : 0 };
    }
    step(dt) {
      const { sim } = this, P = sim.me; let v0 = min(this.top || 40, (this.path.limitAt ? this.path.limitAt(this.front) / 3.6 : 14) * this.f);
      if (this.prof) v0 = min(v0, this.prof[clamp(this.s + 1 | 0, 0, this.prof.length - 1)]);
      if (this.want != null) v0 = min(v0 * 1.15, this.want);
      const L = this.leader(); let a = follow(this, v0, L.gap, L.v, this.T); this.lead = L.who; this.need = 0;
      while (this.k < this.moves.length && this.rear > this.moves[this.k].s1) this.k++;
      const m = this.moves[this.k]; let hold = false;
      if (m) {
        const d = m.line - this.front;
        if (d > -.3 && d < 60 && !m.go) {
          const light = sim.light(m.n, m.i);
          if (light === 'R' || light === 'RY' || light === 'Y' && this.v * this.v / (2 * max(d, .1)) < 3) hold = true;
          else if (d < 30 && this.v * this.v / 6 < d + 1 && (sim.mustStop(m) && !m.stood || this.wait(m) || sim.crossing(this, m))) hold = true;
          if (hold) a = min(a, halt(this.v, d - .3, this.brk));
          if (sim.mustStop(m) && d < 1.5 && this.v < .1) m.stood = true;
        }
        if (d < -.3) m.go = true;
        this.blink = m.dir !== 'S' && !m.round && m.s0 - this.front < 42 && this.rear < m.s1 - 1 ? (m.dir === 'L' ? -1 : 1) : m.round && this.s > m.s0 + m.c.blink && this.s < m.s1 ? 1 : 0;
      } else if (!this.blinker) this.blink = 0;
      if (this.blinker) this.blink = this.blinker;
      const w = sim.walkerAhead(this); if (w < 60) a = min(a, halt(this.v, w, this.brk)); // people on or at a crossing
      const x = m || this.vs ? this.blocked(m) : null;
      if (x) { this.need = x.need; a = min(a, -min(8, x.need)); if (x.duty && x.need > 1.4) sim.breach(x.duty, this); }
      else if (L.who === P && this.v > P.v && (this.v - P.v) ** 2 / (2 * max(L.gap - 1.5, .3)) > 1.5) sim.breach(P.owes(this), this);
      this.a = clamp(a, -8, this.acc); this.v = max(0, this.v + this.a * dt); if (this.v < .05 && this.a <= 0) this.v = 0;
      this.still = this.v < .3 ? this.still + dt : 0; this.brake = this.a < -.6 || this.v < .1;
      this.s += this.v * dt;
      if (this.shift) this.off = this.shift(this); else { const t = -this.lane * KS.KIND.mw.w; if (this.off !== t) this.off += clamp(t - this.off, -1.3 * dt, 1.3 * dt); }
      if (this.s > this.path.len - 1) this.gone = true;
      this.place();
    }
  }

  /* Someone on foot. path: along the pavement, over the crossing and on. kerb and far: where the road starts and ends on it. */
  class Walker {
    constructor(sim, o) { Object.assign(this, { sim, kind: 'walker', s: 0, v: 0, pace: 1.35, len: .5, wid: .5, state: 'walk', phase: 0, look: 0 }, o); this.place(); }
    place() { this.path.at(this.s, 0, A); this.x = A.x; this.z = A.z; this.h = A.h; }
    get crossing() { return this.s > this.kerb && this.s < this.far; }
    step(dt) {
      const { sim } = this; let v = this.pace;
      if (this.hold && this.hold()) v = 0;
      else if (this.state === 'walk' && this.s < this.kerb && this.s + v * dt >= this.kerb - .05) {
        if (!this.ready) { this.ready = sim.t; const d = this.lane.p - sim.me.front, u = sim.me.v; this.fair = d > u * .9 + u * u / 8; }
        if (this.dash || sim.t - this.ready > .5 && this.free()) this.state = 'cross'; else v = 0;
      }
      if (this.state === 'cross' && this.s > this.far) this.state = 'done';
      this.v = v; this.s += v * dt; this.phase += v * dt * (this.dash ? 2.6 : 3.6);
      if (this.s >= this.path.len - .1) { this.v = 0; this.idle = (this.idle || 0) + dt; if (this.idle > 20) this.gone = true; }
      this.place();
    }
    free() {
      const { sim, zeb: z } = this; if (z.signal) return sim.walkLight(z) && !sim.movers.some(o => !o.gone && hypot(o.x - z.x, o.z - z.z) < 9 && o.v > 2);
      for (const o of sim.movers) {
        if (o.gone || o.bike) continue; const s = o === sim.me ? this.lane && this.lane.p : o.path.near(z.x, z.z, o.s, o.s + 70, Q) && abs(Q.d) < 6 ? Q.s : null;
        if (s == null) continue; const d = s - o.front; if (d < -o.len - 1 || d > 65) continue;
        if (o.v < .6 || o.v < 2.2 && d > 2.5) continue; // has stopped, or is about to
        if (d / o.v < 5.5 && !(o.a < -.8 && d > o.v * o.v / (2 * -o.a) - 1 && o.v < 6)) return false;
      }
      return true;
    }
  }

  /* One drive: a level, a route, a car */
  class Sim {
    constructor(W, level, o = {}) {
      Object.assign(this, { W, level, t: 0, ev: [], faults: [], goods: [], actors: [], props: W.props || [], over: false, exam: !!level.exam, seed: o.seed || 1, mu: level.ice ? .27 : .85, night: !!level.night, manual: !!o.manual });
      this.rnd = rng(this.seed * 7919 + 13); for (const p of this.props) p.hitAt = null; this.zones = new Map(); this.rails = [];
      for (const n of Object.values(W.N)) if (n.sig) n.sig = { t: this.rnd() * 30, blink: (level.blink || []).includes(n.id) };
      const path = W.route(level.route, { from: level.from, to: level.to });
      this.me = new Me(this, path);
      this.movers = [this.me]; this.lastFault = {}; this.seen = { L: -99, R: -99, sL: -99, sR: -99 }; this.ghost = 0;
      this.situations = []; this.checks = [];
      if (KS.stage) KS.stage(this);
      this.situations.sort((a, b) => a.s - b.s); this.situations.forEach((x, i) => { x.i = i; });
      this.mark = { s: this.me.s, v: 0, i: -1 };
    }
    emit(t, d = {}) { this.ev.push({ t, ...d }); }
    add(o) { this.actors.push(o); if (o.kind === 'car') this.movers.push(o); return o; }

    /* Traffic signals: axis 0 is east–west, axis 1 north–south. The cycle is 36 s. */
    axis(n, i) { return abs(cos(n.legs[i].ang)) > .7 ? 0 : 1; }
    lit(n) { return !!n.sig && !n.sig.blink; }
    light(n, i) {
      if (!this.lit(n)) return null; const t = (n.sig.t + (this.axis(n, i) ? 18 : 0)) % 36;
      return t < 11 ? 'G' : t < 15 ? 'Y' : t < 35 ? 'R' : 'RY';
    }
    walkLight(z) { const n = z.node, i = n.legs.indexOf(z.leg); if (!this.lit(n)) return true; const t = (n.sig.t + (this.axis(n, i) ? 18 : 0)) % 36; return t > 18.5 && t < 27; }
    /* Puts leg i's signal at a certain second of the cycle */
    setLight(n, i, t) { n.sig.t = ((t - (this.axis(n, i) ? 18 : 0)) % 36 + 36) % 36; n.sig.hold = false; }

    mustStop(m) { return m.ctrl === 'stop' && !this.lit(m.n); }
    /* The part of a junction that two ways through it share, measured from the start of each */
    touch(n, m, q) {
      const k = `${n.id}:${m.i}${m.j}${q.i}${q.j}`; if (this.zones.has(k)) return this.zones.get(k);
      const a = new Path(m.c.pts), b = new Path(q.c.pts), z = this.W.zone(a, 0, a.len, b, 0, b.len); this.zones.set(k, z); return z;
    }
    /* Someone walking across the road that car c is about to turn into */
    crossing(c, m) { for (const w of this.actors) if (w.kind === 'walker' && w.zeb && w.zeb.leg === m.c.b && w.state === 'cross') return true; return false; }
    /* Metres to the crossing where car c has to stop for someone, or Infinity */
    walkerAhead(c) {
      let best = Infinity;
      for (const w of this.actors) {
        if (w.kind !== 'walker' || !w.zeb || w.state === 'done' || w.zeb.signal && w.state !== 'cross') continue; const z = w.zeb;
        if (hypot(z.x - c.x, z.z - c.z) > 60) continue; c.path.near(z.x, z.z, c.s, c.s + 60, Q); if (abs(Q.d) > 5) continue;
        const d = Q.s - z.w / 2 - 1.2 - c.front; if (d < -.6 || c.v * c.v / 8 > d + 1) continue;
        if (w.state === 'cross' || w.ready || w.kerb - w.s < 1.5) best = min(best, d);
      }
      return best;
    }

    /* The player broke a rule against vehicle or person o */
    breach(rule, o) { if (!rule || o.wronged) return; o.wronged = true; this.emit('horn', { o }); this.fault(rule, o); }
    here(s = this.me.front) { let r = null; for (const x of this.situations) if (s > x.from && s < x.to) r = x; return r; }
    fault(id, o = null, info = '') {
      const now = this.t, last = this.lastFault[id], sit = this.here(); if (this.over || now - this.ghost < 0) return;
      if (last != null && (now - last < 9 || sit && sit.faults && sit.faults.includes(id))) return; this.lastFault[id] = now;
      const R = KS.RULES && KS.RULES[id] || {}, f = { id, t: now, s: this.me.s, hard: !!R.hard, info, who: o ? { type: o.type || o.kind, s: o.s, path: o.path } : null, sit: sit && sit.title };
      if (sit) (sit.faults = sit.faults || []).push(id);
      this.faults.push(f); this.emit('fault', { f, o });
    }

    /* Moves everything one step. in: { gas, brake, steer, look: -1 0 1, yaw } */
    step(dt, inp) {
      if (this.over) return; this.t += dt; const P = this.me;
      for (const n of Object.values(this.W.N)) if (n.sig && !n.sig.hold) n.sig.t = (n.sig.t + dt) % 36;
      P.step(dt, inp);
      for (const r of this.rails) r.step(dt);
      for (const x of this.situations) if (!x.on && P.s > x.at) { x.on = true; if (x.start) x.start(x); this.emit('situation', { x }); }
      for (const x of this.situations) if (x.on && x.run && !x.done) x.run(x, dt);
      for (const o of this.actors) if (!o.gone) o.step(dt);
      if (this.traffic) this.traffic(dt);
      this.judge(dt);
      for (const x of this.situations) if (x.on && !x.done && P.rear > x.to) { x.done = true; if (!x.faults) { x.good = true; if (x.praise) this.goods.push(x.title); this.emit('good', { x }); } if (x.end) x.end(x); }
      if (this.actors.some(o => o.gone)) { this.actors = this.actors.filter(o => !o.gone); this.movers = this.movers.filter(o => !o.gone); }
      for (const o of this.actors) if (o.kind === 'car' && !o.keep && this.t - o.born > 4 && hypot(o.x - P.x, o.z - P.z) > (o.far || 230)) o.gone = true;
      if (P.s > P.path.len - (this.level.stopShort || 0) - .5 || P.s > this.goal - 9 && P.v < .1 && this.t > 5) this.finish();
    }
    finish(why = 'goal') { if (this.over) return; this.over = why; this.emit('finish', { why }); }

    crash(o) {
      if (o.hit) return; o.hit = true; const person = o.kind === 'walker' || o.bike; this.ghost = 0; this.lastFault = {};
      const sit = this.here(); if (sit && sit.faults) sit.faults = sit.faults.filter(x => !/^krock/.test(x));
      this.fault(o.kind === 'animal' ? 'krock-djur' : o.kind === 'train' ? 'krock-tag' : person ? 'krock-person' : 'krock', o); this.emit('crash', { o });
    }

    /* All checks on how you drive, once per step */
    judge(dt) {
      const P = this.me, R = P.path, t = this.t, v = P.v * 3.6, lim = R.limitAt(P.front); this.limit = lim;
      if (t - this.ghost < 0) return;
      for (const o of this.actors) if (!o.hit && !o.soft && rect(P, o)) this.crash(o);
      for (const o of this.props) if (o.solid && t - (o.hitAt ?? -99) > 6 && rect(P, o)) { o.hitAt = t; this.crash({ ...o, hit: false }); }

      /* Speed */
      if (P.limitWas !== lim) { P.limitWas = lim; P.limitAt = t; }
      const over = v - lim; P.fast = over > 4 && t - P.limitAt > 1.2 ? (P.fast || 0) + dt : 0; P.top = P.fast ? max(P.top || 0, v) : 0;
      if (over > 14 && P.fast > .8) this.fault('hastighet-grov', null, `${Math.round(P.top)} km/h där gränsen är ${lim}`); else if (P.fast > 2) this.fault('hastighet', null, `${Math.round(P.top)} km/h där gränsen är ${lim}`);

      /* Distance to the vehicle in front */
      const L = this.ahead = P.leader(110); P.gapT = L.who && P.v > 7 && L.gap < 100 && !(L.who.bike) ? L.gap / P.v : null;
      P.close = P.gapT != null && P.gapT < (this.level.ice ? 2.2 : 1.25) && L.v > 3 ? (P.close || 0) + dt : 0; if (P.close > 2.5) this.fault('avstand');

      /* Bends */
      const side = P.v * P.v * abs(norm(R.at(P.s + 1.5, 0, A).h - R.at(P.s - 1.5, 0, B).h)) / 3; P.side = side;
      P.skid = side > (this.level.ice ? 1.9 : 4.6) ? (P.skid || 0) + dt : 0; if (P.skid > .25) this.fault('kurva');

      /* Junctions */
      for (const m of P.moves) {
        if (P.rear > m.s1 + 1 || P.front < m.line - 70) continue; const d = m.line - P.front, lit = this.lit(m.n), light = this.light(m.n, m.i);
        if (light === 'Y' && m.was === 'G') m.couldStop = d > P.v * 1 + P.v * P.v / (2 * (this.level.ice ? 1.6 : 3.3)); m.was = light;
        if (d < 4 && d > -.6 && P.v < .12) m.stood = true;
        if (!m.passed && d < -.35) {
          m.passed = true; m.speed = v; m.at = t; m.others = m.round ? this.movers.filter(o => { const q = o !== P && o.moves && o.move(m.n); return q && o.front > q.line + .4 && o.rear < q.s1; }) : [];
          if (light === 'R' || light === 'RY') this.fault('rott'); else if (light === 'Y' && m.couldStop) this.fault('gult');
          if (this.mustStop(m) && !m.stood) this.fault('stopplikt-stanna');
          if (!lit) this.lookedInto(m, v);
          m.lit = lit; P.last = m;
        }
        this.signals(m, dt);
      }
      /* Standing on a crossing or inside a junction */
      const z = R.items.find(i => i.z && (i.t === 'zebra' || i.t === 'cyc' && i.way === 'in' && i.m.line - P.front > 3.5) && min(P.front, i.s + i.z.w / 2) - max(P.rear, i.s - i.z.w / 2) > .5);
      P.onZebra = z && P.v < .2 && !(z.m && z.m.passed && z.way === 'in') ? (P.onZebra || 0) + dt : 0; if (P.onZebra > 1.6) this.fault('stanna-overgang');

      if (this.manual) this.steering(dt);
      this.people(); this.idle(dt); if (this.lanes) this.lanes(dt); if (this.lamps) this.lamps(dt);
    }

    /* Only when you steer yourself: are you in your lane, on the road and on your way? */
    steering(dt) {
      const P = this.me, g = P.path.segAt(P.s), k = g.e.k, m = P.moves.find(m => P.s > m.s0 - 6 && P.s < m.s1 + 6), off = P.off + P.lane * KS.KIND.mw.w;
      if (g.e.kind === 'mw' && P.s > g.s0 && P.s < g.s1 && this.shiftLane) { const to = clamp(Math.round(-P.off / KS.KIND.mw.w), 0, 2); if (abs(off) > 2.1 && to !== P.lane && this.lanesAt(P.s).includes(to)) this.shiftLane(to > P.lane ? -1 : 1); }
      const room = k.w / 2 - P.wid / 2, left = -off - room, right = off - room - k.sh; // metres outside the lane
      if ((m ? abs(off) > 7 : right > 2.9 || left > 5.6) || abs(P.turnOff || 0) > 1.9) { P.astray = (P.astray || 0) + dt; if (P.astray > .15) { if (!m) this.fault('av-vagen'); this.emit('lost', { road: !m }); P.astray = -99; } return; }
      if (P.astray > 0) P.astray = 0; const out = max(left, right); P.wide = !m && P.v > 1 && !(this.level.kerb && P.s < this.start + 14) && out > .45 ? (P.wide || 0) + dt : 0;
      if (left > 1.9 && P.wide > 1.2 && !g.e.one) this.fault('fel-sida'); else if (P.wide > .9 && left > right) this.fault('korfalt'); else if (P.wide > .5 && right > left) this.fault(k.edge ? 'korfalt' : 'kantsten');
    }

    /* Did you look the right way before you drove into a junction? */
    lookedInto(m, v) {
      const n = m.n, P = this.me, t = this.t, near = 9, s = this.seen, L = n.legs, from = sd => L.some((l, k) => { const r = norm(l.ang - L[m.i].ang); return k !== m.i && abs(r) < 2.5 && (sd === 'R' ? r < 0 : r > 0); });
      const right = t - max(s.R, s.sR) < near, left = t - max(s.L, s.sL) < near;
      if (m.round) { if (!left) this.fault('titta-cirkulation'); if (v > 36) this.fault('fort-korsning'); return; }
      if (m.ctrl === 'none') { if (from('R') && !right) this.fault('titta-hoger'); if (v > 27 && from('R')) this.fault('fort-korsning'); }
      else if (m.ctrl === 'yield' || m.ctrl === 'stop') { if (from('L') && !left || from('R') && !right) this.fault('titta-bada'); if (v > 27) this.fault('fort-korsning'); }
    }

    /* Indicators and the look over the shoulder, at one junction */
    signals(m, dt) {
      const P = this.me, t = this.t, want = m.dir === 'L' ? -1 : m.dir === 'R' ? 1 : 0;
      if (m.round) {
        const at = m.s0 + m.c.outline - 1; if (!m.outDone && P.s > at) { m.outDone = true; if (P.blink !== 1 && t - P.blinkOff > 1.2) this.fault('blinkers-ut'); }
        return;
      }
      if (!m.turned && P.s > m.s0 + (want ? 1.2 : 0)) {
        m.turned = true;
        if (want) {
          if (P.blink === want) { if (t - P.blinkOn < 1.4 && !(m.stood || P.v < 1)) this.fault('blinkers-sent'); } else if (P.blink === -want) this.fault('blinkers-fel'); else this.fault('blinkers');
          if (want === 1 && m.c.a.e.k.cyc && t - this.seen.sR > 8) this.fault('doda-vinkeln');
        } else if (P.blink && t - P.blinkOn > 1.5 && m.n.kind === 'cross') this.fault('blinkers-fel');
      }
    }

    /* Crossings: did you let people walk? */
    people() {
      const P = this.me;
      for (const w of this.actors) {
        if (w.kind !== 'walker' || w.judged || !w.lane) continue; const enter = P.front > w.lane.p - (w.zeb ? w.zeb.w / 2 : 1) + .2, past = P.rear > w.lane.p + 1;
        if (w.judged || past) { w.judged = true; continue; } if (!enter || P.v < .3) continue;
        const gone = w.s > w.lane.q + 1.3; if (gone || w.zeb && w.zeb.signal && w.state !== 'cross') continue;
        if (w.state === 'cross' && (w.s > w.kerb + .1) || w.ready && !w.dash && this.t - w.ready > .7 && w.fair) { w.judged = true; this.breach(w.rule || (w.zeb.signal || w.turn ? 'svang-gaende' : 'overgangsstalle'), w); }
      }
    }

    /* Standing still or crawling for no reason */
    idle(dt) {
      const P = this.me, p = KS.plan(this); this.advice = p;
      P.lazy = P.v < .3 && p.v > 2 && this.t > 8 && !p.stop ? (P.lazy || 0) + dt : 0;
      P.slow = P.v > .3 && p.v > 6 && P.v < p.v * .55 ? (P.slow || 0) + dt : P.v > p.v * .7 ? 0 : (P.slow || 0);
      if (P.lazy > 5 && !P.toldGo) { P.toldGo = true; this.emit('tip', { id: 'go' }); } if (P.lazy === 0) P.toldGo = false;
      if (P.lazy > 13) { this.fault('stannat-onodigt'); P.lazy = 0; }
      if (P.slow > 7 && !P.toldFast) { P.toldFast = true; this.emit('tip', { id: 'faster' }); } if (P.slow === 0) P.toldFast = false;
      if (P.slow > 15) { this.fault('langsamt'); P.slow = 0; }
    }

    /* Back to just before the last situation, to try again */
    rewind() {
      const P = this.me, sit = this.situations.find(x => x.faults && x.on && !x.done) || this.here() || this.situations.filter(x => x.on).at(-1), s = sit ? max(this.start, sit.at - 1) : max(this.start, P.s - 60);
      for (const x of this.situations) if (x.at >= s - .5) { x.tried = x.tried || !!x.faults; Object.assign(x, { on: false, done: false, faults: null, good: false }); if (x.reset) x.reset(x); }
      this.actors = []; this.movers = [P]; for (const r of this.rails) r.reset();
      for (const m of P.moves) if (m.s0 > s - 5) for (const k of ['passed', 'turned', 'outDone', 'stood', 'was', 'couldStop', 'others', 'go']) delete m[k];
      const kind = P.path.segAt(s).e.kind; Object.assign(P, { s, v: min(P.path.limitAt(s) / 3.6, kind === 'mw' ? 25 : kind === 'land' || kind === 'ramp' ? 14 : 8, P.prof[s | 0] * (this.level.ice ? .6 : 1)), a: 0, blink: 0, off: 0, last: null, duty: null, fast: 0, close: 0, skid: 0, lazy: 0, slow: 0, onZebra: 0, astray: 0, wide: 0, side0: 0, steer: 0, yaw: 0, dazzle: 0, lit: 0, dim: 0 }); if (P.laneAt) P.lane = P.laneAt(s); P.off = -P.lane * KS.KIND.mw.w; P.free = null; P.place();
      this.lastFault = {}; this.ghost = this.t + .5; this.seen = { L: -99, R: -99, sL: -99, sR: -99 }; this.emit('rewind');
    }
  }

  /* Your car */
  class Me {
    constructor(sim, path) {
      Object.assign(this, { sim, me: true, kind: 'me', type: 'car', path, moves: path.moves, len: 4.5, wid: 1.85, acc: 2.6, brk: 3, s: sim.level.start || 4, v: 0, a: 0, off: 0, lane: 0, gas: 0, brakeP: 0, blink: 0, blinkOn: -9, blinkOff: -9, yaw: 0, lookT: 0, still: 0, high: false, steer: 0, brake: false });
      this.acc = min(2.6, sim.mu * 9.8 * .4); this.prof = path.profile(2.6, 2); this.off = sim.level.kerb ? .55 : 0; sim.start = this.s; this.place();
    }
    get front() { return this.s + this.len / 2; }
    get rear() { return this.s - this.len / 2; }
    move(n) { for (const m of this.moves) if (m.n === n && this.rear < m.s1 + 4) return m; return null; }
    /* The rule that made you responsible towards vehicle o, for a few seconds after you drove out in front of it */
    owes(o) {
      const { sim, last: m, duty: d } = this; if (d && sim.t < d.till) return d.rule; if (!m || sim.t > m.at + 6 || !o.moves) return null;
      const q = o.moves.find(x => x.n === m.n); if (!q || q.i === m.i || q.j !== m.j) return null;
      return m.round ? (m.others.includes(o) ? 'cirkulation' : null) : sim.W.yields(m.n, m.i, m.j, q.i, q.j, m.lit);
    }
    setBlink(d) { const t = this.sim.t; if (d === this.blink) d = 0; if (d) this.blinkOn = t; else this.blinkOff = t; this.blink = d; this.sim.emit('blink', { d }); }
    step(dt, inp) {
      const { sim, path } = this, ramp = (k, to, up, down) => { this[k] += clamp(to - this[k], -down * dt, up * dt); };
      ramp('gas', inp.gas || 0, 2.4, 6); ramp('brakeP', inp.brake || 0, inp.brake > .9 ? 1.7 : 3, 6);
      const v = this.v, grip = sim.mu * 9.8, drag = .1 + .005 * v + .00036 * v * v;
      let a = this.gas * min(3.1, 64 / max(v, 1), grip * .55) - drag * (v > .05 ? 1 : 0) - (this.gas < .05 && v > .3 ? .07 + .007 * v : 0) - this.brakeP * min(8.2, grip);
      if (this.v <= 0 && a < 0) a = 0; this.slip = this.brakeP * 8.2 > grip * 1.05 && v > 1; this.v = max(0, v + a * dt); if (this.v < .12 && this.gas < .05) this.v = 0; this.a = a;
      this.brake = this.brakeP > .05; this.still = this.v < .3 ? this.still + dt : 0;
      /* Turning your head: a short press looks to the side, holding it looks over the shoulder */
      const lk = inp.look || 0; this.lookT = lk && lk === this.lookD ? this.lookT + dt : 0; this.lookD = lk;
      const yaw = inp.yaw != null ? inp.yaw : lk * (this.lookT > .45 ? 2.05 : 1.1); this.yaw += clamp(yaw - this.yaw, -7.5 * dt, 7.5 * dt);
      if (abs(this.yaw) > .75) sim.seen[this.yaw < 0 ? 'L' : 'R'] = sim.t; if (abs(this.yaw) > 1.75) sim.seen[this.yaw < 0 ? 'sL' : 'sR'] = sim.t;
      if (sim.manual) this.wheel(dt, inp); else {
        this.s += this.v * dt; const to = -this.lane * KS.KIND.mw.w + (sim.nudge || 0), d = to - this.off; this.side0 = (this.side0 || 0) + clamp(clamp(d * .9, -1.5, 1.5) * min(1, this.v / 3) - (this.side0 || 0), -1.6 * dt, 1.6 * dt); this.off += this.side0 * dt; this.place();
        const k = norm(path.at(this.s + 2.5, 0, A).h - path.at(this.s - .5, 0, B).h); this.steer += clamp(clamp(k * 1.1, -.6, .6) - this.steer, -1.6 * dt, 1.6 * dt);
      }
      /* The indicator switches itself off after a turn, like in a real car */
      for (const m of this.moves) if (m.turned && !m.off && this.s > m.s1 - 1 || m.outDone && !m.off && this.s > m.s1 - 6) { m.off = true; if (this.blink && sim.t - this.blinkOn > .6 && (m.round || m.dir !== 'S')) { this.blink = 0; this.blinkOff = sim.t; sim.emit('blink', { d: 0 }); } }
    }
    /* Steering yourself: a simple model of a car with two axles */
    wheel(dt, inp) {
      const f = this.free || (this.free = { x: this.x, z: this.z, h: this.h }), v = this.v, top = clamp(.62 - v * .021, .09, .6), want = clamp(inp.steer || 0, -1, 1) * top;
      this.steer += clamp(want - this.steer, -(inp.steer ? 1.1 : 2.2) * dt, (inp.steer ? 1.1 : 2.2) * dt); const w = v * Math.tan(this.steer) / 2.7;
      f.h = norm(f.h + clamp(w, -this.sim.mu * 9 / max(v, 1), this.sim.mu * 9 / max(v, 1)) * dt); f.x += cos(f.h) * v * dt; f.z += sin(f.h) * v * dt;
      this.path.near(f.x, f.z, max(this.s - 4, 0), this.s + 9, Q); this.s = Q.s; this.off = Q.d; this.x = f.x; this.z = f.z; this.h = f.h; this.turnOff = norm(f.h - this.path.at(Q.s, 0, A).h);
    }
    place() { const w = 1.35; this.path.at(this.s + w, this.off, A); this.path.at(this.s - w, this.off, B); this.x = (A.x + B.x) / 2; this.z = (A.z + B.z) / 2; this.h = atan2(A.z - B.z, A.x - B.x) + (this.side0 && this.v > 1 ? atan2(this.side0, this.v) : 0); }
  }
  Me.prototype.leader = Car.prototype.leader;

  Object.assign(KS, { Sim, Car, Walker, TYPE, travel, halt, rect });
})();

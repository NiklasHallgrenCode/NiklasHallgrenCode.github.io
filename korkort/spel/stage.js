/* Sets the stage: turns a level's list of events into road users that arrive when you do, and does it again if you take another road.
   Also the reference driver (plan), which knows what a careful driver would do right now. The hints and the tests use it. */
(() => {
  const KS = window.KS, { Path, Car, Walker, norm, clamp, travel, KIND } = KS;
  const { abs, min, max, sqrt, hypot, cos, sin, ceil, PI } = Math;
  const Q = {}, LW = KIND.mw.w;

  /* ---- Paths for cyclists and people ---- */
  /* Straight through a junction on the cycle track: in on leg i, out on leg j, on the right-hand side */
  function track(n, i, j, reach = 75) {
    const a = n.legs[i], b = n.legs[j], k = a.e.k, off = k.w + (k.verge || 0) + (k.cyc || 1.2) / 2, h = a.ang + PI, rx = -sin(h) * off, rz = cos(h) * off;
    return new Path([[n.x + a.ux * reach + rx, n.z + a.uz * reach + rz], [n.x + a.ux * 8 + rx, n.z + a.uz * 8 + rz], [n.x + b.ux * 8 + rx, n.z + b.uz * 8 + rz], [n.x + b.ux * reach + rx, n.z + b.uz * reach + rz]]);
  }
  /* Along the pavement, over crossing z and on. side: 1 starts on the right of z.h, -1 on the left. */
  function footway(z, side, from = 14, way = 1) {
    const k = (z.leg ? z.leg.e : z.edge).k, out = (k.verge || 0) + (k.cyc || 0) + (k.walk || 2) / 2, c = cos(z.h), s = sin(z.h);
    const at = (r, d) => [z.x - s * side * r + c * d, z.z + c * side * r + s * d], e = z.half + .1;
    from = max(2, from - (k.verge || 0) - (k.cyc || 0)); const pts = [at(e + out, from * way), at(e + out, .4 * way), at(e, 0), at(-e, 0), at(-e - out, .4 * way), at(-e - out, 16 * way)], p = new Path(pts);
    return { path: p, kerb: p.S[2], far: p.S[3] };
  }
  const CLOTHES = ['#c2473d', '#2f6f9f', '#e0a52c', '#4a7a4c', '#8a5a9c', '#d8dde0', '#2f3a44', '#d9729a'], PAINT = ['#b3202a', '#e9ecee', '#2a3b52', '#7f8a92', '#1f2428', '#2f6d8f', '#d8d2c0', '#5b6e4a', '#c97b2a', '#94a7b8'];
  const pick = (sim, a) => a[sim.rnd() * a.length | 0];

  function walker(sim, z, o = {}) {
    const f = footway(z, o.side || 1, o.dist || 9, o.way || 1), P = sim.me, it = P.path.near(z.x, z.z, max(P.s, (o.near || P.s) - 60), (o.near || P.s) + 60, {}), at = P.path.at(it.s);
    const q = f.path.near(at.x, at.z, f.kerb, f.far, {}).s;
    return sim.add(new Walker(sim, { ...f, zeb: z, s: 0, lane: { p: it.s, q }, pace: o.pace || 1.35 + sim.rnd() * .2, look: o.look || pick(sim, ['man', 'woman', 'pram', 'old', 'man', 'woman']), coat: pick(sim, CLOTHES), ...(o.set || {}) }));
  }
  /* How fast you will probably drive at each metre of the route: limits, bends, and slowing down for the lines where you give way */
  function guess(sim) {
    const R = sim.me.path, ice = sim.level.ice, n = R.moves.length && ceil(R.len) + 1, u = new Float64Array(n), brk = ice ? 1 : 1.9;
    for (let i = 0; i < n; i++) u[i] = min(R.limitAt(i) / 3.6 * .94, sim.me.prof[i] * (ice ? .62 : .95), ice ? 16.7 : 99);
    for (const m of R.moves) { const at = m.line | 0, lit = sim.lit(m.n); if (!lit) for (let i = max(0, at - 1); i < min(n, at + 2); i++) u[i] = min(u[i], sim.mustStop(m) ? .9 : m.ctrl === 'main' ? 99 : 4.6); }
    for (let i = n - 2; i >= 0; i--) u[i] = min(u[i], sqrt(u[i + 1] ** 2 + 2 * brk)); for (let i = 1; i < n; i++) u[i] = min(u[i], sqrt(u[i - 1] ** 2 + 2 * (ice ? .9 : 1.7)));
    return u;
  }
  /* Seconds until your front bumper is at s */
  function eta(sim, s) { const g = sim.guess || (sim.guess = guess(sim)), P = sim.me; let t = 0, v = max(P.v, 2.5); for (let i = max(0, P.front | 0); i < s; i++) { v = min(max(g[min(i, g.length - 1)], .8), sqrt(v * v + 3.4)); t += 1 / v; } return t; }

  /* Paces someone on foot so that they reach the kerb when you have `lead` seconds left to the crossing */
  function stroll(sim, k, lead) {
    k.hold = () => {
      if (k.s > k.kerb - .5) return false; const P = sim.me, d = k.lane.p - P.front;
      const need = (k.kerb - k.s) / max((d > 0 ? eta(sim, k.lane.p) : 0) - lead, .2);
      k.going = need > (k.going ? .45 : .8); k.pace = clamp(need, 1, 1.9); return !k.going;
    };
    return k;
  }
  const auto = (sim, o) => sim.add(new Car(sim, { color: pick(sim, PAINT), body: sim.rnd() * 3 | 0, ...o }));

  const bike = (sim, path, s, vs) => sim.add(new Car(sim, { path, s, v: 4.8, type: 'bike', color: pick(sim, CLOTHES), vs, keep: true }));
  /* A car that comes from one road and leaves by another, timed to meet you at junction m. It starts as far away as it needs to drive at a normal speed. */
  function meet(sim, m, o) {
    const { W } = sim, n = m.n, path = W.route([...(o.pre || []), o.from, n.id, o.to, ...(o.post || [])]), q = path.moves.find(x => x.n === n), z = sim.touch(n, m, q), v = min(13, path.limitAt(q.line) / 3.6 * .92), goal = o.wait || !z ? q.line : q.s0 + z.b0, body = sim.rnd() * 3 | 0;
    return { goal, m, z, off: (o.off || 0) - (m.round ? 1.3 : 0), v, far: min(o.dist || 230, goal - 5), make: s => auto(sim, { path, s, v: v * .95, type: o.type || 'car', f: .94, far: 340, body: o.body ?? body, ...(o.color ? { color: o.color } : {}) }) };
  }
  /* Keeps someone's arrival in step with yours until you are both close */
  function sync(sim, x) {
    if (x.free) return; const P = sim.me, mine = x.m.line - P.front, T = max(eta(sim, x.m.line) + x.off + .5, .4);
    if (!x.car) { // not on the road yet: when does it have to start?
      if (T * x.v > x.far + 1 && mine > 12) return; const s = x.goal - min(x.far, max(T * x.v, 14)), c = x.make(s);
      if (mine > 12 && sim.movers.some(o => o !== c && hypot(o.x - c.x, o.z - c.z) < 11)) { sim.actors.pop(); sim.movers.pop(); return; } x.car = c;
    }
    const c = x.car, left = x.goal - c.front; if (mine < max(9, P.v * 1.3) || left < 4 || c.gone) { x.free = true; c.want = null; return; }
    c.want = clamp(left / T, x.v * .3, x.v * 1.15);
  }

  /* ---- Building the situations of a level ---- */
  const T = {
    hoger: 'Högerregeln', vajning: 'Väjningsplikt', stopp: 'Stopplikt', huvud: 'Huvudled', signal: 'Trafiksignal', rund: 'Cirkulationsplats', gata: 'Korsning', overgang: 'Övergångsställe', barn: 'Bollen på gatan', buss: 'Bussen vid hållplatsen',
    tag: 'Plankorsning', alg: 'Vilt på vägen', hinder: 'Möte vid hinder', kurva: 'Kurva', start: 'Start från vägkanten', pafart: 'Påfart', omkorning: 'Omkörning', avfart: 'Avfart', stopstrack: 'Långsamt fordon', morkt: 'Gående utan reflex', ovning: 'Övning'
  };
  const SIT = {
    /* A junction, with whoever the level puts there */
    node(sim, m, e = {}) {
      const kind = m.round ? 'rund' : m.signal && !m.n.sig.blink ? 'signal' : m.ctrl === 'yield' ? 'vajning' : m.ctrl === 'stop' ? 'stopp' : m.ctrl === 'main' ? 'huvud' : 'hoger';
      const x = { kind, title: e.title || T[kind], m, s: m.line, at: m.line - (e.at || (e.walk ? 185 : 95)), from: m.line - 45, to: m.s1 + (m.c.b.zebra ? 4 : 1), praise: !!(e.cars || e.bikes || e.walk || e.light || m.ctrl === 'stop'), tip: e.tip };
      x.start = () => {
        const n = m.n, name = id => n.legs.findIndex(l => l.to === id);
        x.cars = (e.cars || []).map(c => meet(sim, m, c));
        x.bikes = (e.bikes || []).map(b => {
          const p = track(n, name(b.from), name(b.to)), z = sim.W.zone(sim.me.path, m.s0 - 4, m.s1 + 14, p, 30, p.len - 20, 1.9); if (!z) return null;
          return { make: s => bike(sim, p, s, { ...z, rule: b.rule || 'svang-cykel', m }), far: z.b0 - 3, goal: z.b0, m: { line: z.a0 - 2 }, off: b.off || 0, v: 5, z };
        }).filter(Boolean);
        x.walk = (e.walk || []).map(w => { const l = n.legs[name(w.leg)]; return stroll(sim, walker(sim, l.zebraX, { near: m.s1, side: w.side, set: { turn: m.c.b === l && m.dir !== 'S' } }), w.lead || 3.2); });
        if (e.light) lights(sim, m, e.light, x);
      };
      x.run = (x, dt) => { for (const c of [...x.cars, ...x.bikes]) sync(sim, c); if (x.lamp) x.lamp(); };
      return x;
    },
    /* A crossing between junctions */
    zebra(sim, f, s, e) {
      const x = { kind: 'overgang', title: e.bike ? 'Cykelöverfart' : T.overgang, s, at: s - (e.at || (e.walk ? 190 : 95)), from: s - 45, to: s + 4, praise: !!e.walk || !!e.bike, tip: e.tip };
      x.start = () => {
        x.walk = (e.walk || []).map(w => { return stroll(sim, walker(sim, f.z, { near: s, side: w.side, dist: w.dist, way: w.way }), w.lead || 4.8); });
        if (e.bike) { const z0 = f.z, sd = e.bike, c = cos(z0.h), n = sin(z0.h), at = r => [z0.x - n * sd * r - c * 2.6, z0.z + c * sd * r - n * 2.6], p = new Path([at(52), at(4), at(-4), at(-40)]), z = sim.W.zone(sim.me.path, s - 12, s + 12, p, 20, p.len - 6, 1.9);
          x.bikes = [{ make: q => bike(sim, p, q, { ...z, rule: 'cykeloverfart' }), far: z.b0 - 3, goal: z.b0, m: { line: z.a0 - 2 }, off: .4, v: 5, z }]; }
      };
      x.run = x => { for (const b of x.bikes || []) sync(sim, b); };
      return x;
    },
    /* A ball rolls out between parked cars. A child runs after it. */
    child(sim, f, s, e) {
      const x = { kind: 'barn', title: T.barn, s, at: s - 70, from: s - 40, to: s + 5, praise: true, tip: e.tip };
      x.run = () => {
        const P = sim.me, d = s - P.front; if (x.ball || d > clamp(P.v * 3.1, 12, 34)) return;
        const a = P.path.at(s), r = [-sin(a.h), cos(a.h)], line = (o, l) => new Path([[a.x + r[0] * o, a.z + r[1] * o], [a.x + r[0] * (o - l), a.z + r[1] * (o - l)]]);
        x.ball = sim.add({ kind: 'ball', soft: true, x: a.x, z: a.z, len: .3, wid: .3, h: 0, path: line(3.4, 16), s: 0, v: 4.2, step(dt) { this.v = max(0, this.v - .55 * dt); this.s = min(this.s + this.v * dt, 15.5); const p = this.path.at(this.s); this.x = p.x; this.z = p.z; } });
        const p = line(4.9, 13.5); x.kid = sim.add(new Walker(sim, { path: p, kerb: 2.1, far: 8.2, lane: { p: s, q: 4.9 }, pace: 2.9, dash: true, look: 'child', coat: '#e0a52c', rule: 'barn', from: sim.t + 1.15, hold() { return sim.t < this.from; } }));
      };
      x.reset = x => { x.ball = x.kid = null; };
      return x;
    },
    /* Parked cars on your side and someone coming towards you */
    narrow(sim, f, s, e) {
      const x = { kind: 'hinder', title: T.hinder, s, at: s - 85, from: s - 45, to: s + f.len / 2 + 12, praise: true, tip: e.tip };
      x.start = () => {
        const path = sim.W.route(e.route), P = sim.me, at = P.path.at(s), c = path.near(at.x, at.z).s, z = sim.W.zone(P.path, s - 45, s + 45, path, c - 45, c + 45, 2.15);
        x.car = { make: s => auto(sim, { path, s, v: 7, f: .94, vs: { ...z, rule: 'hinder' } }), far: min(z.b0 - 5, 130), goal: z.b0, m: { line: z.a0 - 3 }, off: e.off ?? .2, v: 7.6 };
      };
      x.run = x => sync(sim, x.car);
      return x;
    },
    /* A bus that wants to leave its stop */
    bus(sim, f, s, e) {
      const x = { kind: 'buss', title: T.buss, s, at: s - 110, from: s - 55, to: s + 22, praise: true, tip: e.tip };
      x.start = () => {
        const path = sim.W.route(e.route), P = sim.me, p = P.path.at(s), b = path.near(p.x, p.z).s, slow = sim.me.path.limitAt(s) <= 50;
        const c = x.bus = auto(sim, { path, s: b - 1, v: 0, type: 'bus', color: '#c8202a', off: 3.15, keep: true, vs: null }); c.moves = path.moves;
        c.step = dt => {
          const rear = s + c.s - (b - 1) - c.len / 2, d = rear - P.front, u = max(P.v, 1); // how close you are
          if (!x.t && d < u * 1.1 + u * u / 4.4 + 8) { x.t = sim.t; x.fair = d > u + u * u / 5; c.blinker = -1; }
          const past = P.rear > rear + c.len + 1, wait = sim.t - x.t; if (!x.t) { c.brake = true; return; }
          if (!x.out) { c.brake = false; c.blink = -1; if (wait > 1.9 && (past || P.v < 6.5 && d > 1.5 && d < 30 || d / u > 7)) x.out = sim.t; else { if (!past && P.front > rear + 1 && wait > 1.2 && x.fair && slow) sim.breach('buss', c); return; } }
          const k = clamp((sim.t - x.out) / 4.2, 0, 1); c.shift = () => 3.15 * (1 - KS.smooth(k)); if (k > .9) c.blinker = 0; Car.prototype.step.call(c, dt);
        };
      };
      x.reset = x => { x.t = x.out = 0; };
      return x;
    },
    /* A railway crossing where the train always comes */
    rail(sim, f, s, e) {
      const x = { kind: 'tag', title: T.tag, s, at: s - 200, from: s - 90, to: s + 8, praise: !e.quiet, tip: e.tip }, P = sim.me, line = s - 6.5;
      const r = { s, line, f, t: 0, on: false, bar: 0, flash: false, reset() { Object.assign(r, { t: 0, on: false, bar: 0, flash: false, train: null }); }, step(dt) {
        const d = line - P.front, u = P.v; if (!r.on && !e.quiet && d < u * 1.1 + u * u / 4 + 14 && d > u + u * u / 9) { r.on = true; r.t = 0; }
        if (r.on) {
          r.t += dt; const T1 = 13; r.flash = r.t < T1 + 11; r.bar = r.t < 3.5 ? 0 : r.t < T1 + 7.5 ? min(1, (r.t - 3.5) / 5) : max(0, 1 - (r.t - T1 - 7.5) / 3.5);
          if (r.t > 5 && !r.train) { const h = sim.W.N && f.h, p = P.path.at(s), c = cos(h), n = sin(h); r.train = sim.add({ kind: 'train', s: 0, len: 62, wid: 3, h, x: 0, z: 0, d: -31 - 26 * (T1 - 5), step(dt) { this.d += 26 * dt; this.x = p.x + c * this.d; this.z = p.z + n * this.d; if (this.d > 420) this.gone = true; } }); }
        }
        if (r.flash && P.front > line + .4 && P.front < line + 5 && P.v > .3 && !r.broke) { r.broke = true; sim.fault('tag'); }
      } };
      x.rail = r; sim.rails.push(r); return x;
    },
    /* An elk walks out of the forest, and then another one */
    elk(sim, f, s, e) {
      const x = { kind: 'alg', title: T.alg, s, at: s - 260, from: s - 120, to: s + 8, praise: true, tip: e.tip };
      x.run = () => {
        const P = sim.me, d = s - P.front, u = P.v; if (x.elk || d > max(u * 4.1, 30)) return; const a = P.path.at(s), r = [-sin(a.h), cos(a.h)], sd = e.side || 1;
        const go = (delay, off, size) => { const p = new Path([[a.x + r[0] * sd * 13 + cos(a.h) * off, a.z + r[1] * sd * 13 + sin(a.h) * off], [a.x - r[0] * sd * 34 + cos(a.h) * off, a.z - r[1] * sd * 34 + sin(a.h) * off]]);
          return sim.add({ kind: 'animal', len: 2.5 * size, wid: .9, size, path: p, s: 0, v: 0, phase: 0, x: 0, z: 0, h: 0, p: s + off, q: 13, step(dt) { delay -= dt; this.v = delay > 0 ? 0 : 2.9; this.s += this.v * dt; this.phase += this.v * dt * 2; const o = p.at(this.s); this.x = o.x; this.z = o.z; this.h = o.h; if (this.s > p.len) this.gone = true; } }); };
        x.elk = [go(0, 0, 1), go(3.4, 2.5, .72)];
      };
      x.reset = x => { x.elk = null; };
      return x;
    },
    /* Someone in dark clothes who walks along the edge of the road. The car moves out a little by itself, the speed is up to you. */
    dark(sim, f, s, e) {
      const P = sim.me, off = P.path.segAt(s).e.k.w / 2 + .35, x = { kind: 'morkt', title: T.morkt, s, at: s - 260, from: s - 70, to: s + 40, praise: true, tip: e.tip };
      x.start = () => { x.who = sim.add({ kind: 'walker', look: 'man', coat: '#1c2026', along: true, len: .5, wid: .5, v: 1.2, s: 0, p: s, phase: 0, x: 0, z: 0, h: 0, step(dt) { if (P.s > this.p - 90) this.p += this.v * dt; this.phase += this.v * dt * 3.6; const o = P.path.at(this.p, off, {}); this.x = o.x; this.z = o.z; this.h = o.h; } }); };
      x.run = () => { const d = P.s - x.who.p; sim.nudge = -1.25 * KS.smooth(min((d + 34) / 22, (10 - d) / 7)); if (abs(d) < 1.5 && !x.past) { x.past = true; if (P.v * 3.6 > 50) sim.fault('gaende-morker', x.who); } };
      x.end = () => { sim.nudge = 0; }; x.reset = x => { sim.nudge = 0; x.past = false; };
      return x;
    },
    /* Someone slow in front of you */
    lead(sim, f, s, e) {
      const x = { kind: 'stopstrack', title: e.title || 'Bilen framför', s, at: s - (e.gap || 60) - 30, from: s - 40, to: s + (e.len || 300), praise: false, tip: e.tip };
      x.start = () => { const path = sim.W.route(e.route), p = sim.me.path.at(min(sim.me.s + (e.gap || 60), sim.me.path.len - 5)), c = auto(sim, { path, s: path.near(p.x, p.z).s, v: sim.me.v, type: e.type || 'car', f: e.f || .8, color: e.color || pick(sim, PAINT) }); x.car = c; };
      x.run = x => { if (e.brake && !x.hit && sim.me.s > s + e.brake) { x.hit = sim.t; } if (x.hit && x.car) x.car.want = sim.t - x.hit < 3.2 ? 1.5 : null; };
      x.reset = x => { x.hit = 0; };
      return x;
    },
    /* An exercise on the practice road. do: start, gears, bends, line (stop at it), hill (stop at the line and start again) or brake (as hard as you can) */
    drill(sim, f, s, e) {
      const P = sim.me, x = { kind: 'ovning', do: e.do, title: e.title, s, at: s - e.from, from: s - e.from, to: s + e.to, praise: e.do !== 'gears', tip: e.tip, line: e.do === 'line' || e.do === 'hill' ? s : null };
      x.run = x => {
        const d = s - P.front, still = abs(P.v) < .1;
        if (e.do === 'gears') x.praise = x.praise || (sim.stick ? P.gear > 2 && P.clutch < .3 : P.v > 9.5);
        if (x.line != null && !x.stood) { if (still && d < 5 && d > -.5) x.stood = sim.t; else if (d < -.7) { x.stood = sim.t; sim.fault('ovn-linje'); } }
        if (e.do !== 'brake' || x.stood) return; if (!x.v && d < 0) { x.v = P.v; x.v0 = P.front; if (P.v < 11.6) sim.fault('ovn-fart', null, `${Math.round(P.v * 3.6)} km/h vid konerna`); }
        if (x.v && (still || d < -45)) { x.stood = sim.t; x.len = Math.round(P.front - x.v0); x.to = P.front + 2; if (x.v >= 11.6) { if (x.len > 25) sim.fault('ovn-broms', null, still ? `${x.len} meter` : ''); else sim.emit('note', { id: 'bromsat', n: x.len }); } }
      };
      x.reset = x => { x.stood = x.v = 0; x.to = s + e.to; if (e.do === 'gears') x.praise = false; };
      return x;
    }
  };

  /* Traffic signals that change at the right moment for you. mode: red, green or yellow. */
  function lights(sim, m, mode, x) {
    const P = sim.me, n = m.n;
    if (mode === 'green') { sim.setLight(n, m.i, 1); n.sig.hold = true; x.lamp = () => { if (P.rear > m.s0 + 2 || m.line - P.front < 2 && P.v > 4) n.sig.hold = false; }; return; }
    if (mode === 'red') { sim.setLight(n, m.i, 24); n.sig.hold = true; x.lamp = () => { if (n.sig.hold && (m.line - P.front < 22 || P.v < 1)) { n.sig.hold = false; sim.setLight(n, m.i, 25.5); } }; return; }
    sim.setLight(n, m.i, 6); n.sig.hold = true; x.lamp = () => { const d = m.line - P.front; if (!x.changed && d < P.v * 1.25 + P.v * P.v / 5.4 + 6) { x.changed = true; sim.setLight(n, m.i, 11); } };
    x.reset = x => { x.changed = false; };
  }

  /* The route has changed: forget what was waiting further on. People and cars that are already out there go on with their own business. */
  function clear(sim, after, was, now) {
    const cut = was ? was.s0 : after, busy = new Set(); sim.situations = sim.situations.filter(x => x.s < cut || was && x.m === was); sim.rails = sim.rails.filter(r => r.s < cut); sim.traffic = null; sim.nudge = 0;
    for (const n of Object.values(sim.W.N)) if (n.sig && !(was && was.n === n)) n.sig.hold = false;
    for (const x of sim.situations) { if (was && x.m === was) { x.m = now; x.to = now.s1 + 1; } for (const c of [...(x.cars || []), ...(x.bikes || [])]) if (c.car) busy.add(c.car); }
    for (const o of sim.actors) {
      if (o.along) o.gone = true; else if (o.kind === 'walker' && o.lane && o.lane.p > cut + 5) { o.lane = { p: Infinity, q: Infinity }; o.hold = null; }
      if (o.kind === 'animal') o.p = -Infinity; if (o.kind !== 'car') continue; if (o.vs && o.vs.a0 > cut) o.vs = null; if (!busy.has(o)) o.want = null; if (Object.hasOwn(o, 'step')) delete o.step;
    }
  }

  /* Reads a level: { route, ev: { node: {...} }, extra: [{ t, edge: [a, b], s, ... }] }.
     When the route changes it is called again, and sets up everything further on than `after`. was and now: the junction where you left the old route, before and after. */
  KS.stage = (sim, after = null, was = null, now = null) => {
    const { level: L, W, me: P } = sim, R = P.path, first = after == null;
    if (first) {
      sim.goal = R.len - (L.stopShort || 0); sim.plot = {}; const evs = L.ev || {}, used = {};
      for (const m of R.moves) { const id = m.n.id; used[id] = (used[id] || 0) + 1; let e = evs[used[id] > 1 ? id + '#' + used[id] : id]; if (Array.isArray(e)) e = e[(sim.seed - 1) % e.length]; sim.plot[m.ni] = e; }
      sim.extras = (L.extra || []).map(e => e.any ? { ...e, ...e.any[(sim.seed - 1) % e.any.length] } : e).filter(e => e.off !== null).map(e => {
        const g = W.edgeOf(...e.edge), es = g.dir > 0 ? e.s : g.e.len - e.s, way = R.segs.find(x => x.e === g.e); return { e, es, edge: g.e, dir: way ? way.dir : 0, f: e.t === 'narrow' || e.t === 'zebra' || e.t === 'rail' ? g.e.feats.find(f => abs(f.s - es) < 4) : e };
      });
    } else clear(sim, after, was, now);
    /* What the level has planned for a junction only fits if you come from the same road and leave by the same road as planned */
    const from = first ? -1 : after, event = m => { const i = R.src ? R.src[m.ni] : m.ni; return i == null || R.ids[m.ni - 1] !== L.route[i - 1] || R.ids[m.ni + 1] !== L.route[i + 1] ? {} : sim.plot[i]; };
    for (const m of R.moves) if (m.s0 > from) { const e = event(m); if (e !== null) sim.situations.push(SIT.node(sim, m, e)); }
    for (const x of sim.extras) { const s = R.from(x.edge, x.es, x.dir, from); if (s != null && s > from) sim.situations.push(SIT[x.e.t](sim, x.f, s, x.e)); }
    if (first && L.kerb) sim.situations.push({ kind: 'start', title: T.start, s: P.s, at: P.s - 1, from: P.s - 9, to: P.s + 9, praise: true, run(x) { if (x.go || P.v < .5) return; x.go = true; if (P.blink !== -1) sim.fault('blinkers-start'); if (sim.t - sim.seen.sL > 9) sim.fault('doda-vinkeln-start'); }, reset(x) { x.go = false; }, end() { if (P.blink === -1) { P.blink = 0; P.blinkOff = sim.t; sim.emit('blink', { d: 0 }); } } });
    if (L.motorway && R.segs.some(g => g.e.kind === 'mw' && g.s0 > from)) motorway(sim);
    if (L.traffic) ambient(sim, L.traffic);
    if (L.night) sim.lamps = dt => beams(sim, dt);
    if (!first) { sim.situations.sort((a, b) => a.s - b.s); sim.situations.forEach((x, i) => { x.i = i; }); }
  };

  /* Oncoming cars now and then, so that the road is not empty */
  function ambient(sim, rate) {
    let next = 2; const P = sim.me;
    sim.traffic = dt => { const { ids } = P.path;
      next -= dt; if (next > 0) return; next = (5 + sim.rnd() * 9) / rate;
      const end = P.path.moves.find(m => m.s0 > P.s); if (!end || end.s0 - P.s < 70 || sim.movers.length > 9) return; const g = P.path.segAt(P.s), i = end.ni - 1; if (g.s1 < end.s0 - 1 || g.e.one) return;
      const n = end.n, legs = n.legs.filter(l => l.e !== g.e && !l.one), from = legs.length ? pick(sim, legs) : null; if (!from) return;
      const path = sim.W.route([from.to, n.id, ids[i], ...(i ? [ids[i - 1]] : [])]), q = path.moves.find(x => x.n === n);
      if (sim.movers.some(o => hypot(o.x - n.x, o.z - n.z) < 40)) return; auto(sim, { path, s: max(3, q.line - 45), v: 7, f: .9 + sim.rnd() * .08, type: sim.rnd() < .12 ? 'van' : 'car' });
    };
  }

  /* ---- Motorway: lane 0 is the slip road and its extra lane, 1 the right lane, 2 the left lane ---- */
  function motorway(sim) {
    const { W, me: P } = sim, R = P.path, g = R.segs.find(g => g.e.kind === 'mw'), a = g.s0, b = g.s1, mw = W.mw, endA = a + mw.accel, startB = b - mw.decel;
    const pts = []; for (let s = 0; s <= mw.mid.len; s += 6) { const p = mw.mid.at(s, mw.off); pts.push([p.x, p.z]); } const road = new Path(pts); road.limitAt = () => 110; const S0 = road.near(...['x', 'z'].map(k => R.at(a)[k])).s; // the player's s = road s - S0 + a
    sim.mwOf = s => s - S0 + a; sim.lanesAt = s => s < a || s > b ? [0] : [...(s < endA || s > startB ? [0] : []), 1, 2]; P.laneAt = s => s < a + 60 || s > b - 60 ? 0 : 1; const cars = () => sim.actors.filter(o => o.path === road);
    const put = (s, lane, v, o = {}) => auto(sim, { path: road, s: s - a + S0, lane, off: -lane * LW, v, top: v, far: 700, ...o });
    const lane = (o, l) => abs(o.off + l * LW) < LW * .6;
    /* The car you change lane in front of or behind */
    sim.gapIn = l => { let f = Infinity, r = Infinity, back = null; for (const o of cars()) if (lane(o, l) || o.lane === l) { const d = sim.mwOf(o.s) - P.s; if (d >= 0) f = min(f, d - (o.len + P.len) / 2); else if (-d - (o.len + P.len) / 2 < r) { r = -d - (o.len + P.len) / 2; back = o; } } return { f, r, back }; };
    sim.shiftLane = dir => { // dir -1: left, 1: right
      const to = P.lane - dir; if (!sim.lanesAt(P.s).includes(to) || P.v < 4) return false; const out = to > P.lane, side = out ? -1 : 1, t = sim.t, merge = P.lane === 0, off = to === 0;
      if (P.blink !== side || t - P.blinkOn < .9) sim.fault(off ? 'blinkers-avfart' : 'blinkers-korfalt'); if (t - sim.seen[out ? 'sL' : 'sR'] > 7) sim.fault('doda-vinkeln-korfalt');
      const q = sim.gapIn(to), need = q.back && q.back.v > P.v ? (q.back.v - P.v) ** 2 / (2 * max(q.r - 3, .3)) : 0; if (q.r < 6 || q.f < 5 || need > 2) sim.breach(merge ? 'pafart' : 'korfaltsbyte', q.r < 6 || need > 2 ? q.back : { type: 'car' });
      if (merge && P.v < 21) sim.fault('fart-pafart'); P.duty = { rule: merge ? 'pafart' : 'korfaltsbyte', till: t + 5 }; P.lane = to; P.shifted = t; return true;
    };
    let slow = 0, left = 0;
    sim.lanes = dt => {
      const s = P.s, t = sim.t; if (s < a || s > b) return;
      if (P.lane === 0 && s > endA - 8 && s < startB - 100) { sim.fault('accel-slut'); P.lane = 1; P.shifted = t; }
      if (P.lane > 0 && s > b - 45) { sim.fault('missad-avfart'); sim.emit('missed'); return; }
      const free = P.lane === 2 && !cars().some(o => { const d = sim.mwOf(o.s) - s; return lane(o, 1) && d > -22 && d < 95; }); left = free ? left + dt : 0; if (left > 8) { sim.fault('hall-hoger'); left = 0; }
      if (P.blink && P.lane && t - P.shifted > 6 && t - P.blinkOn > 8 && s < startB - 300) sim.fault('blinkers-kvar');
      slow = P.lane > 0 && s < startB && s > endA + 200 && P.v < 22 && !(sim.ahead.who && sim.ahead.gap < 90) ? slow + dt : 0; if (slow > 4) { sim.fault(s > startB - 450 ? 'broms-avfart' : 'langsamt'); slow = -9; }
    };
    const kinds = [];
    const situ = (kind, s, at, from, to, o) => { const x = { kind, title: T[kind], s, at, from, to, praise: true, ...o }; kinds.push(x); sim.situations.push(x); };
    /* Cars in the right lane that reach the slip road at the same time as you. The best gap is where you end up if you accelerate well. */
    situ('pafart', a, a - 230, a - 100, endA + 40, { start(x) { const t = (a + 150 - P.s) / 21, at = a + 150, v = 26.5; x.cars = [[-4.4, 'car'], [1.5, 'car'], [4.1, 'truck'], [10.6, 'car'], [13, 'van']].map(([d, type]) => put(at - v * (t + d), 1, type === 'truck' ? 25 : v, { type, top: type === 'truck' ? 24.4 : v })); x.v0 = t; put(at - 30 * (t + 6), 2, 30); },
      run(x) { if (P.s > a + 20) return; const t = max(.5, (a + 150 - P.s) / clamp(P.v, 12, 27)); for (const [i, d] of [-4.4, 1.5, 4.1, 10.6, 13].entries()) { const c = x.cars[i], left = a + 150 - sim.mwOf(c.s); c.want = left > 30 ? clamp(left / (t + d), 21, 29) : null; } }, end(x) { x.cars.forEach(c => { c.want = null; }); } });
    /* A lorry ahead, and a fast car behind you in the left lane */
    const mid = a + (b - a) * .4; situ('omkorning', mid, endA + 60, endA + 60, startB - 380, { start(x) { x.truck = put(max(P.s + 150, endA + 190), 1, 22.4, { type: 'truck', top: 22.4 }); x.fast = [put(P.s - 260, 2, 33), put(P.s - 330, 2, 32)]; for (const c of x.fast) c.keep = true; },
      run(x) { const gap = sim.mwOf(x.truck.s) - P.s, at = o => o === P ? P.s : sim.mwOf(o.s);
        for (const c of cars()) { // the car in front of you overtakes the lorry too, so you see how it is done
          if (c === x.truck || x.fast.includes(c)) continue; const s = at(c), d = at(x.truck) - s;
          if (c.lane === 1 && d > 0 && d < 75 && s > P.s && ![P, ...cars()].some(o => o !== c && (lane(o, 2) || o.lane === 2) && at(o) - s < 25 && s - at(o) < 45)) { c.lane = 2; c.blinker = -1; c.top = 31; c.passing = true; }
          else if (c.passing && c.lane === 2 && d < -34) { c.lane = 1; c.blinker = 1; } if (c.blinker && abs(c.off + c.lane * LW) < .2) { c.blinker = 0; if (c.lane === 1) c.passing = false; }
        } for (const [i, c] of x.fast.entries()) { const d = P.s - sim.mwOf(c.s); if (gap < 105 || P.blink === -1 && gap < 140) x.free = true; c.want = d > 40 && !x.free ? clamp(P.v + (d - 95 - i * 45) * .12, 20, 36) : null; } if (!x.passed && gap < -30 && P.lane === 1) { x.passed = true; sim.emit('note', { id: 'omkord' }); } }, reset(x) { x.free = x.passed = false; } });
    situ('avfart', startB, startB - 700, startB - 370, b + 40, { start() { put(P.s + 260, 1, 25.5); put(P.s - 150, 1, 26.5); } });
    sim.mwRoad = { a, b, endA, startB };
    let n = 3; const was = sim.traffic; sim.traffic = dt => { if (was) was(dt); n -= dt; if (n > 0 || P.s < a - 300) return; n = 6 + sim.rnd() * 7; if (cars().length < 11 && P.s > endA + 300 && P.s < startB - 200) put(P.s + 420, 1, 25 + sim.rnd() * 2); };
  }

  /* ---- High and low beam ---- */
  function beams(sim, dt) {
    const P = sim.me, dark = P.path.segAt(P.s).e.k.edge && !sim.level.lit; let met = Infinity, front = Infinity;
    for (const o of sim.actors) { if (o.kind !== 'car' || o.bike) continue; const dx = o.x - P.x, dz = o.z - P.z, d = dx * cos(P.h) + dz * sin(P.h), sd = abs(dz * cos(P.h) - dx * sin(P.h)), dh = abs(norm(o.h - P.h)); if (d > 2 && sd < 14 + d * .15) { if (dh > 2) met = min(met, d); else if (dh < 1) front = min(front, d); } }
    P.dazzle = P.high && (met < 160 || front < 70) ? (P.dazzle || 0) + dt : 0; if (P.dazzle > 1.1) sim.fault('blanda');
    if (P.high && !dark && P.v > 3) { P.lit = (P.lit || 0) + dt; if (P.lit > 3) sim.fault('helljus-upplyst'); } else P.lit = 0;
    P.dim = dark && !P.high && min(met, front) > 260 && P.v > 9 ? (P.dim || 0) + dt : 0; if (P.dim > 5 && !P.toldHigh) { P.toldHigh = true; sim.emit('tip', { id: 'high' }); } if (P.dim === 0) P.toldHigh = false; if (P.dim > 13) { sim.fault('halvljus-morkt'); P.dim = 0; }
    sim.view = { met, front, dark };
  }

  /* ---- The reference driver. Returns { v: the highest sensible speed right now, stop: where and why to stop, or null } ---- */
  KS.plan = sim => {
    const P = sim.me, R = P.path, f = P.front, ice = sim.level.ice, brk = ice ? 1.05 : 2, r = { v: R.limitAt(f) / 3.6, stop: null, moves: null };
    const slow = (s, u) => { const d = s - f; if (d > -3) r.v = min(r.v, sqrt(u * u + 2 * brk * max(d, 0))); };
    const stop = (s, why, who) => { const d = s - f; if (d < -2.5) return; if (!r.stop || s < r.stop.s) r.stop = { s, why, who }; r.v = min(r.v, d < .25 ? 0 : sqrt(2 * brk * (d - .2))); };
    r.v = min(r.v, P.prof[clamp(P.s + 2 | 0, 0, P.prof.length - 1)] * (ice ? .62 : 1)); if (ice) { r.v = min(r.v, 16.7); for (let d = 4; d < 90; d += 4) { const u = P.prof[clamp(P.s + d | 0, 0, P.prof.length - 1)] * .62; r.v = min(r.v, sqrt(u * u + 2 * .8 * d)); } }
    for (const l of R.limits) if (l.s > f && l.s - f < 190) slow(l.s, l.v / 3.6);
    for (const m of P.moves) {
      if (P.rear > m.s1 || m.line - f > 130) continue; const d = m.line - f, lit = sim.lit(m.n), light = sim.light(m.n, m.i);
      if (d > -.3) {
        if (light === 'R' || light === 'RY') { stop(m.line - .5, 'rott'); continue; } if (light === 'Y' && P.v * P.v / (ice ? 2.4 : 6.6) < d) { stop(m.line - .5, 'gult'); continue; }
        if (sim.mustStop(m) && !m.stood) { stop(m.line - .7, 'stopplikt'); continue; }
        const right = m.n.legs.some((l, k) => { const q = norm(l.ang - m.n.legs[m.i].ang); return k !== m.i && q < 0 && q > -2.5; });
        if (!lit && (m.round || m.ctrl === 'yield' || m.ctrl === 'none' && right)) slow(m.line, m.ctrl === 'none' ? 5.4 : 5);
        if (d < 26) { const w = Car.prototype.wait.call(P, m); if (w) { if (lit && m.dir === 'L') { const q = w.move(m.n), z = q && sim.touch(m.n, m, q); if (z) { stop(m.s0 + z.a0 - 1, 'vanstersvang', w); continue; } } stop(m.line - .5, 'vaja', w); } }
      } else { // already past the line: you can still wait, as long as the paths have not met
        for (const o of sim.movers) { if (o === P || !o.moves) continue; const q = o.move(m.n); if (!q || q.i === m.i || !(m.round ? o.front > q.line + .4 : sim.W.yields(m.n, m.i, m.j, q.i, q.j, lit))) continue; const z = sim.touch(m.n, m, q); if (!z || o.rear - q.s0 > z.b1 || f - m.s0 > z.a0 - .3) continue; if (travel(q.s0 + z.b0 - o.front, max(o.v, 3), .3, max(o.v, 4)) < travel(m.s0 + (m.round ? min(z.a1, z.a0 + 9) : z.a1) - P.rear, P.v, ice ? 1 : 1.6, 6.5) + 1.4) stop(m.s0 + z.a0 - 1, m.dir === 'L' && !m.round ? 'vanstersvang' : 'vaja', o); }
      }
    }
    for (const w of sim.actors) {
      if (w.kind === 'walker' && w.lane && !(w.zeb && w.zeb.signal && w.state !== 'cross')) {
        const p = w.lane.p, half = w.zeb ? w.zeb.w / 2 : .8; if (p < f - 1 || p - f > 90 || w.s > w.lane.q + 1.6) continue;
        if (w.state === 'cross' || w.ready || w.dash || w.s > w.kerb - 5) stop(p - half - 1, w.dash ? 'barn' : 'gaende', w); else slow(p - half, 8);
      }
      if (w.along && w.p > f - 2 && w.p - f < 75) slow(w.p - 12, 11);
      if (w.kind === 'animal' && w.p > f - 1 && w.p - f < 130 && w.s < w.q + 5) stop(w.p - 9, 'vilt', w);
      if (w.kind === 'ball' && !sim.actors.some(k => k.dash)) { P.path.near(w.x, w.z, P.s, P.s + 40, Q); if (abs(Q.d) < 5) stop(Q.s - 5, 'barn', w); }
      if (w.vs && w.vs.rule) { const z = w.vs; if (P.rear > z.a1 || w.rear > z.b1 + .3 || z.a0 - f > 60 || f > z.a0 + .2) continue; const u = w.bike ? 5.2 : max(w.v, 6), mine = travel(z.a1 - P.rear, P.v, 1.6, max(P.v, 7)), into = travel(z.a0 - f, P.v, 1.6, max(P.v, 7)), his = max(0, z.b0 - w.front) / u, gone = (z.b1 + .3 - w.rear) / u; if (his < mine + 1.7 && gone > into - 1.2) stop(z.a0 - 1.1, w.bike ? 'cykel' : 'hinder', w); }
    }
    for (const x of sim.situations) if (x.kind === 'buss' && x.on && !x.done && x.t && x.bus && x.bus.off > .5) { const q = P.path.near(x.bus.x, x.bus.z, P.s, P.s + 90, Q).s - x.bus.len / 2; if (P.front < q + 2) stop(q - 6, 'buss', x.bus); }
    for (const x of sim.situations) if (x.kind === 'ovning' && x.on && !x.done && !x.stood) { if (x.line != null) stop(x.line - .8, 'linje'); else if (x.do === 'brake' && x.v) { r.v = 0; r.stop = { s: f, why: 'broms' }; } }
    for (const x of sim.rails) if (f < x.line + .3) { if (x.flash) stop(x.line - .6, 'tag'); else slow(x.line, 11); }
    const L = sim.ahead || P.leader(110); if (L.who) { const T = ice ? 3.6 : 2.1; r.v = min(r.v, max(0, L.gap < 4 ? (L.v < 1 ? 0 : L.v * .6) : sqrt(L.v * L.v + 2 * brk * .8 * max(0, L.gap - T * L.v - 3.5)) * (L.gap < T * L.v + 3.5 ? clamp(L.gap / (T * L.v + 3.5), .3, 1) : 1))); if (L.gap < 9 && L.v < 1) r.stop = r.stop || { s: f + L.gap, why: 'ko', who: L.who }; }
    if (sim.goal - f < 130) { if (!sim.lanes) stop(sim.goal - 3, 'framme'); else slow(sim.goal, 3); }
    return r;
  };

  Object.assign(KS, { SIT_NAMES: T, footway, track });
})();

/* Everything that stands still: roads, markings, signs, houses, trees and lamp posts. Built from the same map that the traffic drives on.
   Layers: 0 ground and pavements, 1 cycle tracks, 2 asphalt, 3 islands and kerbs, 4 markings, 5 everything that stands up. */
(() => {
  const KS = window.KS, { M, Geo, Tiles, Path, bezier, norm, clamp, lerp, smooth, rng, rect } = KS;
  const { PI, sin, cos, atan2, hypot, abs, min, max, ceil, floor, round, sqrt } = Math, TAU = 2 * PI;
  const C = { asphalt: '#50565a', walk: '#a8a9a4', cyc: '#8a5646', kerb: '#cfd0cb', line: '#f2f2ee', gravel: '#9c948a', stone: '#8d8a84', grass: '#5d7a35', post: '#8b9298', dark: '#2b3034', wood: '#6b5140', white: '#f0efe9' };
  const RATIO = { A: 101 / 114, B1: 101 / 114, E1: 4 / 3, E2: 4 / 3, E5: .48, E6: .48, E22: 56 / 110, A38: 100 / 120, A39: 80 / 120, X1: .5 };

  /* The sign atlas: a list of small pictures to draw on one big texture */
  class Atlas {
    constructor(w = 2048, h = 2048) { this.w = w; this.h = h; this.x = this.y = 2; this.row = 0; this.items = []; this.map = new Map(); }
    cell(key, w, h, o) {
      if (this.map.has(key)) return this.map.get(key).uv; w = round(w); h = round(h); if (this.x + w + 4 > this.w) { this.x = 2; this.y += this.row + 4; this.row = 0; } if (this.y + h > this.h) throw Error('atlas full at ' + key);
      const r = { key, x: this.x, y: this.y, w, h, uv: [(this.x + .5) / this.w, (this.y + .5) / this.h, (this.x + w - .5) / this.w, (this.y + h - .5) / this.h], ...o }; this.x += w + 4; this.row = max(this.row, h); this.items.push(r); this.map.set(key, r); return r.uv;
    }
  }

  KS.scene = W => {
    const T = new Tiles(96, 6), A = new Atlas(), r = rng(77), one = a => a[r() * a.length | 0], N = Object.values(W.N), roads = [], grid = new Map(), tar = new Map(), CELL = 40, built = [];
    const out = { atlas: A, heads: [], lamps: [], rails: [], signs: [], plants: { spruce: [], birch: [], tree: [], bush: [], pine: [] }, parked: [...(W.props || [])], arrows: [] };
    const G = (x, z, layer, col, mat = 0, a) => T.get(x, z, layer).at().col(col, mat, a), P = (l, t, off) => { const p = W.legAt(l, t, off); return [p.x, p.z]; }, bent = e => !!e.o.via || e.k.one;
    const wide = k => (k.sh || 0) + k.w + (k.verge || 0) + (k.cyc || 0) + (k.walk || 0), kerbed = k => !k.edge, WHITE = A.cell('white', 12, 12, { fill: '#ffffff' });
    const plant = (type, x, z, size = 1, tint, h = 1) => { const t = tint || [1 + (r() - .5) * .3, 1 + (r() - .5) * .22, 1 + (r() - .5) * .3]; out.plants[type].push([x, z, r() * TAU, size, t[0] / 2, t[1] / 2, t[2] / 2, h / 2]); };

    /* ---- What must stay clear of houses and trees: squares with road points and how wide the road is there ---- */
    const sample = (path, len, R, step = 5) => Array.from({ length: ceil(len / step) + 1 }, (_, i) => { const p = path.at(min(i * step, len), 0, {}); return [p.x, p.z, R]; });
    const keep = (map, q) => { const k = floor(q[0] / CELL) * 4000 + floor(q[1] / CELL); (map.get(k) || map.set(k, []).get(k)).push(q); }, clearOf = (map, x, z, d) => { const i = floor(x / CELL), j = floor(z / CELL); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const q of map.get(a * 4000 + b) || []) if (hypot(q[0] - x, q[1] - z) < q[2] + d) return false; return true; };
    const clear = (x, z, d = 0) => clearOf(grid, x, z, d);
    for (const e of W.E) if (e.kind !== 'mw') { roads.push(...sample(e.path, e.len, wide(e.k))); for (const q of sample(e.path, e.len, e.hw, 3)) keep(tar, q); } for (const n of N) if (n.kind === 'round') { roads.push([n.x, n.z, 30]); keep(tar, [n.x, n.z, 19]); }
    { const { mid, lane } = W.mw; roads.push(...sample(mid, mid.len, lane(0) + 8)); } roads.forEach(q => keep(grid, q));

    /* ---- Roads ---- */
    /* A strip along road e between s0 and s1 and between a and b metres to the right of its middle */
    function strip(e, s0, s1, a, b, layer, col, mat = 0) {
      if (s1 <= s0) return; const n = max(1, ceil((s1 - s0) / (e.o.wood ? 2 : bent(e) ? 5 : 24))); let p = null;
      for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), f = v => typeof v === 'number' ? v : lerp(v[0], v[1], i / n), oa = f(a), ob = f(b), u = e.path.at(s, oa, {}), v = e.path.at(s, ob, {}), q = [[u.x, u.z], [v.x, v.z], s, oa / e.w, ob / e.w]; if (p) G((q[0][0] + p[0][0]) / 2, (q[0][1] + p[0][1]) / 2, layer, col, mat).flat(p[0], p[1], q[1], q[0], [[p[2], p[3]], [p[2], p[4]], [q[2], q[4]], [q[2], q[3]]]); p = q; }
    }
    const mark = (e, s0, s1, off, w = .12) => { const f = d => typeof off === 'number' ? off + d : off.map(v => v + d); strip(e, s0, s1, f(-w / 2), f(w / 2), 4, C.line, M.line); };
    function dashes(e, s0, s1, off, on, gap, w = .12, skip = []) { for (let s = s0; s + on <= s1; s += on + gap) if (!skip.some(q => s + on > q[0] && s < q[1])) mark(e, s, s + on, off, w); }
    /* A band between two curves, from leg l's right side to leg q's left side, going round a corner */
    function join(l, q, a0, a1, b0, b1, layer, col, mat) {
      const line = (a, b) => { const p = W.legAt(l, l.cut, a), z = W.legAt(q, q.cut, -b), L = hypot(p.x - z.x, p.z - z.z) * .4; return bezier(p.x, p.z, p.h + PI, L, z.x, z.z, z.h, L, 3); }, u = line(a0, b0), v = line(a1, b1), n = 8, at = (c, t) => c[round(t * (c.length - 1))];
      for (let i = 0; i < n; i++) { const a = at(u, i / n), b = at(v, i / n), c = at(v, (i + 1) / n), d = at(u, (i + 1) / n); G(a[0], a[1], layer, col, mat).flat(a, b, c, d, [[0, 0], [0, 1], [1, 1], [1, 0]]); }
    }
    const arc = (c, p, q, n = 7) => { const a = atan2(p[1] - c[1], p[0] - c[0]), d = norm(atan2(q[1] - c[1], q[0] - c[0]) - a), R = hypot(p[0] - c[0], p[1] - c[1]); return Array.from({ length: n + 1 }, (_, i) => [cos(a + d * i / n), sin(a + d * i / n), R]); };
    const fan = (n, pts, layer, col, mat) => pts.forEach((a, i) => G(n.x, n.z, layer, col, mat).fan([n.x, n.z], [a, pts[(i + 1) % pts.length]]));
    const next = (n, i) => { const g = k => ((n.legs[i].ang - n.legs[k].ang) % TAU + TAU) % TAU || TAU; return n.legs.map((_, k) => k).sort((a, b) => g(a) - g(b))[0]; }; // the first way out of a roundabout

    for (const n of N) if (n.kind === 'round') roundabout(n); else if (n.kind === 'cross' || n.kind === 'bend') crossing(n);
    for (const e of W.E) if (e.kind === 'mw') motorway(e); else street(e);
    for (const n of N) if (n.kind === 'cross' || n.kind === 'round') lines(n);
    for (const z of W.zebras) zebra(z);

    function crossing(n) {
      const poly = [], L = n.legs; L.forEach((l, i) => {
        const c = n.corners[i], q = L[c.k], kl = l.e.k, kq = q.e.k, p0 = P(l, l.cut, l.hw), p1 = P(q, q.cut, -q.hw); poly.push(P(l, l.cut, -l.hw), p0);
        if (c.flat || c.out) {
          if (c.out) { const k = hypot(p0[0] - p1[0], p0[1] - p1[1]) * .4; poly.push(...bezier(...p0, W.legAt(l, l.cut).h + PI, k, ...p1, W.legAt(q, q.cut).h, k, 2)); }
          if (kl.cyc && kq.cyc) join(l, q, kl.w + kl.verge, kl.w + kl.verge + kl.cyc, kq.w + kq.verge, kq.w + kq.verge + kq.cyc, 1, C.cyc, 0);
          if (kl.walk && kq.walk) join(l, q, wide(kl) - kl.walk, wide(kl), wide(kq) - kq.walk, wide(kq), 0, C.walk, M.slabs); if (kerbed(kl) && kerbed(kq)) join(l, q, l.hw - .02, l.hw + .14, q.hw - .02, q.hw + .14, 3, C.kerb, 0);
        } else {
          const m = P(l, c.ta, l.hw + c.r), a = arc(m, P(l, c.ta, l.hw), P(q, c.tb, -q.hw)), at = (v, R) => [m[0] + v[0] * R, m[1] + v[1] * R], w = kl.verge ? kq.walk : kq.verge ? kl.walk : min(kl.walk || 0, kq.walk || 0); poly.push(P(l, c.ta, l.hw), ...a.map(v => at(v, v[2])), P(q, c.tb, -q.hw));
          for (let j = 0; j + 1 < a.length; j++) { const band = (r0, r1, layer, col, mat) => G(m[0], m[1], layer, col, mat).flat(at(a[j], r0), at(a[j], r1), at(a[j + 1], r1), at(a[j + 1], r0), [[j, 0], [j, 1], [j + 1, 1], [j + 1, 0]]); if (w) band(a[j][2] - w, a[j][2], 0, C.walk, M.slabs); if (kerbed(kl) || kerbed(kq)) band(a[j][2] - .14, a[j][2] + .02, 3, C.kerb); }
        }
      }); fan(n, poly, 2, C.asphalt, M.asphalt);
    }

    function roundabout(n) {
      const L = n.legs, poly = [], on = (R, t) => [n.x + cos(t) * R, n.z + sin(t) * R], ring = (r0, r1, a0, a1, layer, col, mat) => { const k = max(2, ceil(abs(a1 - a0) * r1 / 2.5)); for (let i = 0; i < k; i++) { const a = lerp(a0, a1, i / k), b = lerp(a0, a1, (i + 1) / k); G(...on(r1, a), layer, col, mat).flat(on(r0, a), on(r1, a), on(r1, b), on(r0, b), [[a * r1, 0], [a * r1, 1], [b * r1, 1], [b * r1, 0]]); } };
      for (let i = 0, k = 0; k < L.length; k++, i = next(n, i)) { // round the circle the way the traffic goes
        const j = next(n, i), a = L[i], b = L[j], ka = a.e.k, kb = b.e.k, p = new Path(W.conn(n, i, j).pts), w0 = a.hw - (a.one ? 0 : a.w / 2), w1 = b.hw - (b.one ? 0 : b.w / 2), edge = (s, d) => { const t = clamp(s / p.len, 0, 1), o = p.at(s, lerp(w0, w1, t) + .75 * sqrt(sin(PI * t)) + d, {}); return [o.x, o.z]; };
        for (let s = 0; s < p.len; s += 1.4) { const t = min(s + 1.4, p.len); poly.push(edge(s, 0)); if (kerbed(ka) || kerbed(kb)) G(...edge(s, 0), 3, C.kerb).flat(edge(s, 0), edge(s, .16), edge(t, .16), edge(t, 0)); } poly.push(edge(p.len, 0));
        if (ka.walk && kb.walk) { // pavement and cycle track round the outside
          const a1 = a.ang - (((a.ang - b.ang) % TAU + TAU) % TAU || TAU), as = (off, R) => Math.asin(min(.9, off / R)), ca = ka.w + (ka.verge || 0) + 1.1, cb = kb.w + (kb.verge || 0) + 1.1, wa = wide(ka) - 1.3, wb = wide(kb) - 1.3; if (ka.cyc && kb.cyc) ring(24.3, 26.5, a.ang - as(ca, 25.4), a1 + as(cb, 25.4), 1, C.cyc); ring(26.5, 29.1, a.ang - as(wa, 27.8), a1 + as(wb, 27.8), 0, C.walk, M.slabs);
        }
      }
      fan(n, poly, 2, C.asphalt, M.asphalt); ring(7.9, n.ri + .3, 0, TAU, 3, C.stone, M.stone); ring(n.ri + .14, n.ri + .36, 0, TAU, 3, C.kerb); const o = G(n.x, n.z, 5, '#5c7a34', M.leaf);
      for (let k = 0; k < 20; k++) { const p = (t, R, y) => [n.x + cos(t) * R, y, n.z + sin(t) * R], a = k / 20 * TAU, b = (k + 1) / 20 * TAU; o.quad(p(a, 8, .02), p(b, 8, .02), p(b, 6.6, .5), p(a, 6.6, .5)); o.quad(p(a, 6.6, .5), p(b, 6.6, .5), p(b, 3.2, .95), p(a, 3.2, .95)); o.tri(p(a, 3.2, .95), p(b, 3.2, .95), [n.x, 1.1, n.z]); }
      for (let k = 0; k < 9; k++) plant('bush', ...on(k % 2 ? 2 : 4.4, k / 9 * TAU + .3), .8 + r() * .5, k % 3 ? null : [1.5, .8, .95]); plant('birch', n.x, n.z, .62);
      L.forEach((l, i) => { // the island between the way in and the way out
        if (l.one) return; const from = L.findIndex((_, k) => next(n, k) === i), a = new Path(W.conn(n, i, next(n, i)).pts), b = new Path(W.conn(n, from, i).pts), u = [], v = [], off = q => (q[1] - n.z) * l.ux - (q[0] - n.x) * l.uz, rel = (p, d) => { const o = p.at(d, -1.95, {}); return [o.x, o.z]; }, far = q => hypot(q[0] - n.x, q[1] - n.z);
        for (let s = 0; s < a.len; s += .8) { const q = rel(a, s); if (far(q) < 17.4) break; if (off(q) < -.1) u.push(q); } for (let s = b.len; s > 0; s -= .8) { const q = rel(b, s); if (far(q) < 17.4) break; if (off(q) > .1) v.push(q); } if (u.length < 3 || v.length < 3) return;
        const at = (c, t) => c[round(t * (c.length - 1))], k = min(u.length, v.length), inset = (a, b, d = .16) => { const L = hypot(b[0] - a[0], b[1] - a[1]) || 1, m = min(d, L / 2); return [a[0] + (b[0] - a[0]) / L * m, a[1] + (b[1] - a[1]) / L * m]; }; let p = [u[0], v[0]];
        for (let t = 0; t < k; t++) { const q = [at(u, t / (k - 1)), at(v, t / (k - 1))]; G(...q[0], 3, C.kerb).flat(p[0], q[0], q[1], p[1]); G(...q[0], 3, C.stone, M.stone).flat(inset(p[0], p[1]), inset(q[0], q[1]), inset(q[1], q[0]), inset(p[1], p[0])); p = q; }
        l.island = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2];
      });
    }

    function street(e) {
      const k = e.k, [A0, B0] = [W.N[e.a], W.N[e.b]], [la, lb] = [A0, B0].map(n => n.legs.find(l => l.e === e)), S0 = la.cut, S1 = e.len - lb.cut; strip(e, S0, S1, -e.hw, e.hw, 2, C.asphalt, M.asphalt);
      if (k.one) { mark(e, S0, S1, -(e.hw - .5), .2); mark(e, S0, S1, e.hw - 1.1, .2); return; }
      const begins = (n, l, side, cyc) => { if (n.kind === 'round') return cyc ? 23.2 : k.cyc ? 24.7 : 26.6; if (n.kind !== 'cross' && n.kind !== 'bend') return 0; const i = n.legs.indexOf(l), m = n.legs.length, c = side > 0 ? n.corners[i] : n.corners[(i + m - 1) % m]; return c.flat || c.out ? l.cut : side > 0 ? c.a : c.b; };
      for (const sd of [1, -1]) {
        const a = c => begins(A0, la, sd, c), b = c => e.len - begins(B0, lb, -sd, c), v = k.w + (k.verge || 0); if (k.cyc) strip(e, a(1), b(1), sd * v, sd * (v + k.cyc), 1, C.cyc); if (k.walk) strip(e, a(0), b(0), sd * (wide(k) - k.walk), sd * wide(k), 0, C.walk, M.slabs);
        if (kerbed(k)) strip(e, S0, S1, sd * (e.hw - .02), sd * (e.hw + .14), 3, C.kerb); else strip(e, S0, S1, sd * e.hw, sd * (e.hw + .7), 0, C.gravel, M.stone);
      }
      /* The dashes stop at crossings and turn into a warning line before a junction */
      const skip = [], end = (n, l, q) => { if (l.zebra) skip.push(q(l.zebra - 2.6, l.zebra + 2.6)); if (n.kind === 'round') skip.push(q(0, 35)); return n.kind === 'cross' ? max(l.cut, l.line) + .8 : l.cut; }, a = end(A0, la, (u, v) => [u, v]), b = e.len - end(B0, lb, (u, v) => [e.len - v, e.len - u]);
      for (const f of e.feats) if (f.t === 'zebra') skip.push([f.s - (f.bike ? 5 : 3), f.s + 3]); else if (f.t === 'rail') skip.push([f.s - 3, f.s + 3]);
      if (k.mid) { const land = k.mid === 'land', zone = land ? 80 : 26, u = A0.kind === 'cross' ? a + zone : a, v = B0.kind === 'cross' ? b - zone : b, warn = land ? [9, 3] : [3, 1]; dashes(e, a, u, 0, ...warn, .12, skip); dashes(e, u, v, 0, ...(land ? [3, 9] : [1, 3]), .12, skip); dashes(e, v, b, 0, ...warn, .12, skip); }
      if (k.edge) { for (const q of [-1, 1]) dashes(e, S0 + 1, S1, q * k.w, 1, 2, .12); for (let s = S0 + 30; s < S1 - 20; s += 50) for (const q of [1, -1]) { const p = e.path.at(s, q * (e.hw + 1.1), {}); stake(p.x, p.z, p.h + (q < 0 ? PI : 0)); } }
    }

    function motorway(e) {
      const { mid, s0, s1, accel, decel, median: m, lane } = W.mw, w = KS.KIND.mw.w, F = { path: mid, w, k: KS.KIND.mw, o: { via: 1 } }, a = 40, b = mid.len - 40, x = lane(0) - w / 2, sh = 2.6, tp = 70, S = (u, v, p, q, l = 2, c = C.asphalt, t = M.asphalt) => strip(F, u, v, p, q, l, c, t);
      S(a, b, -m - .7, m + .7, 0, C.gravel, M.stone); S(a, b, m - .8, x + sh); S(a, b, -x - sh, -m + .8); S(s0 - 40, s0 + accel, x, x + w + 1.4); S(s0 + accel, s0 + accel + tp, x, [x + w + 1.4, x + sh]); S(s1 - decel - tp, s1 - decel, x, [x + sh, x + w + 1.4]); S(s1 - decel, s1 + 40, x, x + w + 1.4);
      for (const q of [1, -1]) { mark(F, a, b, q * m, .2); dashes(F, a, b, q * (m + w), 3, 9, .15); } mark(F, a, b, -x, .2); mark(F, a, s0 - 30, x, .2); dashes(F, s0, s0 + accel + 40, x, 3, 3, .2); mark(F, s0 + accel + 50, s1 - decel - 70, x, .2); dashes(F, s1 - decel - 60, s1, x, 3, 3, .2); mark(F, s1 + 30, b, x, .2); mark(F, s0, s0 + accel, x + w, .2); mark(F, s1 - decel, s1, x + w, .2);
      mark(F, s0 + accel, s0 + accel + tp, [x + w, x], .2); mark(F, s1 - decel - tp, s1 - decel, [x, x + w], .2);
      const rail = (u, v, off) => { const n = ceil((v - u) / 8); for (let i = 0; i < n; i++) { const p = mid.at(lerp(u, v, i / n), off, {}), q = mid.at(lerp(u, v, (i + 1) / n), off, {}), g = G(p.x, p.z, 5, '#aab1b5'); g.quad([p.x, .42, p.z], [q.x, .42, q.z], [q.x, .74, q.z], [p.x, .74, p.z]); g.col('#7d858a').box(p.x - .05, 0, p.z - .05, p.x + .05, .7, p.z + .05, 'nsew'); } };
      rail(a, b, -.4); rail(a, b, .4); rail(a, s0 - 90, x + sh + .6); rail(s0 + accel + 80, s1 - decel - 90, x + sh + .6); rail(a, b, -x - sh - .6); for (let s = a; s < b; s += 50) for (const o of [x + sh + 1.1, -x - sh - 1.1]) if (o < 0 || !(s > s0 - 90 && s < s0 + accel + 90 || s > s1 - decel - 90 && s < s1 + 60)) { const p = mid.at(s, o, {}); stake(p.x, p.z, p.h + (o < 0 ? PI : 0)); }
    }
    function stake(x, z, h) { const g = G(x, z, 5, C.white).at(x, 0, z, h); g.box(-.04, 0, -.06, .04, 1, .06); g.col(C.dark).box(-.045, .72, -.065, .045, .9, .065); g.col('#ffffff', M.sign).quad([-.06, .75, -.04], [-.06, .75, .04], [-.06, .87, .04], [-.06, .87, -.04], uvs(WHITE)); g.quad([.06, .75, .04], [.06, .75, -.04], [.06, .87, -.04], [.06, .87, .04], uvs(WHITE)); }
    function uvs(q) { return [[q[0], q[3]], [q[2], q[3]], [q[2], q[1]], [q[0], q[1]]]; }

    /* Stop lines and the triangles where you give way */
    function lines(n) {
      const L = n.legs, tooth = (x, z, h) => { const g = G(x, z, 4, C.line, M.line).at(x, 0, z, h); g.tri([.05, 0, -.27], [.05, 0, .27], [-.7, 0, 0]); };
      L.forEach((l, i) => {
        if (n.kind === 'round') { if (l.one && l.dir > 0) return; const c = W.conn(n, i, next(n, i)), p = new Path(c.pts); for (let o = -1.5; o <= 1.6; o += .75) { const q = p.at(c.line, o, {}); tooth(q.x, q.z, q.h); } return; }
        if (n.sig || l.ctrl === 'stop') { const a = P(l, l.line, -.2), b = P(l, l.line, -l.hw + .15), c = P(l, l.line + .4, -l.hw + .15), d = P(l, l.line + .4, -.2); G(...a, 4, C.line, M.line).flat(a, b, c, d); }
        else if (l.ctrl === 'yield') for (let o = .45; o < l.hw - .2; o += .75) { const q = W.legAt(l, l.line, -o); tooth(q.x, q.z, q.h + PI); }
      });
    }
    function zebra(z) {
      const c = cos(z.h), s = sin(z.h), at = (u, v) => [z.x + c * u - s * v, z.z + s * u + c * v], box = (u0, u1, v0, v1) => { const p = at((u0 + u1) / 2, (v0 + v1) / 2); G(...p, 4, C.line, M.line).flat(at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)); }, H = z.half + (z.node && z.node.kind === 'round' ? .9 : -.05), row = (u) => { for (let v = -H + .1; v + .5 <= H; v += 1) box(u - .25, u + .25, v, v + .5); };
      if (z.kind === 'zebra') { const n = round(H * 2 / 1), a = -(n - .5) / 2; for (let i = 0; i < n; i++) box(-z.w / 2, z.w / 2, a + i, a + i + .5); if (z.over) { row(-1.6); row(-3.6); const p = z.edge; for (const q of [-1, 1]) strip({ path: new Path([at(-2.6, q * (H + .1)), at(-2.6, q * (H + 45))]), w: 2, k: {}, o: {} }, 0, 44, -1.1, 1.1, 1, C.cyc); for (const q of [-1, 1]) strip({ path: new Path([at(0, q * (wide(p.k) - .2)), at(0, q * (H + 45))]), w: 2, k: {}, o: {} }, 0, max(1, H + 44 - wide(p.k)), -1, 1, 0, C.walk, M.slabs); } }
      else { row(-1); row(1); }
    }

    /* ---- Signs. h is the direction that the reader drives. list: [sign, width in metres], from the top down. ---- */
    function pic(id) { if (id[0] === '#') return A.map.get(id).uv; const k = RATIO[id] || (id[0] === 'A' ? RATIO.A : 1), w = id === 'E22' || id === 'A39' || id[1] === '5' && id[0] === 'E' ? 170 : 150; return A.cell(id, w, w * k, id.startsWith('C31') ? { limit: id.slice(4) } : { svg: id }); }
    const ratio = id => id[0] === '#' ? A.map.get(id).h / A.map.get(id).w : RATIO[id] || (id[0] === 'A' ? RATIO.A : 1);
    function post(x, z, h, list, o = {}) {
      const g = G(x, z, 5, C.post).at(x, 0, z, h); let y = o.y || 2.05, top = y; for (const [id, w] of list) top += w * ratio(id) + .06; const legs = o.legs ? [-o.legs / 2, o.legs / 2] : [0]; for (const q of legs) g.cyl(.03, q, 0, top - .04, .035, .035, 6);
      y = top; for (const [id, w] of list) { const H = w * ratio(id), uv = uvs(pic(id)); y -= H + .06; g.col('#ffffff', M.sign).quad([-.03, y, -w / 2], [-.03, y, w / 2], [-.03, y + H, w / 2], [-.03, y + H, -w / 2], uv); g.col('#9aa0a4', M.sign).quad([-.005, y, -w / 2], [-.005, y, w / 2], [-.005, y + H, w / 2], [-.005, y + H, -w / 2], uv); g.col(C.post); out.signs.push({ id, x, z, h }); }
    }
    const aside = l => l.hw + (l.e.k.verge ? 1.2 : l.e.k.walk ? .45 : 1.5), near = l => { const L = l.e.limits; return l.dir > 0 ? L[0][1] : L.at(-1)[1]; }, into = (l, t, off = -aside(l)) => { const p = W.legAt(l, t, off); return [p.x, p.z, p.h + PI]; }, away = (l, t, off = aside(l)) => { const p = W.legAt(l, t, off); return [p.x, p.z, p.h]; };
    /* Backs of signs are grey: the shader only shows colour on the side that faces the reader */
    for (const n of N) {
      for (const l of n.legs) {
        if (n.kind === 'cross') {
          const land = l.e.k.edge, big = land ? 1.15 : 1; if (l.ctrl === 'yield') post(...into(l, l.line + .5), [['B1', big]]); if (l.ctrl === 'stop') post(...into(l, l.line + .5), [['B2', .85 * big]]);
          if (l.ctrl === 'main') { const t = max(l.cut + 5, (l.zebra || 0) + 4); post(...into(l, t + 3), [['B4', .72 * big]]); post(...away(l, t), [['B4', .72 * big]]); }
        }
        if (n.kind === 'round' && !(l.one && l.dir > 0)) { const i = n.legs.indexOf(l), c = W.conn(n, i, next(n, i)), p = new Path(c.pts), q = p.at(c.line - 1.3, 2.9, {}); post(q.x, q.z, q.h, [['B1', 1], ['D3', .75]]); if (l.island) post(...l.island, q.h, [['B1', .9], ['D3', .7]], { y: 1.7 }); if (l.e.k.edge && l.e.len > 200) post(...into(l, 135), [['A30', 1.1]]); }
        /* Speed limits: after every junction where some other road has another limit */
        if (l.one && l.dir < 0) continue; if (n.legs.some(q => q !== l && !(q.one && q.dir > 0) && near(q) !== near(l))) { const id = 'C31-' + near(l), t = n.kind === 'round' ? 42 : n.kind === 'plain' ? 14 : max(l.cut + 9, (l.zebra || 0) + 7); if (l.e.kind === 'mw') { const m = W.mw; for (const o of [m.lane(0) + 4.2, .0]) { const p = m.mid.at(m.s0 + m.accel + 120, o, {}); post(p.x, p.z, p.h, [[id, 1.15]], { y: o ? 2 : 1.6 }); } } else post(...away(l, t), [[id, l.e.k.edge ? .95 : .78]]); }
      }
    }
    for (const e of W.E) e.limits.forEach(([s, v], i) => { if (!i) return; const o = e.hw + 1.5, a = e.path.at(s, o, {}), b = e.path.at(s, -o, {}), was = e.limits[i - 1][1], tight = Math.min(v, was) === 50; post(a.x, a.z, a.h, [...(tight ? [[v === 50 ? 'E5' : 'E6', 1.2]] : []), ['C31-' + v, .95]]); post(b.x, b.z, b.h + PI, [...(tight ? [[was === 50 ? 'E5' : 'E6', 1.2]] : []), ['C31-' + was, .95]]); });
    for (const z of W.zebras) if (!z.signal && z.kind === 'zebra') for (const q of [1, -1]) { const l = z.leg, c = cos(z.h), s = sin(z.h), k = (l ? l.e : z.edge).k, o = z.half + (k.verge ? 1.1 : .45), u = -q * (z.w / 2 + .5) - (z.over && q > 0 ? 3 : 0); post(z.x + c * u - s * q * o, z.z + s * u + c * q * o, z.h + (q < 0 ? PI : 0), z.over ? [['B8', .72], ['B3', .72]] : [['B3', .72]]); }
    { const at = (a, b, t, id, w = 1, off) => { const l = W.edgeOf(a, b); post(...away(l, t, off), [[id, w]]); }; at('V31', 'V32', 13, 'A15', .95); at('L2', 'L3', 70, 'A19', 1.1); at('L3', 'L2', 70, 'A19', 1.1); at('M0', 'M1', 22, 'E1', 1.15); at('M0', 'M1', 22, 'E1', 1.15, -4.2); const x = W.edge('M2', 'M3'), p = x.path.at(x.len - 95, 3.6, {}); post(p.x, p.z, p.h, [['E2', 1.1]]); }

    /* Direction signs before the roundabouts and the motorway */
    const TO = { N5: 'Norrtorp', E5: 'Handelsområde', C51: 'Centrum', S5: 'Centrum', L1: 'Kvarnby', L3: 'Sjövik', M0: 'Storköping', C53: 'Centrum', M2: 'Storköping', M4: 'Hagby', M5: 'Lillmon' };
    for (const n of N) if (n.kind === 'round') n.legs.forEach((l, i) => {
      if (l.one && l.dir > 0) return; const arms = n.legs.map((q, k) => k === i || q.one && q.dir < 0 ? null : { k, a: norm(q.ang - l.ang - PI), t: TO[q.to] || `R${q.to}` in TO ? TO[q.to] : { R1: 'Kvarnby', R2: 'Norrtorp', R3: 'Sjövik' }[q.to] || q.e.name, green: q.to === 'M0' }).filter(Boolean); const key = `#${n.id}-${l.to}`; A.cell(key, 380, 270, { arms }); const land = l.e.k.edge || l.e.k.one, t = min(l.e.len - 40, land ? 105 : 68); post(...into(l, t, -(l.hw + (l.e.k.verge ? 2.9 : l.e.k.walk ? 1.6 : 2.6))), [[key, land ? 3.1 : 2.7]], { y: 1.5, legs: 1.6 }); l.names = arms;
    });
    { const m = W.mw, big = (s, key, w, h, o) => { A.cell(key, w, h, o); const p = m.mid.at(s, m.lane(0) + 5.6, {}); post(p.x, p.z, p.h, [[key, w / 100]], { y: 1.7, legs: 2.2 }); }; big(m.s1 - m.decel - 640, '#exit1', 380, 190, { exit: ['Hagby', 'Lillmon'], dist: '500 m' }); big(m.s1 - m.decel - 12, '#exit2', 380, 190, { exit: ['Hagby', 'Lillmon'], arrow: 1 }); }
    /* Street names at the corners */
    for (const n of N) if (n.kind === 'cross' && !n.legs[0].e.k.edge) { const c = n.corners.find(c => !c.flat && !c.out); if (!c) continue; const l = n.legs[c.i], q = n.legs[c.k], t = c.ta + .2, off = wide(l.e.k) + .25, p = P(l, max(t, q.hw + wide(q.e.k) - q.hw + .3), off), g = G(...p, 5, C.post).at(p[0], 0, p[1], 0); g.cyl(0, 0, 0, 2.75, .03, .03, 6); let y = 2.35; for (const e of new Set([l.e, q.e])) { const leg = e === l.e ? l : q, key = 'n:' + e.name; if (!e.name) continue; const uv = uvs(A.cell(key, 250, 42, { name: e.name })), w = 1.25; g.at(p[0], 0, p[1], leg.ang).col('#ffffff', M.sign); g.quad([-w / 2, y, .035], [w / 2, y, .035], [w / 2, y + .21, .035], [-w / 2, y + .21, .035], uv); g.quad([w / 2, y, -.035], [-w / 2, y, -.035], [-w / 2, y + .21, -.035], [w / 2, y + .21, -.035], uv); y += .24; } }

    /* ---- Traffic signals, the railway and bus stops ---- */
    for (const n of N) if (n.sig) n.legs.forEach((l, i) => { for (const [t, off, y] of [[l.line - .9, -(l.hw + .75), 2.35], [l.line - .9, l.hw + .75, 2.35], [l.line - .9, -(l.hw + .75), 4.9]]) { const p = W.legAt(l, t, off), g = G(p.x, p.z, 5, '#6b7378').at(p.x, 0, p.z, p.h + PI); const high = y > 4, dz = high ? -2.6 : 0; if (!high) g.cyl(0, 0, 0, off < 0 ? 5.7 : 3.4, .06, .05, 8); else g.bar([0, 5.6, 0], [0, 5.75, dz], .045, 6); g.col('#17191b').box(-.02, y, dz - .19, .16, y + .98, dz + .19, 'tbnsew'); g.box(-.03, y - .1, dz - .3, -.01, y + 1.08, dz + .3, 'tbnsew'); for (let k = 0; k < 3; k++) { g.col('#0c0d0e').cylX(-.035, y + .17 + k * .32, dz, .115); g.col('#22262a').hood(-.03, y + .17 + k * .32, dz, .13, .17); } const h = p.h + PI; out.heads.push({ n, i, x: p.x - sin(h) * dz - cos(h) * .05, z: p.z + cos(h) * dz - sin(h) * .05, y: y + .17, h }); } });
    for (const e of W.E) for (const f of e.feats) if (f.t === 'rail') railway(e, f); else if (f.t === 'busstop') busStop(e, f); else if (f.t === 'line') { strip(e, f.s, f.s + .4, .2, e.hw - .15, 4, C.line, M.line); } else if (f.t === 'sign') { const p = e.path.at(f.s, e.hw + 1.5, {}); for (const [id] of f.list) if (id[0] === '#') A.cell(id, 300, 46, { name: id.slice(1) }); post(p.x, p.z, p.h, f.list); } else if (f.t === 'cones') for (let k = 0; k < 4; k++) for (const o of [-.15, e.hw - .1]) cone(e.path.at(f.s + k * 10, o, {}));
    function cone(p) { const g = G(p.x, p.z, 5, '#e2571b').at(p.x, 0, p.z, p.h); g.box(-.17, 0, -.17, .17, .035, .17, 'tnsew'); g.cyl(0, 0, .035, .24, .125, .093, 9, false); g.col('#f2f2ee').cyl(0, 0, .24, .37, .093, .067, 9, false); g.col('#e2571b').cyl(0, 0, .37, .56, .067, .028, 9); }
    function railway(e, f) {
      const p = e.path.at(f.s, 0, {}), h = f.h, F = { path: new Path([[p.x - cos(h) * 420, p.z - sin(h) * 420], [p.x, p.z], [p.x + cos(h) * 420, p.z + sin(h) * 420]]), w: 2, k: {}, o: {} }; strip(F, 0, 840, -2.1, 2.1, 0, '#77706a', M.stone); for (let s = 240; s < 600; s += .65) if (abs(s - 420) > 5.5) strip(F, s, s + .24, -1.25, 1.25, 1, '#5b4a3e'); strip(F, 414.6, 425.4, -1.9, 1.9, 4, '#3b3f42'); for (const o of [-.74, .74]) strip(F, 0, 840, o - .05, o + .05, 4, '#8f8a86');
      for (let s = 20; s < 840; s += 55) if (abs(s - 420) > 15) { const q = F.path.at(s, 2.9, {}), g = G(q.x, q.z, 5, '#7c8488').at(q.x, 0, q.z, h); g.cyl(0, 0, 0, 7.4, .11, .08, 6); g.bar([0, 6.6, 0], [0, 6.9, -2.9], .04, 5); } for (const y of [5.6, 6.7]) for (let s = 0; s < 840; s += 60) { const a = F.path.at(s, 0, {}), b = F.path.at(s + 60, 0, {}); G(a.x, a.z, 5, '#3a3f43').bar([a.x, y, a.z], [b.x, y, b.z], .014, 3); }
      for (const d of [1, -1]) { // d: the way the reader drives along the road
        const q = e.path.at(f.s - d * 5, d * (e.hw + .9), {}), k = q.h + (d < 0 ? PI : 0), g = G(q.x, q.z, 5, C.post).at(q.x, 0, q.z, k); g.cyl(0, 0, 0, 3.7, .05, .05, 6); post(q.x + sin(k) * -.0, q.z, k, [['A39', 1.15]], { y: 2.9 }); g.at(q.x, 0, q.z, k).col('#17191b').box(-.12, 2.05, -.42, .02, 2.55, .42, 'tbnsew'); g.col('#dfe3e4').box(-.3, 0, .35, .3, 1.15, .75, 'tnsew');
        out.rails.push({ e, f, x: q.x, z: q.z, h: k, len: e.hw + .55 }); for (const [m, id] of [[60, 1], [120, 2], [180, 3]]) { const v = e.path.at(f.s - d * (m + 5), d * (e.hw + 1.4), {}); A.cell('#bar' + id, 60, 150, { bars: id }); post(v.x, v.z, v.h + (d < 0 ? PI : 0), id === 3 ? [['A35', 1.05], ['#bar3', .36]] : [['#bar' + id, .36]], { y: id === 3 ? .9 : 1 }); }
      }
    }
    function busStop(e, f) {
      const k = e.k, sd = f.side, o = e.hw, S = (a, b, p, q) => strip(e, a, b, p.map ? p.map(v => v * sd) : p * sd, q.map ? q.map(v => v * sd) : q * sd, 2, C.asphalt, M.asphalt), way = sd > 0 ? 1 : -1, u = d => f.s + way * d, band = (a, b, p, q) => a < b ? S(a, b, p, q) : S(b, a, p.map ? [...p].reverse() : p, q.map ? [...q].reverse() : q); band(u(-26), u(-13), o - .1, [o, o + 2.95]); band(u(-13), u(9), o - .1, o + 2.95); band(u(9), u(24), o - .1, [o + 2.95, o]);
      strip(e, min(u(-12), u(8)), max(u(-12), u(8)), sd * (o + 2.95), sd * (o + 5.5), 0, C.walk, M.slabs); const p = e.path.at(u(-3), sd * (o + 5), {}), h = p.h + (sd < 0 ? PI : 0), g = G(p.x, p.z, 5, '#5d666b').at(p.x, 0, p.z, h);
      for (const x of [-2, 2]) for (const z of [-.6, .6]) g.cyl(x, z, 0, 2.4, .035, .035, 5); g.col('#3d464b').box(-2.3, 2.4, -.95, 2.3, 2.52, .8, 'tbnsew'); g.col('#9fb4bd', M.glass).box(-2, .25, .6, 2, 2.2, .64, 'ns'); g.box(-2.02, .25, -.4, -1.98, 2.2, .6, 'ew'); g.col(C.wood).box(-1.5, .42, .1, 1.5, .5, .5); const q = e.path.at(u(6), sd * (o + 3.4), {}); post(q.x, q.z, q.h + (sd < 0 ? PI : 0), [['E22', 1]], { y: 2.2 });
    }

    /* ---- Houses ---- */
    /* Is there room for a building at x, z, turned h? */
    const fits = (x, z, h, L, D, gap = .5) => { const c = cos(h), s = sin(h), nx = ceil(L / 7), nz = ceil(D / 7); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const u = (i / nx - .5) * L, v = (j / nz - .5) * D; if (!clear(x + c * u - s * v, z + s * u + c * v, gap)) return false; } const q = { x, z, h, len: L, wid: D }; return !built.some(b => abs(b.x - x) < 60 && abs(b.z - z) < 60 && rect(b, q, .15)); };
    const claim = (x, z, h, L, D) => built.push({ x, z, h, len: L, wid: D }), inside = (x, z, d = 1) => built.some(b => abs(b.x - x) < 45 && abs(b.z - z) < 45 && (() => { const dx = x - b.x, dz = z - b.z, c = cos(b.h), s = sin(b.h); return abs(dx * c + dz * s) < b.len / 2 + d && abs(dz * c - dx * s) < b.wid / 2 + d; })());
    const pane = (g, x, y, w, h, z) => { const q = (a, b, c, d, e) => g.quad([a, c, e], [b, c, e], [b, d, e], [a, d, e]); g.col(C.white); q(x - w / 2 - .1, x + w / 2 + .1, y - .1, y + h + .1, z - .03); g.col('#20262b', M.glass); q(x - w / 2, x + w / 2, y, y + h, z - .05); g.col(C.white); q(x - .025, x + .025, y, y + h, z - .06); q(x - w / 2, x + w / 2, y + h * .62, y + h * .62 + .05, z - .06); };
    /* A wooden house with a pitched roof. The front looks towards -z. */
    function house(x, z, h, L, D, H, wall, roof, o = {}) {
      const g = G(x, z, 5, wall), rise = D * (o.pitch || .38), boards = o.plain ? M.stone : M.boards, base = .35; g.at(x, 0, z, h).col('#8b8a86', M.stone).box(-L / 2 - .02, 0, -D / 2 - .02, L / 2 + .02, base, D / 2 + .02, 'nsew');
      for (let k = 0; k < 4; k++) {
        const w = k % 2 ? D : L, d = -(k % 2 ? L : D) / 2; g.at(x, 0, z, h + k * PI / 2).col(wall, boards).quad([-w / 2, base, d], [w / 2, base, d], [w / 2, H, d], [-w / 2, H, d], [[0, 0], [w, 0], [w, H], [0, H]]); if (k % 2) g.tri([-w / 2, H, d], [w / 2, H, d], [0, H + rise, d], [[0, H], [w, H], [w / 2, H + rise]]);
        g.col(C.white); for (const q of [-1, 1]) g.quad([q * w / 2, base, d - .02], [q * (w / 2 - .15), base, d - .02], [q * (w / 2 - .15), H, d - .02], [q * w / 2, H, d - .02]); if (k % 2) for (const q of [-1, 1]) { const e = .4, a = [q * (w / 2 + e), H - e * rise / (D / 2), d - .36], b = [0, H + rise, d - .36]; g.quad(a, b, [b[0], b[1] + .2, b[2]], [a[0], a[1] + .2, a[2]]); }
        const n = max(1, floor((w - 1.2) / 2.7)); for (let f = 0; f < (H > 4.4 ? 2 : 1); f++) for (let i = 0; i < n; i++) { const u = (i + .5) / n * w - w / 2; if (!k && !f && i === (n >> 1)) continue; pane(g, u, base + .75 + f * 2.75, o.big ? 1.5 : 1.05, 1.25, d); } if (k % 2 && rise > 2.2) pane(g, 0, H + .35, .8, .95, d);
      }
      const n = max(1, floor((L - 1.2) / 2.7)), u = ((n >> 1) + .5) / n * L - L / 2; g.at(x, 0, z, h).col(o.door || '#3f5a4a').quad([u - .5, base, -D / 2 - .05], [u + .5, base, -D / 2 - .05], [u + .5, base + 2.05, -D / 2 - .05], [u - .5, base + 2.05, -D / 2 - .05]); g.col('#8b8a86', M.stone).box(u - .9, 0, -D / 2 - 1.1, u + .9, base - .05, -D / 2); g.col(C.white); for (const q of [-.85, .85]) g.cyl(u + q, -D / 2 - 1, base, base + 2.15, .06, .06, 5); g.col(roof, M.tiles).quad([u - 1.1, base + 2.15, -D / 2 - 1.25], [u + 1.1, base + 2.15, -D / 2 - 1.25], [u + 1.1, base + 2.6, -D / 2], [u - 1.1, base + 2.6, -D / 2], [[0, 0], [2.2, 0], [2.2, 1], [0, 1]]);
      const e = .45, X = L / 2 + e, y0 = H - e * rise / (D / 2), S = hypot(D / 2 + e, rise); g.col(roof, M.tiles); for (const q of [-1, 1]) g.quad([-X, y0 + .2, q * (D / 2 + e)], [X, y0 + .2, q * (D / 2 + e)], [X, H + rise + .2, 0], [-X, H + rise + .2, 0], [[0, 0], [2 * X, 0], [2 * X, S], [0, S]]); g.col(C.white); for (const q of [-1, 1]) g.quad([-X, y0, q * (D / 2 + e)], [X, y0, q * (D / 2 + e)], [X, y0 + .2, q * (D / 2 + e)], [-X, y0 + .2, q * (D / 2 + e)]); g.col('#8e5a48', M.stone).box(L * .2, H + rise - .5, -.35, L * .2 + .6, H + rise + .9, .3);
    }
    /* A block of flats or an office. shop: shop windows on the ground floor */
    function block(x, z, h, L, D, floors, col, roof, shop, style) {
      const g = G(x, z, 5, col), H = floors * 3 + .5; for (let k = 0; k < 4; k++) { const w = k % 2 ? D : L, d = -(k % 2 ? L : D) / 2, s = (shop && !k ? 129 : 1) + style; g.at(x, 0, z, h + k * PI / 2).col(col, M.windows, s).quad([-w / 2, 0, d], [w / 2, 0, d], [w / 2, H, d], [-w / 2, H, d], [[0, 0], [w, 0], [w, H], [0, H]]); }
      g.at(x, 0, z, h).col('#b9b4a8').box(-L / 2 - .15, H, -D / 2 - .15, L / 2 + .15, H + .3, D / 2 + .15, 'tnsew'); const X = L / 2, Z = D / 2, y = H + .3, R = style % 3 ? 3 : 1.6, i = min(3, L * .2), S = hypot(Z, R); g.col(roof, M.tiles); for (const q of [-1, 1]) { g.quad([-X, y, q * Z], [X, y, q * Z], [X - i, y + R, 0], [i - X, y + R, 0], [[0, 0], [L, 0], [L - i, S], [i, S]]); g.tri([q * X, y, -Z], [q * X, y, Z], [q * (X - i), y + R, 0], [[0, 0], [D, 0], [Z, S]]); }
      g.col('#9a5b4a', M.stone).box(-X * .4, y + R * .5, -.4, -X * .4 + .9, y + R + 1, .4); if (shop) { g.col('#6f6a62').box(-X, 2.72, -Z - .1, X, 3.12, -Z, 'tbns'); }
    }
    const SHOPS = ['Kafé', 'Bageri', 'Bokhandel', 'Apotek', 'Cyklar', 'Frisör', 'Restaurang', 'Blommor', 'Skor', 'Konditori', 'Optiker', 'Möbler'], SHEDS = ['Mataffär', 'Byggvaror', 'Bilverkstad', 'Däckservice', 'Trädgård', 'Sport'], banner = (g, text, col, x, y, z, w) => { const uv = uvs(A.cell('s:' + text, 256, 46, { shop: text, col })); g.col('#ffffff', M.sign).quad([x + w / 2, y, z], [x - w / 2, y, z], [x - w / 2, y + w * .18, z], [x + w / 2, y + w * .18, z], uv); };
    const RED = ['#8c3227', '#8c3227', '#93392c', '#d9b65c', '#e6dfcf', '#7d9099', '#cfc7b4', '#5f7a6b', '#e9e4d6'], ROOF = ['#8f4b3b', '#3b4045', '#7e4134', '#4a4744'], WALL = ['#d9b98a', '#cf9d6b', '#d8cdb8', '#c98d74', '#b9c0b4', '#e2d6b8', '#a9624c', '#c7b7a1', '#d6a78f', '#e4dccb'];
    const place = (e, s, sd, off) => { const p = e.path.at(s, sd * off, {}); return [p.x, p.z, p.h + (sd < 0 ? PI : 0)]; };
    let shops = 0, sheds = 0;
    { const w = (x, z, h, t) => { if (!fits(x, z, h, 18, 32, 1)) return; claim(x, z, h, 18, 32); t(G(x, z, 5, C.white).at(x, 0, z, h)); }; // the church
      w(478, 108, 0, g => { g.col('#ece8dc', M.stone).box(-7, 0, -8, 7, 7.5, 14, 'nsew'); g.col('#3b4045', M.tiles); for (const q of [-1, 1]) g.quad([q * 7.5, 7.3, -8], [q * 7.5, 7.3, 14.4], [0, 13, 14.4], [0, 13, -8], [[0, 0], [22, 0], [22, 9], [0, 9]]); g.col('#ece8dc', M.stone).tri([-7, 7.5, 14], [7, 7.5, 14], [0, 12.8, 14]); g.box(-3.4, 0, -14.5, 3.4, 19, -7.7, 'nsew'); g.col('#4d6b60'); for (let k = 0; k < 4; k++) { const t = k * PI / 2; g.at(478, 0, 108 - 11.1, t).tri([-3.7, 19, -3.7], [3.7, 19, -3.7], [0, 33, 0]); g.col('#20262b').quad([-.7, 13.5, -3.45], [.7, 13.5, -3.45], [.7, 16.5, -3.45], [-.7, 16.5, -3.45]); g.col('#e8c14a').cylFace(0, 11.6, -3.46, .9); g.col('#4d6b60'); } }); }
    { const x = 96, z = 540, g = G(x, z, 5, '#cfcfc8', M.stone).at(x, 0, z); g.cyl(0, 0, 0, 24, 2.4, 2.1, 14, false); g.cyl(0, 0, 22, 30, 2.2, 10, 20, false); g.cyl(0, 0, 30, 34, 10, 10, 20, false); g.col('#7a8287').cyl(0, 0, 34, 36, 10, 1, 20); claim(x, z, 0, 22, 22); } // the water tower
    const town = (a, b) => /^[CFSNE]/.test(a) && /^[CFSNE]/.test(b);
    for (const e of W.E) for (const sd of [1, -1]) {
      const k = e.kind, off = wide(e.k); if (k === 'villa') { for (let s = 15; s < e.len - 12;) { const w = 21 + r() * 6, L = 9 + r() * 4, D = 7.4 + r() * 1.6, back = off + 5.5 + r() * 2.5 + D / 2, [x, z, h] = place(e, s + w / 2, sd, back); if (s + w > e.len - 9 || !fits(x, z, h, L + 1, D + 1, 2)) { s += 4; continue; } lot(e, s, w, sd, off, x, z, h, L, D); s += w; } }
      else if (k === 'gata' && (town(e.a, e.b) || e.a === 'V33')) { const mid = /^[CS]/.test(e.a) && /^[CS]/.test(e.b); for (let s = 8; s < e.len - 8;) { const n = 4 + (r() * 6 | 0), L = n * 3.1, D = 11 + r() * 2, [x, z, h] = place(e, s + L / 2, sd, off + .25 + D / 2); if (s + L > e.len - 6 || !fits(x, z, h, L, D, .1)) { s += 2.5; continue; } const f = mid ? 3 + (r() * 3 | 0) : 2 + (r() * 2 | 0), shop = mid && r() < .72; claim(x, z, h, L, D); block(x, z, h, L, D, f, one(WALL), one(ROOF), shop, r() * 100 | 0); if (shop) { const t = SHOPS[shops++ % SHOPS.length], g = G(x, z, 5, C.white).at(x, 0, z, h), c = one(['#7a2e2e', '#2e5a7a', '#2f5d43', '#4a3b5e', '#8a5a1e']); banner(g, t, c, (r() - .5) * (L - 7), 3.16, -D / 2 - .13, 4.2); if (r() < .6) for (let q = 0; q < n; q += 2) { const u = (q + .5) * 3.1 - L / 2; g.col(c).quad([u - 1.35, 2.15, -D / 2 - 1.05], [u + 1.35, 2.15, -D / 2 - 1.05], [u + 1.35, 2.7, -D / 2 - .06], [u - 1.35, 2.7, -D / 2 - .06]); } } s += L + (r() < .74 ? .05 : 5 + r() * 5); } }
      else if (k === 'stor') { const mid = /^S[2-5]$/.test(e.a) && /^S[2-5]$/.test(e.b), shop = !mid && /^[RNE]/.test(e.b); for (let s = 20; s < e.len - 16;) { const big = shop, n = big ? 0 : 5 + (r() * 5 | 0), L = big ? 30 + r() * 16 : n * 3.1, D = big ? 20 + r() * 6 : 12, [x, z, h] = place(e, s + L / 2, sd, off + (big ? 13 : mid ? 2 : 7) + D / 2); if (s + L > e.len - 14 || !fits(x, z, h, L, D, .6)) { s += 4; continue; } claim(x, z, h, L, D); if (big) shed(x, z, h, L, D); else { const f = mid ? 4 + (r() * 2 | 0) : 3; block(x, z, h, L, D, f, one(WALL), one(ROOF), mid && r() < .5, r() * 100 | 0); } s += L + (mid ? (r() < .6 ? .05 : 7) : 12 + r() * 14); } }
      else if (e.b === 'E5') for (let s = 45; s < e.len - 20; s += 48) { const [x, z, h] = place(e, s + 17, sd, off + 12 + 10); if (fits(x, z, h, 34, 20, .6)) { claim(x, z, h, 34, 20); shed(x, z, h, 34, 20); } }
    }
    function shed(x, z, h, L, D) { const g = G(x, z, 5, C.white).at(x, 0, z, h), H = 6 + r() * 1.6, c = one(['#2e5a7a', '#8c2f2a', '#2f5d43', '#c98a1e', '#4b4f7a']), t = SHEDS[sheds++ % SHEDS.length]; g.col(one(['#d4d6d3', '#c3c9cb', '#e1ddd2']), M.boards).box(-L / 2, 0, -D / 2, L / 2, H, D / 2, 'tnsew'); g.col(c).box(-L / 2 - .1, H - 1.7, -D / 2 - .1, L / 2 + .1, H + .2, D / 2 + .1, 'nsew'); g.col('#20262b', M.glass).box(-L * .3, .3, -D / 2 - .06, L * .3, 3, -D / 2, 'n'); banner(g, t, c, 0, H - 1.5, -D / 2 - .16, 7.4); const q = (u, v) => { const cc = cos(h), s = sin(h); return [x + cc * u - s * v, z + s * u + cc * v]; }; G(x, z, 0, '#5a5f62', M.asphalt).flat(q(-L / 2, -D / 2), q(L / 2, -D / 2), q(L / 2, -D / 2 - 12.6), q(-L / 2, -D / 2 - 12.6)); for (let u = -L / 2 + 3; u < L / 2 - 2; u += 2.9) if (r() < .45) { const p = q(u, -D / 2 - 5.4); out.parked.push({ x: p[0], z: p[1], h: h + PI / 2 * (r() < .5 ? 1 : -1), body: r() * 3 | 0 }); } }
    function lot(e, s, w, sd, off, x, z, h, L, D) {
      claim(x, z, h, L, D); const col = one(RED), red = col[1] === '8' || col[1] === '9', H = r() < .35 ? 5.3 : 2.95; house(x, z, h, L, D, H, col, one(ROOF), { pitch: red ? .42 : .3 + r() * .14, door: one(['#3f5a4a', '#26506b', '#5a3a2a', '#d8c79a']), plain: r() < .2 && !red });
      const at = (u, v) => { const p = e.path.at(s + (sd > 0 ? u : w - u), sd * v, {}); return [p.x, p.z]; }, tn = e.path.at(s + w / 2).h + (sd < 0 ? PI : 0), dr = r() < .5 ? 2.4 : w - 2.4, open = (a, b) => { const m = at((a + b) / 2, off + .6); return N.every(n => hypot(n.x - m[0], n.z - m[1]) > 19); };
      const p = at(dr, off + 6); if (clear(...p, 1.4)) { const q = [at(dr - 1.6, off), at(dr + 1.6, off), at(dr + 1.6, off + 13), at(dr - 1.6, off + 13)]; G(...p, 0, C.gravel, M.stone).flat(...q); if (r() < .5) { const c = at(dr, off + 5.2 + r() * 3); if (!inside(...c, 1.2)) out.parked.push({ x: c[0], z: c[1], h: tn + PI / 2 * (r() < .7 ? 1 : -1), body: r() * 3 | 0 }); } }
      const kind = r(), hh = .7 + r() * .7; for (let u = .3; u < w - .3; u += 2) { const v = min(u + 2, w - .3), m = (u + v) / 2; if (abs(m - dr) < 2.7 || abs(m - w / 2) < 1.4 || !open(u, v)) continue; const a = at(m, off + .55), g = G(...a, 5, '#4d6b2c', M.leaf).at(a[0], 0, a[1], tn); if (!clear(...a, .1)) continue; if (kind < .55) g.box(-1.03, 0, -.35, 1.03, hh, .35, 'tnsew'); else if (kind < .8) g.col(C.white, M.boards).box(-1, .12, -.04, 1, .92, .04, 'tns'); }
      for (let i = 0; i < 3; i++) { const q = at(r() * w, off + 2.5 + r() * 17); if (inside(...q, 1.6) || !clear(...q, 1.6) || hypot(q[0] - p[0], q[1] - p[1]) < 4.5) continue; plant(one(['birch', 'tree', 'bush', 'bush', 'tree']), ...q, .55 + r() * .4); } if (r() < .22) { const q = at(w * .3, off + 4), g = G(...q, 5, C.white).at(q[0], 0, q[1], tn); if (!inside(...q, .5)) { g.cyl(0, 0, 0, 7.5, .05, .03, 6); g.col('#1f5fa8').box(0, 6.1, -.01, 1.9, 7.3, .01, 'ns'); g.col('#f5cf1c').box(.55, 6.1, -.02, .82, 7.3, .02, 'ns'); g.box(0, 6.57, -.02, 1.9, 6.83, .02, 'ns'); } }
    }

    /* ---- Trees, fields and farms ---- */
    const wood = (s, sd, k) => sin(s * .013 + sd * 2.1 + k) + .6 * sin(s * .031 + k * 1.7 + sd) > -.25, CROP = ['#c9b53a', '#8fa045', '#b7a45a', '#7f9b3c', '#d2c04a'];
    { const lake = [[1505, 806], [1600, 775], [1720, 838], [1830, 866], [1945, 850], [1990, 930], [1880, 985], [1700, 975], [1560, 930]], m = [1740, 890]; for (let i = 0; i < lake.length; i++) { const a = lake[i], b = lake[(i + 1) % lake.length], big = q => [m[0] + (q[0] - m[0]) * 1.05, m[1] + (q[1] - m[1]) * 1.09]; G(...m, 0, '#8d8468', M.stone).fan(m, [big(a), big(b)]); G(...m, 1, '#20303a', M.glass).fan(m, [a, b]); } claim(1745, 885, 0, 470, 190); }
    const farm = (x, z, h) => { if (!fits(x, z, h, 26, 30, 4)) return; claim(x, z, h, 26, 30); const c = cos(h), s = sin(h), at = (u, v) => [x + c * u - s * v, z + s * u + c * v]; house(...at(-5, -8), h, 12, 8, 5.4, '#e6dfcf', '#8f4b3b', {}); house(...at(6, 7), h + PI / 2, 20, 10, 4.6, '#8c3227', '#4a4744', { pitch: .5 }); for (let i = 0; i < 5; i++) plant(one(['tree', 'birch']), ...at(-16 + i * 7, -17), .9); }; for (const q of [[1462, 238, .2], [1585, 262, 0], [2062, 246, .1], [2166, 236, 1.5], [2158, 842, 1.6], [1330, 676, .5], [2010, 716, .2], [1180, 322, .2]]) farm(...q);
    for (const e of W.E) if (e.k.edge && e.kind !== 'mw') for (const sd of [1, -1]) { const off = wide(e.k), ramp = e.kind === 'ramp'; let run = null; for (let s = 24; s < e.len - 12; s += 6.5) { // forest here, fields there
        const w = e.o.wood || (ramp ? (e.b === 'M1' ? sd > 0 || s < 160 : sd > 0 || s > 190) : wood(s, sd, e.id)), mw = ramp && s > (e.b === 'M1' ? e.len - 210 : -1) && e.b === 'M1' || ramp && e.a === 'M2' && s < 190; if (w && !mw) for (let i = 0; i < 5; i++) { const p = e.path.at(s + (r() - .5) * 7, sd * (off + 5 + i * 7 + r() * 7), {}); if (clear(p.x, p.z, 2.6) && !inside(p.x, p.z, 3)) plant(r() < .62 ? 'spruce' : r() < .5 ? 'birch' : 'pine', p.x, p.z, .75 + r() * .6); } else if (r() < .14 && !mw) { const p = e.path.at(s, sd * (off + 3.5 + r() * 2), {}); if (clear(p.x, p.z, 2) && !inside(p.x, p.z, 2)) plant(r() < .7 ? 'bush' : 'birch', p.x, p.z, .6 + r() * .6); }
        if (!w && !ramp && !run) run = s; if ((w || s + 6.5 >= e.len - 12) && run) { const col = one(CROP); for (let u = run; u < s - 1; u += 12) { const v = min(u + 12, s), q = [e.path.at(u, sd * (off + 6), {}), e.path.at(v, sd * (off + 6), {}), e.path.at(v, sd * (off + 85), {}), e.path.at(u, sd * (off + 85), {})].map(p => [p.x, p.z]), m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; if (clear(...m, 8) && clear(...q[2], 5) && clear(...q[3], 5) && !inside(...m, 22)) G(...m, 0, col, M.field).flat(...q, [[u, 0], [v, 0], [v, 80], [u, 80]]); } run = null; } } }
    { const { mid, lane } = W.mw, off = lane(0) + 13; for (let s = 50; s < mid.len - 50; s += 6) for (const sd of [1, -1]) for (let i = 0; i < 4; i++) { const p = mid.at(s + r() * 6, sd * (off + i * 7.5 + r() * 7), {}); if (clear(p.x, p.z, 4) && !inside(p.x, p.z, 3)) plant(r() < .68 ? 'spruce' : r() < .5 ? 'pine' : 'birch', p.x, p.z, .8 + r() * .6); } }
    for (const e of W.E) if (e.kind === 'stor') for (const sd of [1, -1]) for (let s = 30; s < e.len - 28; s += 13) { const p = e.path.at(s, sd * (e.hw + 2.9), {}); if (e.feats.some(f => abs(f.s - s) < (f.t === 'busstop' ? 30 : 13) && (f.t !== 'busstop' || f.side === sd))) continue; plant('tree', p.x, p.z, .62 + r() * .1); }
    for (let i = 0; i < 5200; i++) { const x = -330 + r() * 1480, z = -190 + r() * 1130, k = sin(x * .017 + 1) + sin(z * .021 + 2) + .7 * sin((x + z) * .011); if (k < -.3 && r() < .8 || inside(x, z, 2.2) || !clear(x, z, 3.2)) continue; const edge = x < -20 || z < -20 || z > 540 || x > 930; if (!edge && r() < .72) continue; plant(edge ? one(['spruce', 'spruce', 'birch', 'pine', 'tree']) : one(['tree', 'birch', 'bush', 'tree']), x, z, edge ? .8 + r() * .5 : .6 + r() * .35); }

    /* ---- Street lamps ---- */
    const lamp = (x, z, h, H, arm) => { if (!clearOf(tar, x, z, .25)) return; const g = G(x, z, 5, '#727b80').at(x, 0, z, h); g.cyl(0, 0, 0, H, .075, .05, 6, false); g.bar([0, H - .05, 0], [0, H + .15, -arm], .035, 5); g.col('#4b5357').box(-.12, H + .1, -arm - .5, .12, H + .22, -arm); g.col('#fff2d8', M.head).box(-.09, H + .08, -arm - .45, .09, H + .1, -arm - .05, 'b'); out.lamps.push([x + sin(h) * (arm + .25), H + .05, z - cos(h) * (arm + .25), H > 6 ? 17 : 11]); };
    for (const e of W.E) if (!e.k.edge) { const v = e.kind === 'villa', st = e.kind === 'stor', gap = v ? 33 : 27; let i = 0; for (let s = 16; s < e.len - 12; s += gap, i++) { const sd = i % 2 && !v ? -1 : 1, off = v ? wide(e.k) + .3 : e.hw + (st ? 1.1 : .5), p = e.path.at(s, sd * off, {}); if (e.feats.some(f => (f.t === 'zebra' || f.t === 'busstop') && abs(f.s - s) < 5)) continue; lamp(p.x, p.z, p.h + (sd < 0 ? PI : 0), v ? 5 : 8, v ? .6 : 1.7); } }
    for (const n of N) if (n.kind === 'round' && n.id !== 'M3') for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .39; if (n.legs.some(l => abs(norm(l.ang - a)) < .33)) continue; lamp(n.x + cos(a) * 19.8, n.z + sin(a) * 19.8, a - PI / 2 + PI, 8, 2.2); }
    out.data = T.pack(); out.list = T.list; out.total = T.total; return out;
  };

  /* Small round things that face the reader: signal lenses and clock faces */
  Geo.prototype.cylX = function (x, y, z, R, n = 10) { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; this.tri([x, y, z], [x, y + sin(a) * R, z + cos(a) * R], [x, y + sin(b) * R, z + cos(b) * R]); } return this; };
  Geo.prototype.cylFace = function (x, y, z, R, n = 14) { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; this.tri([x, y, z], [x + cos(a) * R, y + sin(a) * R, z], [x + cos(b) * R, y + sin(b) * R, z]); } return this; };
  Geo.prototype.hood = function (x, y, z, R, d, n = 6) { for (let i = 0; i < n; i++) { const a = PI * (i / n) - .15 * (1 - 2 * i / n), b = PI * ((i + 1) / n) - .15 * (1 - 2 * (i + 1) / n); this.quad([x, y + sin(a) * R, z + cos(a) * R], [x, y + sin(b) * R, z + cos(b) * R], [x - d, y + sin(b) * R, z + cos(b) * R], [x - d, y + sin(a) * R, z + cos(a) * R]); } return this; };
})();

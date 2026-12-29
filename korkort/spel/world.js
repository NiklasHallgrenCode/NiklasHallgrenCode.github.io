/* The map: roads, junctions, lanes and the paths that cars, cyclists and people follow. No drawing here, so the tests can run it in Node.
   x points east, z points south and angles grow clockwise. The right side of a direction (dx, dz) is (-dz, dx). Lengths in metres. */
(() => {
  const KS = window.KS = window.KS || {};
  const { PI, abs, min, max, sin, cos, tan, atan2, hypot, sqrt, sign, floor, ceil, round } = Math;
  const TAU = 2 * PI;
  const norm = a => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* A line to follow. at(s, off) gives the place s metres along it, off metres to the right. near(x, z) is the reverse. */
  class Path {
    constructor(pts) {
      const n = pts.length, X = this.X = new Float64Array(n), Z = this.Z = new Float64Array(n), S = this.S = new Float64Array(n), H = this.H = new Float64Array(n);
      for (let i = 0; i < n; i++) { X[i] = pts[i][0]; Z[i] = pts[i][1]; if (i) S[i] = S[i - 1] + hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]); }
      for (let i = 0; i < n; i++) { const a = max(i - 1, 0), b = min(i + 1, n - 1); H[i] = atan2(Z[b] - Z[a], X[b] - X[a]); }
      this.n = n; this.len = S[n - 1];
    }
    idx(s) { const S = this.S; let a = 0, b = this.n - 2; while (a < b) { const m = a + b + 1 >> 1; if (S[m] <= s) a = m; else b = m - 1; } return a; }
    at(s, off = 0, o = {}) {
      const { X, Z, S, H } = this, i = this.idx(s), L = S[i + 1] - S[i], t = (s - S[i]) / L, c = clamp(t, 0, 1);
      const h = H[i] + norm(H[i + 1] - H[i]) * c;
      o.h = h; o.x = lerp(X[i], X[i + 1], t) - sin(h) * off; o.z = lerp(Z[i], Z[i + 1], t) + cos(h) * off;
      return o;
    }
    near(x, z, a = 0, b = this.len, o = {}) {
      const { X, Z, S } = this, i1 = min(this.idx(b) + 1, this.n - 1); let best = Infinity;
      for (let i = this.idx(a); i < i1; i++) {
        const dx = X[i + 1] - X[i], dz = Z[i + 1] - Z[i], L = S[i + 1] - S[i], px = x - X[i], pz = z - Z[i];
        const t = clamp((px * dx + pz * dz) / (L * L), 0, 1), ex = px - dx * t, ez = pz - dz * t, d = ex * ex + ez * ez;
        if (d < best) { best = d; o.s = S[i] + t * L; o.d = sign(dx * pz - dz * px) * sqrt(d); }
      }
      return o;
    }
  }

  const bezier = (x0, z0, h0, k0, x1, z1, h1, k1, step = .6) => {
    const ax = x0 + cos(h0) * k0, az = z0 + sin(h0) * k0, bx = x1 - cos(h1) * k1, bz = z1 - sin(h1) * k1, out = [];
    const n = max(4, ceil((hypot(ax - x0, az - z0) + hypot(bx - ax, bz - az) + hypot(x1 - bx, z1 - bz)) / step));
    for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; out.push([a * x0 + b * ax + c * bx + d * x1, a * z0 + b * az + c * bz + d * z1]); }
    return out;
  };
  /* A smooth turn between two straight lines, close to a circle arc. With tight (0–1) it first goes straight on and then turns harder: left turns go to the middle of the junction before they cross the other lane. */
  const turn = (x0, z0, h0, x1, z1, h1, tight = 0) => {
    const d = norm(h1 - h0), L = hypot(x1 - x0, z1 - z0); let k0 = L / 3, k1 = L / 3;
    if (abs(d) > .3) {
      const c = sin(h1 - h0), m = ((x1 - x0) * sin(h1) - (z1 - z0) * cos(h1)) / c, n = ((z1 - z0) * cos(h0) - (x1 - x0) * sin(h0)) / c; // from each end to the point where the lines meet
      if (m > 0 && n > 0) {
        const half = abs(d) / 2, room = min(m, n);
        if (tight) { // T: how far before the meeting point the turn starts
          const R = max(room * tight / tan(half), 5.5), T = min(room, 1.15 * R * tan(half)), k = clamp((4 - 4 * R * (1 / cos(half) - 1) / (T * sin(half))) / 3, .4, .85), a = m - T, b = n - T;
          const mid = bezier(x0 + cos(h0) * a, z0 + sin(h0) * a, h0, T * k, x1 - cos(h1) * b, z1 - sin(h1) * b, h1, T * k);
          return [...(a > .3 ? [[x0, z0]] : []), ...mid, ...(b > .3 ? [[x1, z1]] : [])];
        }
        const k = 4 / 3 * tan(half / 2) / tan(half); k0 = m * k; k1 = n * k;
      }
    }
    return bezier(x0, z0, h0, k0, x1, z1, h1, k1);
  };
  const spline = pts => {
    if (pts.length === 2) { const [a, b] = pts, n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 8)); return Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); }
    const P = [[2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]], ...pts, [2 * pts.at(-1)[0] - pts.at(-2)[0], 2 * pts.at(-1)[1] - pts.at(-2)[1]]], out = [pts[0]];
    for (let i = 1; i < P.length - 2; i++) {
      const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]], d = (a, b) => max(1e-6, sqrt(hypot(b[0] - a[0], b[1] - a[1])));
      const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), n = ceil(hypot(p2[0] - p1[0], p2[1] - p1[1]) / 4);
      const mix = (a, b, ta, tb, t) => [(a[0] * (tb - t) + b[0] * (t - ta)) / (tb - ta), (a[1] * (tb - t) + b[1] * (t - ta)) / (tb - ta)];
      for (let j = 1; j <= n; j++) { const t = lerp(t1, t2, j / n), a1 = mix(p0, p1, t0, t1, t), a2 = mix(p1, p2, t1, t2, t), a3 = mix(p2, p3, t2, t3, t); out.push(mix(mix(a1, a2, t0, t2, t), mix(a2, a3, t1, t3, t), t1, t2, t)); }
    }
    return out;
  };

  /* Cross-sections. w: lane, sh: shoulder. verge, cyc and walk are the strips outside the kerb, in that order. */
  const KIND = {
    villa: { w: 2.9, sh: 0, walk: 1.7, r: 4.5, limit: 30 },
    gata: { w: 3.3, sh: 0, walk: 2.6, r: 6, limit: 50, mid: 'town' },
    stor: { w: 3.5, sh: 0, verge: 5.5, cyc: 2.2, walk: 2.6, r: 5.5, limit: 50, mid: 'town' },
    land: { w: 3.5, sh: .8, r: 9, limit: 70, mid: 'land', edge: 1 },
    ramp: { w: 4, sh: 1.2, r: 8, limit: 70, edge: 1, one: 1 },
    mw: { w: 3.75, sh: 2.6, r: 8, limit: 110, edge: 1, one: 1, lanes: 2 }
  };

  const MAP = {
    /* Villaområdet: no signs, so högerregeln everywhere */
    nodes: {
      V11: [0, 0], V21: [118, -6], V31: [236, 4], V12: [-4, 96], V22: [116, 92], V32: [240, 100], V13: [2, 196], V23: [120, 190], V33: [242, 200],
      W1: [-116, 104], N2: [112, -106], N3: [250, -100],
      /* Storgatan, huvudled */
      SW: [-240, 322], S1: [4, 320, { main: ['SW', 'S2'], yield: ['V13'] }], S2: [244, 320, { main: ['S1', 'S3'], stop: ['V33'], yield: ['F1'] }],
      S3: [400, 320, { signal: 1, main: ['S2', 'S4'], yield: ['C31', 'C33'], zebra: '*' }], S4: [560, 320, { signal: 1, main: ['S3', 'S5'], yield: ['C41', 'C43'], zebra: '*' }],
      S5: [700, 320, { main: ['S4', 'R1'], yield: ['C51', 'C53'] }],
      /* Centrum */
      C31: [400, 180, { main: ['V33', 'C41'], yield: ['N31', 'S3'], zebra: ['S3', 'C41'] }], C41: [560, 178, { zebra: '*' }], C51: [700, 180, { main: ['C41', 'R2'], stop: ['S5'], zebra: ['S5'] }],
      N31: [396, 40], N41: [566, 50], F1: [244, 450, { main: ['F0', 'C33'], stop: ['S2'] }], F0: [100, 456],
      C33: [400, 450, { main: ['F1', 'C43'], yield: ['S3', 'E33'], zebra: ['S3'] }], C43: [560, 452, { main: ['C33', 'C53'], yield: ['S4', 'E43'], zebra: ['S4', 'C53'] }], C53: [700, 450, { main: ['C43', 'R3'], yield: ['S5'], zebra: ['S5'] }],
      E33: [402, 566], E43: [556, 566],
      /* Cirkulationsplatser */
      R1: [880, 320, { round: 1, zebra: ['S5', 'R2'] }], R2: [880, 140, { round: 1, zebra: ['C51'] }], R3: [880, 560, { round: 1 }],
      N5: [884, 10], E5: [1010, 136],
      /* Landsväg */
      L1: [1500, 190, { main: ['R1', 'L2'], yield: ['L9'], land: 1 }], L9: [1520, 330], L2: [2120, 300, { main: ['L8', 'L3'], stop: ['L1'], land: 1 }], L8: [2130, 100],
      L3: [2090, 760, { main: ['L2', 'L7'], yield: ['R3'], land: 1 }], L7: [2080, 940],
      /* Motorväg, driven westwards */
      M0: [880, 770, { plain: 1 }], M1: [600, 1043, { plain: 1 }], M2: [-2150, 1041, { plain: 1 }], M3: [-2430, 880, { round: 1 }], M4: [-2560, 880], M5: [-2430, 730],
      /* Trafikövningsplatsen, on its own far to the north */
      T0: [20, -900], T1: [1000, -1060]
    },
    /* [from, to, kind, options]. limits: [[metres from the first node, km/h], ...] */
    edges: [
      ['V11', 'V21', 'villa', { name: 'Rönnvägen' }], ['V21', 'V31', 'villa', { name: 'Rönnvägen' }], ['W1', 'V12', 'villa', { name: 'Lönnvägen' }], ['V12', 'V22', 'villa', { name: 'Lönnvägen' }], ['V22', 'V32', 'villa', { name: 'Lönnvägen' }],
      ['V13', 'V23', 'villa', { name: 'Björkvägen' }], ['V23', 'V33', 'villa', { name: 'Björkvägen' }], ['V11', 'V12', 'villa', { name: 'Syrenvägen' }], ['V12', 'V13', 'villa', { name: 'Syrenvägen' }], ['V13', 'S1', 'villa', { name: 'Syrenvägen' }],
      ['N2', 'V21', 'villa', { name: 'Hasselvägen' }], ['V21', 'V22', 'villa', { name: 'Hasselvägen' }], ['V22', 'V23', 'villa', { name: 'Hasselvägen' }], ['N3', 'V31', 'villa', { name: 'Almvägen' }], ['V31', 'V32', 'villa', { name: 'Almvägen' }], ['V32', 'V33', 'villa', { name: 'Almvägen' }], ['V33', 'S2', 'villa', { name: 'Almvägen' }],
      ['SW', 'S1', 'stor', { name: 'Storgatan' }], ['S1', 'S2', 'stor', { name: 'Storgatan' }], ['S2', 'S3', 'stor', { name: 'Storgatan' }], ['S3', 'S4', 'stor', { name: 'Storgatan' }], ['S4', 'S5', 'stor', { name: 'Storgatan' }], ['S5', 'R1', 'stor', { name: 'Storgatan' }],
      ['V33', 'C31', 'gata', { name: 'Torggatan', limit: 40, via: [[262, 200], [320, 192], [375, 181]] }], ['C31', 'C41', 'gata', { name: 'Torggatan', limit: 40 }], ['C41', 'C51', 'gata', { name: 'Torggatan', limit: 40 }], ['C51', 'R2', 'gata', { name: 'Torggatan', limit: 40, via: [[725, 179], [790, 160], [838, 141]] }],
      ['N31', 'C31', 'gata', { name: 'Kyrkogatan', limit: 40 }], ['C31', 'S3', 'gata', { name: 'Kyrkogatan', limit: 40 }], ['S3', 'C33', 'gata', { name: 'Kyrkogatan', limit: 40 }], ['C33', 'E33', 'gata', { name: 'Kyrkogatan', limit: 40 }],
      ['N41', 'C41', 'gata', { name: 'Stationsgatan', limit: 40 }], ['C41', 'S4', 'gata', { name: 'Stationsgatan', limit: 40 }], ['S4', 'C43', 'gata', { name: 'Stationsgatan', limit: 40 }], ['C43', 'E43', 'gata', { name: 'Stationsgatan', limit: 40 }],
      ['C51', 'S5', 'gata', { name: 'Skolgatan', limit: 30 }], ['S5', 'C53', 'gata', { name: 'Skolgatan', limit: 30 }],
      ['F0', 'F1', 'gata', { name: 'Järnvägsgatan' }], ['S2', 'F1', 'gata', { name: 'Almvägen' }], ['F1', 'C33', 'gata', { name: 'Järnvägsgatan' }], ['C33', 'C43', 'gata', { name: 'Järnvägsgatan' }], ['C43', 'C53', 'gata', { name: 'Järnvägsgatan' }], ['C53', 'R3', 'gata', { name: 'Järnvägsgatan', via: [[728, 451], [782, 490], [836, 552]] }],
      ['R1', 'R2', 'stor', { name: 'Ringvägen' }], ['R1', 'R3', 'stor', { name: 'Ringvägen' }], ['N5', 'R2', 'stor', { name: 'Ringvägen' }], ['R2', 'E5', 'gata', { name: 'Handelsvägen' }],
      ['R1', 'L1', 'land', { name: 'Kvarnbyvägen', via: [[925, 320], [1040, 316], [1180, 262], [1310, 200], [1420, 188]], limits: [[0, 50], [90, 70]] }],
      ['L9', 'L1', 'land', { name: 'Hagvägen', limit: 50 }], ['L1', 'L2', 'land', { name: 'Kvarnbyvägen', via: [[1590, 192], [1760, 196], [1930, 250], [2040, 296]], limits: [[0, 80]] }],
      ['L8', 'L2', 'land', { name: 'Riksvägen', limit: 90 }], ['L2', 'L3', 'land', { name: 'Riksvägen', via: [[2114, 380], [2070, 530], [2088, 680]], limit: 90 }], ['L3', 'L7', 'land', { name: 'Riksvägen', limit: 90 }],
      ['L3', 'R3', 'land', { name: 'Sjövägen', via: [[2010, 764], [1830, 800], [1620, 742], [1450, 640], [1260, 600], [1060, 566], [925, 560]], limits: [[0, 80], [890, 70], [1110, 50]] }],
      ['R3', 'M0', 'land', { name: 'Ringvägen', limits: [[0, 50], [70, 70]] }], ['M0', 'M1', 'ramp', { start: [878.25, 770], via: [[875, 850], [842, 940], [772, 1008], [690, 1036]] }], ['M1', 'M2', 'mw', {}],
      ['M2', 'M3', 'ramp', { via: [[-2240, 1036], [-2350, 1010], [-2425, 950], [-2430, 915]], limit: 50 }], ['M3', 'M4', 'gata', {}], ['M3', 'M5', 'gata', {}],
      ['T0', 'T1', 'land', { name: 'Övningsplatsen', limit: 50, wood: 1, via: [[140, -900], [262, -900], [306, -915], [326, -952], [332, -996], [362, -1040], [425, -1060], [505, -1060], [700, -1060], [860, -1060]] }]
    ],
    /* The only hill: a ridge that the practice road goes over. It rises h metres between x0 and x0 + up and ends at x1 + down. flat and side: half the width of the top, and of each slope to the side. */
    hill: { x0: 510, up: 62, x1: 616, down: 76, z: -1060, flat: 15, side: 46, h: 4.4 },
    /* The middle of the motorway in the driving direction. accel and decel: where the extra lane on the right starts and ends */
    motorway: { mid: [[1700, 1066], [880, 1051], [600, 1055], [-100, 1052], [-900, 1078], [-1700, 1046], [-2150, 1053], [-3300, 1070]], median: 2.4, accel: 330, decel: 300 }
  };

  /* From 0 to 1: an even slope with rounded ends. The shader in gl.js does the same sum. */
  const ramp = t => t <= 0 ? 0 : t >= 1 ? 1 : t < .22 ? t * t / .3432 : t > .78 ? 1 - (1 - t) * (1 - t) / .3432 : (t - .11) / .78;
  /* Height of the ground at x, z, and how steep it is in the direction h (.08 is 8 %) */
  const H = MAP.hill, high = (x, z) => { const q = 1 - ramp((abs(z - H.z) - H.flat) / H.side); return q > 0 && x > H.x0 && x < H.x1 + H.down ? H.h * q * (ramp((x - H.x0) / H.up) - ramp((x - H.x1) / H.down)) : 0; };
  const slope = (x, z, h) => (high(x + cos(h), z + sin(h)) - high(x - cos(h), z - sin(h))) / 2;

  /* Turns the map into something to drive on. */
  function build(map) {
    const N = {}, E = [], zebras = [], signs = [];
    for (const [id, [x, z, o = {}]] of Object.entries(map.nodes)) N[id] = { id, x, z, o, legs: [], conn: new Map() };

    /* The motorway comes first, because its slip roads have to end exactly beside it */
    const M = map.motorway, mid = new Path(spline(M.mid)), W3 = KIND.mw.w;
    const lane = i => M.median + W3 * (2.5 - i); // 1: right lane, 2: left lane, 0: the extra lane on the right
    const mw = { mid, median: M.median, lane, off: lane(0), accel: M.accel, decel: M.decel, s0: mid.near(...map.nodes.M1.slice(0, 2)).s, s1: mid.near(...map.nodes.M2.slice(0, 2)).s };
    const along = (a, b, off, step = 6) => { const n = ceil((b - a) / step); return Array.from({ length: n + 1 }, (_, i) => { const p = mid.at(lerp(a, b, i / n), off); return [p.x, p.z]; }); };
    for (const [id, s] of [['M1', mw.s0], ['M2', mw.s1]]) { const p = mid.at(s, mw.off); N[id].x = p.x; N[id].z = p.z; N[id].h = p.h; }

    for (const [a, b, kind, o = {}] of map.edges) {
      const k = KIND[kind], A = N[a], B = N[b];
      let pts = [o.start || [A.x, A.z], ...(o.via || []), [B.x, B.z]], path;
      if (kind === 'mw') path = new Path(along(mw.s0, mw.s1, mw.off));
      else {
        if (kind === 'ramp') { // meet the motorway at exactly its angle
          const out = b === 'M1', n = out ? B : A, h = n.h, v = [n.x - cos(h) * (out ? 45 : -45), n.z - sin(h) * (out ? 45 : -45)];
          pts = out ? [...pts.slice(0, -1), v, pts.at(-1)] : [pts[0], v, ...pts.slice(1)];
        }
        path = new Path(spline(pts));
      }
      const e = { id: E.length, a, b, kind, k, o, name: o.name || '', path, len: path.len, w: k.w, hw: k.one ? k.w / 2 + k.sh : k.w + k.sh, one: !!k.one, limits: o.limits || [[0, o.limit || k.limit]], feats: [] };
      E.push(e);
      for (const [n, dir] of [[A, 1], [B, -1]]) {
        const p = path.at(dir > 0 ? 0 : path.len), q = path.at(dir > 0 ? min(12, path.len) : max(path.len - 12, 0)), ang = atan2(q.z - p.z, q.x - p.x);
        n.legs.push({ e, dir, to: dir > 0 ? b : a, ang, ux: cos(ang), uz: sin(ang), hw: e.hw, w: k.w, one: e.one, cut: 0, line: 0, y: 0, ctrl: 'none', zebra: 0, cyc: 0 });
      }
    }

    const legAt = (l, t, off = 0) => { const p = l.e.path.at(l.dir > 0 ? t : l.e.len - t, l.dir > 0 ? off : -off); if (l.dir < 0) p.h = norm(p.h + PI); return p; }; // t metres out from the junction, off to the right seen outwards
    const addZebra = z => { z.id = zebras.length; zebras.push(z); return z; };

    for (const n of Object.values(N)) {
      const L = n.legs.sort((a, b) => norm(a.ang) - norm(b.ang)), o = n.o, m = L.length;
      n.kind = m === 1 ? 'end' : o.plain ? 'plain' : o.round ? 'round' : m === 2 ? 'bend' : 'cross';
      n.corners = [];
      const has = (key, l) => o[key] === '*' || Array.isArray(o[key]) && o[key].includes(l.to);
      if (n.kind === 'cross' || n.kind === 'bend') {
        L.forEach((l, i) => {
          const q = L[(i + 1) % m], f = ((q.ang - l.ang) % TAU + TAU) % TAU, c = { i, k: (i + 1) % m, f, flat: abs(f - PI) < .35 };
          if (!c.flat) {
            c.a = (q.hw + l.hw * cos(f)) / sin(f); c.b = (l.hw + q.hw * cos(f)) / sin(f); c.out = f > PI;
            const r = o.r || max(l.e.k.r, q.e.k.r), t = c.out ? 0 : r / tan(f / 2);
            if (!c.out) { l.cut = max(l.cut, c.a + t); q.cut = max(q.cut, c.b + t); l.y = max(l.y, c.a); q.y = max(q.y, c.b); }
            c.r = r; c.ta = c.a + t; c.tb = c.b + t;
          }
          n.corners.push(c);
        });
      }
      if (n.kind === 'round') Object.assign(n, { ri: 9.5, ro: 16, R: 12.75 });
      n.main = !!o.main;
      for (const l of L) {
        if (n.kind === 'round') { l.cut = 32; l.ctrl = 'round'; continue; }
        if (n.kind !== 'cross') { if (n.kind === 'bend') l.cut += .5; continue; }
        l.ctrl = has('main', l) ? 'main' : has('yield', l) ? 'yield' : has('stop', l) ? 'stop' : 'none';
        l.line = l.y + .7;
      }
      /* Crossings: zebra (övergångsställe) and cyc (cykelpassage), as a distance out from the middle of the junction */
      if (n.kind === 'cross') L.forEach((l, i) => {
        const side = [L[(i + 1) % m], L[(i + m - 1) % m]].find(q => q.e.k.cyc && q !== l && !l.e.k.cyc);
        if (side) { const k = side.e.k; l.cyc = k.w + k.verge + k.cyc / 2; l.zebra = k.w + k.verge + k.cyc + k.walk / 2; l.zw = 2.6; }
        else if (has('zebra', l)) { l.zebra = l.cut + 2; l.zw = 3.4; }
        if (o.signal) l.line = (l.zebra ? l.zebra + l.zw / 2 : l.cut) + 1;
      });
      if (n.kind === 'round') for (const l of L) if (has('zebra', l)) { l.zebra = 26; l.zw = 3; if (l.e.k.cyc) l.cyc = 23.3; }
      for (const l of L) for (const kind of ['zebra', 'cyc']) if (l[kind]) {
        const p = legAt(l, l[kind]);
        l[kind + 'X'] = addZebra({ kind, x: p.x, z: p.z, h: p.h, half: l.hw, w: kind === 'zebra' ? l.zw : 2, node: n, leg: l, t: l[kind], signal: !!o.signal });
      }
      n.sig = o.signal ? { t: 0, plan: null } : null;
    }

    /* The way through a junction from leg i to leg j: { pts, dir: 'L' 'S' 'R', line: metres from its start to the line where you give way }. lap: whole laps before the way out of a roundabout. */
    function conn(n, i, j, lap = 0) {
      const key = lap * 64 + i * 8 + j; if (n.conn.has(key)) return n.conn.get(key);
      const a = n.legs[i], b = n.legs[j], p = legAt(a, a.cut, a.one ? 0 : -a.w / 2), q = legAt(b, b.cut, b.one ? 0 : b.w / 2), h0 = p.h + PI, d = norm(q.h - h0);
      const c = { n, i, j, a, b, dir: abs(d) < .6 ? 'S' : d > 0 ? 'R' : 'L' };
      if (n.kind === 'round') {
        const gap = (x, y) => ((x.ang - y.ang) % TAU + TAU) % TAU || TAU, order = [...n.legs].sort((x, y) => gap(a, x) - gap(a, y)); // legs in the order you reach them
        const first = order[0], before = [...n.legs].sort((x, y) => gap(x, b) - gap(y, b))[0];
        const a0 = a.ang - min(.7, gap(a, first) / 2 - .05), a1 = b.ang + min(.7, gap(before, b) / 2 - .05), sweep = ((a0 - a1) % TAU + TAU) % TAU + lap * TAU, R = n.R;
        const on = t => [n.x + R * cos(t), n.z + R * sin(t)], J0 = on(a0), J1 = on(a0 - sweep);
        const into = bezier(p.x, p.z, h0, 11, ...J0, a0 - PI / 2, 6), arc = Array.from({ length: max(2, ceil(sweep * R / .6)) + 1 }, (_, k, m = max(2, ceil(sweep * R / .6))) => on(a0 - sweep * k / m)), out = bezier(...J1, a0 - sweep - PI / 2, 6, q.x, q.z, q.h, 11);
        c.pts = [...into, ...arc.slice(1), ...out.slice(1)]; c.exit = order.indexOf(b) + 1;
        const path = new Path(c.pts), rad = s => { const e = path.at(s); return hypot(e.x - n.x, e.z - n.z); }; let s = 0;
        while (rad(s) > n.ro + .8) s += .1; c.line = s;
        s = path.S[into.length - 1]; c.in = s; c.arc = path.S[into.length + arc.length - 2];
        /* When to blink right: as soon as the exit before yours is behind you, or on the way in if you take the first one */
        if (c.exit === 1 && !lap) c.blink = -40; else { const from = gap(a, before) % TAU - (a.ang - a0) + .1 + lap * TAU; c.blink = c.in + from * R; }
        c.outline = (() => { let e = path.len; while (rad(e) > n.ro + .8) e -= .1; return e; })();
      } else { c.pts = turn(p.x, p.z, h0, q.x, q.z, q.h, c.dir === 'L' ? n.o.signal ? .8 : .66 : 0); c.line = a.cut - a.line; }
      n.conn.set(key, c); return c;
    }

    const edgeOf = (a, b) => { const l = N[a] && N[a].legs.find(l => l.to === b); if (!l) throw Error(`no road ${a}-${b}`); return l; };

    /* The ways out of junction n for someone who came in on leg i. Turning back is only possible in a roundabout. */
    const outs = (n, i) => n.legs.map((_, j) => j).filter(j => !(n.legs[j].one && n.legs[j].dir < 0) && (j !== i || n.kind === 'round'));
    /* The same way as conn, with the first metres of the road that it leads to. out: where the junction ends. */
    function way(n, i, j, lap = 0) {
      const c = conn(n, i, j, lap); if (c.way) return c.way; const b = c.b, pts = [...c.pts]; c.way = {}; const out = new Path(c.pts).len;
      for (let t = 2; t <= 20; t += 2) { const p = legAt(b, b.cut + t, b.one ? 0 : b.w / 2 - bulge(b.e, b.dir, b.dir > 0 ? b.cut + t : b.e.len - b.cut - t)); pts.push([p.x, p.z]); } c.way = new Path(pts); c.way.out = out; return c.way;
    }
    /* You left junction number k of the route on the road to node b instead. The shortest way back to the rest of the route: { ids, src }, or null if the road leads nowhere.
       src tells which place in the old list each node comes from, null on the detour. */
    function detour(ids, k, b, longest = 1500) {
      const leg = [0]; for (let i = k; i < ids.length - 1; i++) leg.push(leg.at(-1) + edgeOf(ids[i], ids[i + 1]).e.len); // metres from junction k along the old route
      const open = [{ a: ids[k], b, list: [b], d: edgeOf(ids[k], b).e.len }], seen = new Set(); let best = null;
      while (open.length) {
        open.sort((p, q) => q.d - p.d); const q = open.pop(), key = q.a + '>' + q.b; if (best && q.d >= best.sum || q.d > longest) break; if (seen.has(key)) continue; seen.add(key);
        for (let i = k; i < ids.length - 1; i++) if (ids[i] === q.b && (ids[i + 1] !== q.a || N[q.b].kind === 'round')) { const sum = q.d + leg[i - k] * .5; if (!best || sum < best.sum) best = { sum, i, list: q.list }; }
        for (const l of N[q.b].legs) if (l.to !== q.a && !(l.one && l.dir < 0) && l.e.kind !== 'mw' && l.e.kind !== 'ramp') open.push({ a: q.b, b: l.to, list: [...q.list, l.to], d: q.d + l.e.len + 12 });
      }
      return best && { ids: [...ids.slice(0, k + 1), ...best.list, ...ids.slice(best.i + 1)], src: [...ids.slice(0, k + 1).map((_, i) => i), ...best.list.map(() => null), ...ids.slice(best.i + 1).map((_, i) => best.i + 1 + i)] };
    }

    /* Everything a driver meets when following a list of nodes. Lane 0 is the path itself. laps: { place in the list: whole laps in that roundabout } */
    class Route extends Path {
      constructor(ids, o = {}) {
        const P = [], push = q => { const l = P.at(-1); if (!l || hypot(q[0] - l[0], q[1] - l[1]) > .02) P.push(q); return P.length - 1; }, marks = [];
        for (let i = 0; i < ids.length - 1; i++) {
          const l = edgeOf(ids[i], ids[i + 1]), e = l.e, back = N[ids[i + 1]].legs.find(q => q.e === e);
          const t0 = i ? l.cut : o.from || 0, t1 = e.len - (i < ids.length - 2 ? back.cut : o.to || 0), n = max(1, ceil((t1 - t0) / (e.o.via || kindOf(e, 'mw') || kindOf(e, 'ramp') || e.feats.length ? 2 : 6)));
          const m = { e, dir: l.dir, es0: t0, es1: t1 };
          for (let k = 0; k <= n; k++) { const t = lerp(t0, t1, k / n), p = legAt(l, t, e.one ? 0 : e.w / 2 - bulge(e, l.dir, l.dir > 0 ? t : e.len - t)), x = push([p.x, p.z]); if (!k) m.i0 = x; m.i1 = x; }
          marks.push(m);
          if (i < ids.length - 2) { const J = N[ids[i + 1]], lap = (o.laps || {})[i + 1] || 0, c = conn(J, J.legs.indexOf(back), J.legs.indexOf(edgeOf(ids[i + 1], ids[i + 2])), lap), x = { c, ni: i + 1, lap }; c.pts.forEach((p, k) => { const y = push(p); if (!k) x.i0 = y; x.i1 = y; }); marks.push(x); }
        }
        super(P); this.ids = ids; this.laps = o.laps || {}; this.src = o.src || null; this.segs = []; this.moves = []; this.items = []; this.limits = [];
        for (const m of marks) {
          const s0 = this.S[m.i0], s1 = this.S[m.i1];
          if (m.c) { const c = m.c; if (c.n.kind === 'cross' || c.n.kind === 'round') this.moves.push({ c, n: c.n, ni: m.ni, lap: m.lap, i: c.i, j: c.j, dir: c.dir, s0, s1, line: s0 + c.line, ctrl: c.a.ctrl, round: c.n.kind === 'round', signal: !!c.n.sig, k: this.moves.length }); }
          else this.segs.push({ e: m.e, dir: m.dir, es0: m.es0, es1: m.es1, s0, s1 });
        }
        this.collect();
      }
      /* Route position of a point on edge e (metres from the edge's first node), or null. dir: only in that direction. after: only further on than that. */
      from(e, es, dir = 0, after = -1) { for (const g of this.segs) if (g.e === e && (!dir || g.dir === dir) && g.s1 > after) { const t = g.dir > 0 ? es : e.len - es; if (t >= g.es0 - 1 && t <= g.es1 + 1) return g.s0 + (t - g.es0) / (g.es1 - g.es0) * (g.s1 - g.s0); } return null; }
      segAt(s) { let r = this.segs[0]; for (const g of this.segs) { if (g.s0 > s) break; r = g; } return r; }
      limitAt(s) { let v = this.limits[0].v; for (const l of this.limits) { if (l.s > s) break; v = l.v; } return v; }
      moveAt(s) { return this.moves.find(m => s < m.s1) || null; }
      collect() {
        for (const g of this.segs) {
          const L = g.e.limits, ord = g.dir > 0 ? L : L.map((l, i) => [i + 1 < L.length ? L[i + 1][0] : g.e.len, l[1]]).reverse();
          ord.forEach(([es, v]) => { const t = g.dir > 0 ? es : g.e.len - es, s = g.s0 + clamp((t - g.es0) / (g.es1 - g.es0), 0, 1) * (g.s1 - g.s0); const last = this.limits.at(-1); if (last && s <= last.s + .5) last.v = v; else if (!last || last.v !== v) this.limits.push({ s: last ? s : 0, v }); });
          for (const f of g.e.feats) { const s = this.from(g.e, f.s); if (s != null && s > g.s0 - 2 && s < g.s1 + 2) this.items.push({ t: f.t, s, f, dir: g.dir }); }
        }
        for (const m of this.moves) for (const [leg, way] of [[m.c.a, 'in'], [m.c.b, 'out']]) for (const kind of ['zebraX', 'cycX']) if (leg[kind]) {
          const z = leg[kind], p = legAt(leg, z.t, way === 'in' ? -leg.w / 2 : leg.w / 2); this.items.push({ t: z.kind, s: this.near(p.x, p.z, m.s0 - 20, m.s1 + 20).s, z, m, way });
        }
        this.items.sort((a, b) => a.s - b.s);
      }
      /* Highest speed for the bends, with a comfortable sideways force and gentle braking before them */
      profile(lat = 2.4, brake = 1.7) {
        const n = ceil(this.len) + 1, v = new Float64Array(n);
        for (let i = 0; i < n; i++) { const a = this.at(max(i - 1.5, 0)).h, b = this.at(min(i + 1.5, this.len)).h, k = abs(norm(b - a)) / 3; v[i] = min(40, sqrt(lat / max(k, 1e-4))); }
        for (let i = n - 2; i >= 0; i--) v[i] = min(v[i], sqrt(v[i + 1] ** 2 + 2 * brake));
        return v;
      }
    }
    const kindOf = (e, k) => e.kind === k;

    /* How far a lane has to move left to get past cars parked at the kerb. block: they stand in the lane. room: they stand half on the pavement, but you still want a metre to an opening door. */
    function bulge(e, dir, es) { let b = 0; for (const f of e.feats) if (f.t === 'parked' && (f.block || f.room) && f.side === dir) { const a = f.s - f.len / 2, c = f.s + f.len / 2; b = max(b, (f.block || f.room) * min(smooth((es - a + 20) / 17), smooth((c + 20 - es) / 17))); } return b; }

    /* Where two paths touch: { a0, a1 } on path A and { b0, b1 } on path B, or null. D is how close is too close. */
    function zone(A, a0, a1, B, b0, b1, D = 2.25, step = .5) {
      const pb = [], r = { a0: Infinity, a1: -Infinity, b0: Infinity, b1: -Infinity }, o = {};
      for (let s = b0; s <= b1; s += step) { B.at(s, 0, o); pb.push(o.x, o.z, s); }
      for (let s = a0; s <= a1; s += step) { A.at(s, 0, o); for (let i = 0; i < pb.length; i += 3) if (abs(pb[i] - o.x) < D && hypot(pb[i] - o.x, pb[i + 1] - o.z) < D) { r.a0 = min(r.a0, s); r.a1 = max(r.a1, s); r.b0 = min(r.b0, pb[i + 2]); r.b1 = max(r.b1, pb[i + 2]); } }
      return r.a1 > -Infinity ? r : null;
    }

    /* Which rule makes a driver going i → j give way to one going k → l at junction n? null: none. */
    function yields(n, i, j, k, l, lit = true) {
      if (i === k) return null;
      const L = n.legs, rel = norm(L[k].ang - L[i].ang), facing = abs(rel) > 2.5, me = conn(n, i, j), you = conn(n, k, l);
      if (!(n.sig && lit)) {
        const rank = c => c === 'main' || c === 'none' ? 1 : 0, a = rank(L[i].ctrl), b = rank(L[k].ctrl);
        if (a < b) return L[i].ctrl === 'stop' ? 'stopplikt' : 'vajningsplikt';
        if (a > b) return null;
        if (!facing) return rel < 0 ? 'hogerregeln' : null;
      } else if (!facing) return null;
      return me.dir === 'L' && you.dir !== 'L' ? 'vanstersvang' : null;
    }

    const W = { N, E, KIND, zebras, signs, mw, conn, outs, way, detour, zone, yields, legAt, edgeOf, bulge, route: (ids, o) => new Route(ids, o) };
    W.edge = (a, b) => edgeOf(a, b).e;
    /* A crossing in the middle of a street, a bus stop, a railway… s counts from the edge's first node */
    W.feature = (a, b, f) => { const l = edgeOf(a, b), e = l.e; if (l.dir < 0) { f.s = e.len - f.s; if (f.side) f.side = -f.side; } if (f.t === 'zebra') { const p = e.path.at(f.s); f.z = addZebra({ kind: 'zebra', over: !!f.bike, x: p.x, z: p.z, h: p.h, half: e.hw, w: f.w || 3.4, edge: e, es: f.s }); } e.feats.push(f); return f; };
    return W;
  }

  Object.assign(KS, { Path, KIND, MAP, build, high, slope, spline, bezier, norm, clamp, lerp, smooth, rng });
})();

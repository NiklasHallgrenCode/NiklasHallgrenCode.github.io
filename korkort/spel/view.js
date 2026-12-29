/* Draws a drive: the world, everyone in it, the inside of your car and the mirrors. Knows nothing about the rules. */
(() => {
  const KS = window.KS, { M, Geo, Stage, camera, place, clamp, lerp, norm, smooth } = KS;
  const { PI, sin, cos, tan, atan, hypot, max, min, abs, floor, ceil, exp } = Math, TAU = 2 * PI;
  const lin = c => [1, 3, 5].map(i => (parseInt(c.substr(i, 2), 16) / 255) ** 2.2), dir = v => { const L = hypot(...v); return v.map(q => q / L); }, F = n => new Float32Array(n), ONE = [1, 1, 1], NONE = [0, 0, 0, 0], MINE = '#1f6fb8';

  const HILL = KS.MAP.hill, HX = (HILL.x0 + HILL.x1 + HILL.down) / 2, HL = (HILL.x1 + HILL.down - HILL.x0) / 2, HW = HILL.flat + HILL.side;

  /* Weather and time of day. sun: towards the sun. top and low: light from the sky and from the ground. */
  const SKY = {
    klart: { uSun: dir([.42, .76, .72]), uSunC: [2.15, 1.98, 1.7], uAmbT: [.5, .62, .82], uAmbB: [.3, .29, .25], uFog: [.6, .72, .82], uTop: [.13, .31, .66], uCloud: .42, uFogK: .00145, shade: .46 },
    mulet: { uSun: dir([-.3, .9, .3]), uSunC: [.42, .42, .42], uAmbT: [.92, .97, 1.02], uAmbB: [.45, .45, .43], uFog: [.62, .67, .7], uTop: [.42, .48, .54], uCloud: .96, uFogK: .0021, shade: 0 },
    kvall: { uSun: dir([-.72, .4, .5]), uSunC: [2.5, 1.62, .92], uAmbT: [.42, .46, .62], uAmbB: [.25, .22, .2], uFog: [.8, .66, .54], uTop: [.19, .3, .55], uCloud: .5, uFogK: .0016, shade: .42 },
    natt: { uSun: dir([.3, .8, -.5]), uSunC: [.012, .018, .03], uAmbT: [.011, .015, .026], uAmbB: [.006, .007, .01], uFog: [.0085, .012, .02], uTop: [.002, .0035, .009], uCloud: .35, uFogK: .0019, shade: 0 }
  };

  /* ---- The texture with all signs ---- */
  async function paint(A) {
    const c = document.createElement('canvas'); c.width = A.w; c.height = A.h; const x = c.getContext('2d'), SVG = Object.fromEntries((window.KK ? KK.SIGNS : []).map(s => [s.id, s.svg])), BLUE = '#0063a6', GREEN = '#00794d'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const text = (t, X, Y, px, wide, al = 'center', col = '#fff') => { x.font = `800 ${px}px Overpass, "Arial Narrow", Arial, sans-serif`; x.textAlign = al; x.fillStyle = col; x.fillText(t, X, Y + px * .07, wide); return min(wide, x.measureText(t).width); }, box = (X, Y, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill(); }, board = (i, col) => { box(i.x, i.y, i.w, i.h, 10, '#fff'); box(i.x + 4, i.y + 4, i.w - 8, i.h - 8, 7, col); };
    const image = svg => new Promise(ok => { const i = new Image(), [, w, h] = /viewBox="0 0 (\S+) (\S+)"/.exec(svg); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 3}" height="${h * 3}" `)); });
    const arrow = (X, Y, a, L, w) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = '#fff'; x.fillRect(-w / 2, -L, w, L); x.beginPath(); x.moveTo(0, -L - w * 1.5); x.lineTo(w * 1.35, -L + 1); x.lineTo(-w * 1.35, -L + 1); x.fill(); x.restore(); };
    await Promise.all(A.items.map(async i => {
      const cx = i.x + i.w / 2, cy = i.y + i.h / 2;
      if (i.svg) { const m = SVG[i.svg] && await image(SVG[i.svg]); if (m) x.drawImage(m, i.x, i.y, i.w, i.h); else box(i.x, i.y, i.w, i.h, 6, '#888888'); }
      else if (i.limit) { const R = i.w / 2; for (const [r, col] of [[R - .5, '#e12d39'], [R * .77, '#ffd500']]) { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); } text(i.limit, cx, cy, i.w * (i.limit.length > 2 ? .4 : .5), i.w * .68, 'center', '#101214'); }
      else if (i.fill) box(i.x, i.y, i.w, i.h, 0, i.fill);
      else if (i.name) { board(i, BLUE); text(i.name, cx, cy, 26, i.w - 22); }
      else if (i.shop) { box(i.x, i.y, i.w, i.h, 4, i.col); text(i.shop, cx, cy, 32, i.w - 20); }
      else if (i.bars) { box(i.x, i.y, i.w, i.h, 3, '#e12d39'); box(i.x + 3, i.y + 3, i.w - 6, i.h - 6, 2, '#ffd500'); x.save(); x.beginPath(); x.rect(i.x + 3, i.y + 3, i.w - 6, i.h - 6); x.clip(); x.fillStyle = '#e12d39'; for (let k = 0; k < i.bars; k++) { const y = cy + (k - (i.bars - 1) / 2) * 38; x.beginPath(); x.moveTo(i.x, y + 20); x.lineTo(i.x + i.w, y - 14); x.lineTo(i.x + i.w, y + 4); x.lineTo(i.x, y + 38); x.fill(); } x.restore(); }
      else if (i.arms) { // the board before a roundabout
        board(i, BLUE); const Y = i.y + i.h * .6, R = 30; x.strokeStyle = '#fff'; x.lineWidth = 13; x.beginPath(); x.arc(cx, Y, R, 0, TAU); x.stroke(); x.fillStyle = '#fff'; x.fillRect(cx - 6.5, Y + R, 13, i.h * .4 - R - 14);
        for (const a of i.arms) { const s = sin(a.a), k = -cos(a.a), L = 34; arrow(cx + s * R, Y + k * R, a.a, L, 13); const ex = cx + s * (R + L + 24), ey = Y + k * (R + L + 24), al = abs(s) < .5 ? 'center' : s > 0 ? 'left' : 'right', px = 30, X = al === 'center' ? cx : ex + (s > 0 ? 6 : -6), wide = al === 'center' ? i.w - 60 : s > 0 ? i.x + i.w - 14 - X : X - i.x - 14; x.font = `800 ${px}px Overpass, "Arial Narrow", Arial, sans-serif`; const tw = min(wide, x.measureText(a.t).width), TY = al === 'center' ? i.y + 36 : ey; if (a.green) box((al === 'center' ? X - tw / 2 : s > 0 ? X : X - tw) - 7, TY - 20, tw + 14, 40, 5, GREEN); text(a.t, X, TY, px, wide, al); }
      }
      else if (i.exit) { board(i, BLUE); i.exit.forEach((t, k) => text(t, i.x + 28, i.y + 52 + k * 46, 38, 230, 'left')); if (i.dist) text(i.dist, i.x + 28, i.y + i.h - 34, 34, 200, 'left'); arrow(i.x + i.w - 92, i.y + i.h - 52, .75, 60, 17); }
      else if (i.dial) { // speedometer to 200, or rev counter to 7 (thousand)
        const { top, step, every } = i.dial, spin = v => (v / top - .5) * 1.5 * PI; x.fillStyle = '#0e1113'; x.beginPath(); x.arc(cx, cy, i.w / 2, 0, TAU); x.fill(); if (i.dial.red) { x.strokeStyle = '#d8323c'; x.lineWidth = 9; x.beginPath(); x.arc(cx, cy, i.w / 2 - 10, spin(i.dial.red) - PI / 2, spin(top) - PI / 2); x.stroke(); }
        x.strokeStyle = '#7e8b94'; for (let n = 0; n * step <= top; n++) { const v = n * step, a = spin(v), s = sin(a), k = -cos(a), R = i.w / 2 - 6, big = n % every === 0; x.lineWidth = big ? 4 : 2; x.beginPath(); x.moveTo(cx + s * R, cy + k * R); x.lineTo(cx + s * (R - (big ? 16 : 9)), cy + k * (R - (big ? 16 : 9))); x.stroke(); if (big) text(String(v), cx + s * (R - 34), cy + k * (R - 34), top < 9 ? 28 : 26, 46, 'center', '#e8edf0'); } text(i.dial.unit, cx, cy + 29, 17, 76, 'center', '#9fb0ba');
      }
    })); return c;
  }

  class View {
    constructor(canvas) { this.canvas = canvas; this.st = new Stage(canvas); this.scale = 1; this.t = 0; this.n = 0; this.view = { nod: 0, roll: 0, fix: 0 }; this.dots = F(8 * 1400); }

    /* Builds everything. Takes a second or so, once. */
    async load(W) {
      const { st } = this, S = this.S = KS.scene(W), gl = st.gl, m = KS.models, up = g => st.mesh(g.data()); this.W = W; S.atlas.cell('speed', 200, 200, { dial: { top: 200, step: 10, every: 4, unit: 'km/h' } }); S.atlas.cell('revs', 200, 200, { dial: { top: 7, step: .5, every: 2, red: 6, unit: '× 1000' } });
      this.solid = st.mesh(S.data); S.data = null; const g = new Geo(6); g.col('#ffffff', M.grass).flat([-1600, -1600], [1600, -1600], [1600, 1600], [-1600, 1600]); this.ground = up(g);
      /* The hill needs its own ground, with small squares */
      { const q = new Geo(16000), z = [...Array.from({ length: 13 }, (_, i) => -HW + i * HILL.side / 12), 0]; z.push(...z.slice(0, 13).map(v => -v).reverse()); q.col('#ffffff', M.grass); for (let x = HX - HL; x < HX + HL; x += 2) for (let i = 0; i + 1 < z.length; i++) q.flat([x, HILL.z + z[i]], [x + 2, HILL.z + z[i]], [x + 2, HILL.z + z[i + 1]], [x, HILL.z + z[i + 1]]); this.hill = up(q); for (const t of S.list) t.hill = abs(t.x - HX) < HL + 48 && abs(t.z - HILL.z) < HW + 48; }
      /* Trees, sorted into squares of 64 m */
      this.trees = Object.entries(S.plants).map(([type, list]) => { const C = 64, key = q => floor(q[0] / C) * 4000 + floor(q[1] / C); list.sort((a, b) => key(a) - key(b)); const inst = F(list.length * 8), cells = []; let k = null; list.forEach((q, i) => { inst.set(q, i * 8); if (key(q) !== k) { k = key(q); cells.push({ x: (floor(q[0] / C) + .5) * C, z: (floor(q[1] / C) + .5) * C, first: i, n: 0 }); } cells.at(-1).n++; }); return { type, cells, near: st.mesh(m.tree(type).data(), inst), far: st.mesh(m.tree(type, true).data(), inst) }; }); S.plants = null;
      const [nose, coach] = m.train(); this.m = { car: [0, 1, 2].map(b => up(m.car(b))), van: up(m.van()), bus: up(m.bus()), truck: up(m.truck()), tractor: up(m.tractor()), bike: up(m.cyclist()), elk: up(m.elk()), nose: up(nose), coach: up(coach), ball: up(m.ball()), inside: up(m.cockpit()), bonnet: up(m.bonnet()), wheel: up(m.steering()), needle: up(m.needle()), people: Object.fromEntries(['man', 'woman', 'pram', 'old', 'child'].map(k => [k, up(m.person(k))])) };
      for (const r of S.rails) r.mesh = up(m.barrier(r.len)); const quad = (mat, a, b, w, col = '#ffffff', al = 255) => { const q = new Geo(6); q.col(col, mat, al).flat([a, -w], [b, -w], [b, w], [a, w], [[0, 0], [1, 0], [1, 1], [0, 1]]); return up(q); };
      this.m.pool = quad(M.pool, 2, 44, 11, '#fff0d2', 95); this.m.blob = quad(M.blob, -.5, .5, .5, '#000000', 150);
      /* A round-cornered plate, 1 high, for the mirrors */
      const plate = (asp, grow, mat, col) => { const q = new Geo(64), p = [], A = asp / 2 + grow, B = .5 + grow, r = .16 + grow; for (const [a, b, t] of [[A - r, B - r, 0], [r - A, B - r, 1], [r - A, r - B, 2], [A - r, r - B, 3]]) for (let i = 0; i <= 5; i++) { const e = (t + i / 5) * PI / 2; p.push([a + cos(e) * r, b + sin(e) * r]); } q.col(col, mat); const uv = v => [.5 - v[0] / asp, .5 + v[1]]; p.forEach((v, i) => { const w = p[(i + 1) % p.length]; q.tri([0, 0, 0], [0, v[1], v[0]], [0, w[1], w[0]], [[.5, .5], uv(v), uv(w)], [-1, 0, 0]); }); return up(q); };
      this.mirrors = [['mid', 512, 160], ['left', 256, 192], ['right', 256, 192]].map(([id, w, h]) => ({ id, w, h, asp: w / h, glass: plate(w / h, 0, M.mirror, '#ffffff'), rim: plate(w / h, .055, M.plain, '#15181a'), t: st.target(w, h) }));
      this.atlas = st.tex(8, 8, new Uint8Array(256).fill(200)); this.lampMap = this.lightMap(S.lamps); for (const k of ['speed', 'revs']) { const u = S.atlas.map.get(k).uv, d = new Geo(6); d.col('#ffffff', M.sign).quad([0, -.5, -.5], [0, -.5, .5], [0, .5, .5], [0, .5, -.5], [[u[0], u[3]], [u[2], u[3]], [u[2], u[1]], [u[0], u[1]]]); this.m[k] = up(d); }
      st.ready(); if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('800 40px Overpass'), new Promise(ok => setTimeout(ok, 2500))]).catch(() => {}); const pic = await paint(S.atlas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.atlas = st.tex(0, 0, pic, { mip: true }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); this.pic = pic;
      this.sky('klart');
    }
    /* How bright the street lamps make each place at night, two metres to a dot */
    lightMap(lamps) {
      const k = 2, x0 = min(...lamps.map(l => l[0])) - 40, z0 = min(...lamps.map(l => l[2])) - 40, w = ceil((max(...lamps.map(l => l[0])) + 40 - x0) / k), h = ceil((max(...lamps.map(l => l[2])) + 40 - z0) / k), v = F(w * h);
      for (const [X, , Z, R] of lamps) { const i = (X - x0) / k, j = (Z - z0) / k, r = R * 1.5 / k; for (let b = max(0, floor(j - r)); b <= min(h - 1, j + r); b++) for (let a = max(0, floor(i - r)); a <= min(w - 1, i + r); a++) { const d = hypot(a + .5 - i, b + .5 - j) / r; if (d < 1) v[b * w + a] += (1 - d * d) ** 2.4; } }
      this.lm = [x0, z0, 1 / (w * k), 1 / (h * k)]; return this.st.tex(w, h, Uint8Array.from(v, q => min(1, q * .85) * 255), { r8: true });
    }
    sky(name, snow = 0) { const s = this.look = SKY[name] || SKY.klart; Object.assign(this.st.env, { ...s, uNight: name === 'natt' ? 1 : 0, uSnow: snow, uLM: this.lm, uTime: 0, uBeam: 0, uHill: 0, uHP: [0, 0, 0], uHD: [1, 0, 0], uFlat: 0, uDim: 1, uTint: ONE, uAnim: NONE, uLamps: NONE }); this.snow = snow; this.night = name === 'natt'; }
    resize(w, h) { const { canvas: c } = this, W = max(2, Math.round(w * this.scale)), H = max(2, Math.round(h * this.scale)); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } }

    /* ---- One view of the world from camera c ---- */
    world(c, o) {
      const { st, S, m, look } = this, gl = st.gl, E = c.eye, far = o.far || 520, seen = (x, z, R, lim = far) => { const dx = x - E[0], dz = z - E[2], d2 = dx * dx + dz * dz; if (d2 > (lim + R) ** 2) return false; if (o.top || d2 < R * R) return true; const a = dx * c.f2[0] + dz * c.f2[1], b = abs(dz * c.f2[0] - dx * c.f2[1]); return a > -R && b < a * c.wide + R * c.slack; };
      const hilly = st.env.uHill = E[2] < -500 ? 1 : 0; // out on the practice road
      const base = this.base || (this.base = F(16)); place(-E[0], -E[1], -E[2], 0, 0, 0, 1, base); st.bind(0, this.atlas); st.bind(1, st.noise); st.bind(2, this.lampMap); gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); st.sky(c, { uTop: look.uTop, uCloud: look.uCloud });
      const tiles = S.list.filter(t => seen(t.x, t.z, 74)), things = o.things.filter(q => seen(q.x, q.z, q.big || 8, q.lim || 260)), still = { uM: base, uTint: ONE, uLamps: NONE, uAnim: NONE };
      /* The ground, from the bottom up. Flat ground needs no depth test. A hill does, so it comes last and with each layer a little above the one below. */
      const layers = list => { gl.bindVertexArray(this.solid.vao); for (let l = 0; l < 5; l++) { if (hilly) st.set({ uLift: (l + 1) * .008 }); for (const t of list) if (t.n[l]) gl.drawArrays(gl.TRIANGLES, t.at[l], t.n[l]); } st.set({ uLift: 0 }); };
      gl.disable(gl.DEPTH_TEST); st.begin('main', c, { ...still, uHill: 0, uM: place(0, -E[1], 0, 0, 0, 0, 1, this.under || (this.under = F(16))) }); gl.bindVertexArray(this.ground.vao); gl.drawArrays(gl.TRIANGLES, 0, 6); st.set({ ...still, uHill: hilly }); layers(hilly ? tiles.filter(t => !t.hill) : tiles); if (hilly) { gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(this.hill.vao); gl.drawArrays(gl.TRIANGLES, 0, this.hill.n); layers(tiles.filter(t => t.hill)); gl.depthMask(false); }
      const trees = (lim, near, shade) => { st.begin('inst', c, { uTint: ONE, uLamps: NONE, uAnim: NONE, ...(shade ? { uFlat: look.shade, uLift: .05 } : {}) }); for (const T of this.trees) for (const f of [0, 1]) { const mesh = f ? T.far : T.near; let bound = false; for (const q of T.cells) { const d = hypot(q.x - E[0], q.z - E[2]); if ((d > near ? 1 : 0) !== f || d > lim || !seen(q.x, q.z, 54, lim)) continue; if (!bound) { gl.bindVertexArray(mesh.vao); bound = true; } st.copies(mesh, q.first, q.n); } } };
      const pass = () => { for (const q of things) q.draw(this, E, q); };
      if (look.shade) { // shadows: everything pressed flat along the light, each spot darkened once
        gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (!o.lite) trees(170, 110, true); st.begin('main', c, { ...still, uFlat: look.shade, uLift: .05 }); gl.bindVertexArray(this.solid.vao); for (const t of tiles) if (t.n[5] && hypot(t.x - E[0], t.z - E[2]) < (o.lite ? 130 : 300)) gl.drawArrays(gl.TRIANGLES, t.at[5], t.n[5]); this.shading = true; pass(); this.shading = false; gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND);
      }
      st.begin('main', c, { ...still, uLift: .06 }); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); const mat = this.tmp || (this.tmp = F(16)), flat = (q, mesh, k, x = q.x, z = q.z) => { place(x - E[0], -E[1], z - E[2], q.h || 0, 0, 0, 1, mat); if (k) for (let i = 0; i < 3; i++) { mat[i] *= k[0]; mat[8 + i] *= k[1]; } st.set({ uM: mat }); gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.n); };
      for (const q of things) if (q.len) flat(q, m.blob, [q.len * 1.22, q.wid * 1.45]); if (this.night) { gl.blendFunc(gl.ONE, gl.ONE); for (const q of things) if (q.beam) flat(q, m.pool, null, q.x + cos(q.h) * q.len * .4, q.z + sin(q.h) * q.len * .4); } gl.disable(gl.BLEND);
      if (o.marks) for (const q of o.marks) { st.set({ ...still, uDim: 1 }); gl.bindVertexArray(q.vao); gl.drawArrays(gl.TRIANGLES, 0, q.n); }
      /* Everything that stands up */
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); st.set({ ...still, uLift: 0 }); gl.bindVertexArray(this.solid.vao); for (const t of tiles) if (t.n[5]) gl.drawArrays(gl.TRIANGLES, t.at[5], t.n[5]); pass(); trees(o.lite ? 230 : 430, o.lite ? 40 : 120, false);
      this.lights(c, o, things, seen); if (this.snow && this.night && !o.top) st.flakes(c, o.lite ? 300 : 2600, c.px);
    }

    /* Lamps that shine: signals, cars, street lamps, the railway */
    lights(c, o, things, seen) {
      const d = this.dots, E = c.eye, { sim } = o, t = this.t; let n = 0; const put = (x, y, z, size, r, g, b, a) => { if (n < 1390 && a > .01) { d.set([x, y, z, size, r, g, b, a], n * 8); n++; } }, N = this.night;
      if (sim) for (const h of this.S.heads) { const dx = E[0] - h.x, dz = E[2] - h.z, L = hypot(dx, dz), f = -(dx * cos(h.h) + dz * sin(h.h)) / L; if (L > 260 || f < .12) continue; const s = sim.light(h.n, h.i), on = s === 'G' ? [0] : s === 'Y' ? [1] : s === 'R' ? [2] : s === 'RY' ? [1, 2] : t * 1.1 % 1 < .5 ? [1] : []; for (const k of on) { const col = [[.1, 1, .52], [1, .7, .08], [1, .12, .08]][k]; put(h.x - cos(h.h) * .06, h.y + .0 + k * .32, h.z - sin(h.h) * .06, .3 + L * .0042, ...col, min(1, f * 2.5)); if (N) put(h.x - cos(h.h) * .08, h.y + k * .32, h.z - sin(h.h) * .08, 1.5, ...col, .22); } }
      if (sim) for (const r of this.S.rails) { const q = sim.rails.find(x => x.f === r.f); if (!q || !q.flash) continue; const dx = E[0] - r.x, dz = E[2] - r.z, L = hypot(dx, dz), f = -(dx * cos(r.h) + dz * sin(r.h)) / L, sd = t * 1.5 % 1 < .5 ? -1 : 1; if (f > .1 && L < 400) for (const [s, a] of [[.36 + L * .005, 1], [1.4, .25]]) put(r.x - cos(r.h) * .17 - sin(r.h) * .2 * sd, 2.3, r.z - sin(r.h) * .17 + cos(r.h) * .2 * sd, s, 1, .08, .06, a); }
      for (const q of things) if (q.lamps) { // cars
        const s = q.src, C = cos(q.h), Z = sin(q.h), dx = E[0] - q.x, dz = E[2] - q.z, L = hypot(dx, dz) || 1, f = (dx * C + dz * Z) / L, at = (u, v, y, size, col, a) => put(q.x + C * u - Z * v, y, q.z + Z * u + C * v, size, ...col, a), hx = q.len / 2, w = q.wid / 2 * .72, hi = q.lampY || .68, y2 = q.len > 9 ? .95 : .8;
        if (s.type === 'bike') { if (N) { at(.5, 0, .9, .5, [1, .95, .8], max(0, f)); at(-.4, 0, .85, .4, [1, .1, .05], max(0, -f)); } continue; }
        if (q.beam) for (const v of [-w, w]) { if (f > .1) { at(hx + .03, v, hi, N ? .5 : .3, [1, .95, .85], f * (N ? 1 : .55)); if (N) at(hx + .05, v, hi, 2.6 + L * .012, [1, .9, .7], f * f * .4); } if (f < -.1 && (s.brake || N)) { at(-hx - .03, v, y2, .34, [1, .1, .06], -f * (s.brake ? 1 : .45)); if (N || s.brake) at(-hx - .05, v, y2, N ? 1.3 : .8, [1, .08, .04], -f * (s.brake ? .45 : .14)); } }
        if (s.blink && (t * 1.5 + (s.born || 0)) % 1 < .52) { const v = s.blink * q.wid / 2 * .9; for (const [u, k] of [[hx - .06, f], [-hx + .02, -f]]) if (k > -.35) { at(u, v, q.len > 9 ? 1.1 : .74, .34, [1, .62, .06], 1); at(u, v, q.len > 9 ? 1.1 : .74, N ? 1.5 : .95, [1, .55, .05], .4); } }
      }
      if (N) for (const l of this.S.lamps) if (seen(l[0], l[2], 6, 420)) { put(l[0], l[1], l[2], .55, 1, .8, .5, .95); put(l[0], l[1], l[2], 3.4, 1, .68, .36, .2); }
      this.st.dots(c, d, n, c.px);
    }

    /* Something with a mesh, drawn at its place */
    model(E, mesh, x, y, z, h, o = {}) { const { st } = this, gl = st.gl, mat = this.mm || (this.mm = F(16)); place(x - E[0], y - E[1], z - E[2], h, o.pitch || 0, o.roll || 0, 1, mat); st.set({ uM: mat, uTint: o.tint || ONE, uLamps: o.lamps || NONE, uAnim: o.anim || NONE }); gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.n); }

    /* Everything that moves, and the parked cars, in one list */
    gather(sim, o) {
      const { m, S } = this, L = [], t = this.t, PAINT = ['#b3202a', '#e9ecee', '#2a3b52', '#7f8a92', '#1f2428', '#2f6d8f', '#d8d2c0', '#5b6e4a', '#94a7b8'];
      const carLike = (s, mesh, extra = {}) => { const on = (t * 1.5 + (s.born || 0)) % 1 < .52, lamps = [s.brake ? 1 : 0, s.blink < 0 && on ? 1 : 0, s.blink > 0 && on ? 1 : 0, s.still === true ? 0 : 1], R = s.type === 'truck' ? .5 : s.type === 'bus' ? .48 : .33, st = s.me ? s.steer : s.path && s.path.at ? clamp(norm(s.path.at(min(s.s + 2.4, s.path.len)).h - s.h) * 1.1, -.5, .5) : 0, anim = [((s.s || 0) / R) % TAU, s.type === 'truck' || s.type === 'bus' ? 0 : st, 0, s.wid / 2 - .1], tint = s.tint || (s.tint = lin(s.color || s.me && MINE || PAINT[floor(abs(s.x * 7 + s.z * 3)) % PAINT.length])); return { src: s, x: s.x, z: s.z, h: s.h, len: s.len, wid: s.wid, big: s.len / 2 + 3, lim: s.still === true ? 210 : 420, lamps: true, beam: s.still !== true, draw: (v, E) => v.model(E, mesh, s.x, 0, s.z, s.h, { tint, lamps, anim, pitch: clamp(-(s.a || 0) * .006, -.03, .03) }), ...extra }; };
      for (const p of S.parked) { p.still = true; p.len = p.len || 4.5; p.wid = p.wid || 1.85; L.push(p.item || (p.item = carLike(p, m.car[p.body % 3]))); }
      if (sim) {
        for (const s of sim.actors) {
          if (s.gone) continue; if (s.kind === 'car') { if (s.type === 'bike') { const tint = s.tint || (s.tint = lin(s.color)); L.push({ src: s, x: s.x, z: s.z, h: s.h, len: 1.6, wid: .6, lamps: true, lim: 300, draw: (v, E) => v.model(E, m.bike, s.x, 0, s.z, s.h, { tint, lamps: [0, 0, 0, 1], anim: [(s.s / .34) % TAU, 0, sin(s.s * 1.5) * (s.v > .3 ? 1 : .2), 0] }) }); } else L.push(carLike(s, s.type === 'car' ? m.car[(s.body || 0) % 3] : m[s.type] || m.car[0], { lampY: s.type === 'bus' ? .76 : s.type === 'truck' ? .81 : .68 })); }
          else if (s.kind === 'walker') { s.sw = (s.sw || 0) + ((s.v > .05 ? 1 : 0) - (s.sw || 0)) * .18; const tint = s.tint || (s.tint = lin(s.coat || '#4a5a6a')); L.push({ src: s, x: s.x, z: s.z, h: s.h, len: .7, wid: .6, lim: 300, draw: (v, E) => v.model(E, m.people[s.look] || m.people.man, s.x, s.dash ? abs(sin(s.phase)) * .05 : 0, s.z, s.h, { tint, anim: [s.s / .14 % TAU, 0, sin(s.phase) * s.sw * (s.dash ? 1.7 : 1), 0] }) }); }
          else if (s.kind === 'animal') L.push({ src: s, x: s.x, z: s.z, h: s.h, len: 1.9 * s.size, wid: .7, lim: 340, draw: (v, E) => { const mat = v.mm || (v.mm = F(16)); place(s.x - E[0], -E[1], s.z - E[2], s.h, 0, 0, s.size, mat); v.st.set({ uM: mat, uTint: ONE, uLamps: NONE, uAnim: [0, 0, sin(s.phase), 0] }); v.st.gl.bindVertexArray(m.elk.vao); v.st.gl.drawArrays(v.st.gl.TRIANGLES, 0, m.elk.n); } });
          else if (s.kind === 'ball') L.push({ src: s, x: s.x, z: s.z, h: 0, len: .3, wid: .3, draw: (v, E) => v.model(E, m.ball, s.x, .15, s.z, s.path.at(s.s).h, { pitch: -(s.s / .15) % TAU }) });
          else if (s.kind === 'train') { const T = lin('#c8303a'), spin = [(s.d / .42) % TAU, 0, 0, 0]; for (const [q, mesh, turn] of [[20.6, m.nose, 0], [0, m.coach, 0], [-20.6, m.nose, PI]]) { const x = s.x + cos(s.h) * q, z = s.z + sin(s.h) * q; L.push({ src: s, x, z, big: 14, lim: 600, draw: (v, E) => v.model(E, mesh, x, 0, z, s.h + turn, { tint: T, lamps: [0, 0, 0, turn ? 0 : 1], anim: turn ? [-spin[0], 0, 0, 0] : spin }) }); } }
        }
        const P = sim.me; if (o.own) L.push(carLike(P, m.car[0], { lamps: true, beam: true, big: 6, own: true })); else L.push({ x: P.x, z: P.z, h: P.h, big: 6, len: 0, draw: (v, E) => { if (v.shading) v.model(E, m.car[0], P.x, 0, P.z, P.h); } });
      }
      for (const r of S.rails) { const q = sim && sim.rails.find(x => x.f === r.f), up = (1 - smooth(q ? q.bar : 0)) * 1.44; L.push({ x: r.x, z: r.z, big: 7, lim: 420, draw: (v, E) => v.model(E, r.mesh, r.x, 1, r.z, r.h - PI / 2, { pitch: up }) }); } return L;
    }

    cam(eye, h, p, r, fy, asp, near) { const c = camera(h, p, r, fy, asp, near); c.eye = eye; c.f2 = [cos(h), sin(h)]; c.wide = hypot(c.tx, 0) * 1.04 / max(.3, cos(p) - abs(sin(p)) * c.ty); c.slack = hypot(1, c.wide); return c; }

    /* Draws one picture. o: { mode: 'in' | 'out', dt, look, over: { x, z, h, size, f, marks } } */
    frame(sim, o = {}) {
      const { st, canvas, view: v } = this, gl = st.gl, P = sim.me, dt = o.dt || .016, asp = canvas.width / canvas.height; this.t += dt; this.n++; const C = cos(P.h), Z = sin(P.h), level = (x, y, z) => [P.x + C * x - Z * z, y, P.z + Z * x + C * z], at = (x, y, z) => { const q = level(x, y, z); q[1] += KS.high(q[0], q[2]); return q; }, tilt0 = atan(KS.slope(P.x, P.z, P.h)); // tilt0: how much the road points up here
      const beam = this.night ? (P.high ? 2 : 1) : 0; Object.assign(st.env, { uTime: this.t, uBeam: beam, uHP: at(2.2, .66, 0), uHD: [C, 0, Z] });
      const ease = (k, to, rate) => { v[k] += (to - v[k]) * (1 - exp(-rate * dt)); }; ease('nod', clamp((P.a || 0) * .0045, -.03, .022), 6); ease('roll', clamp((P.side || 0) * .0022 * Math.sign(P.steer || 0), -.012, .012), 4); const inside = o.mode !== 'out' && !(o.over && o.over.f > .02);
      /* At a give-way line the car may already point partly down the new road. Looking to the side then means along the road that you meet, not across the car. */
      const m = P.moves.find(q => P.front > q.line - 9 && P.s < q.s1 + 2); let turn = 0; if (m) { const l = m.n.legs[m.i]; turn = clamp(norm(P.h - (l.ang + PI)), -.75, .75); } ease('fix', turn, 9); const side = min(1, abs(P.yaw) / 1), sh = clamp((abs(P.yaw) - 1.2) / .6, 0, 1), yaw = P.yaw - v.fix * side * (1 - sh) + (o.yaw || 0);
      let fy = 55 * PI / 180; const need = 64 * PI / 180; if (2 * atan(tan(fy / 2) * asp) < need) fy = min(1.45, 2 * atan(tan(need / 2) / asp)); let eye = at(-.15 + .1 * sh, 1.21, -.36), h = P.h + yaw, p = -.055 - v.nod + (o.pitch || 0), r = v.roll, over = o.over, fov = fy; const seat = [level(-.15 + .1 * sh, 1.21, -.36), h, p, r]; p += tilt0 * cos(yaw); r -= tilt0 * sin(yaw);
      if (o.mode === 'out') { v.lag = v.lag == null ? P.h : v.lag + norm(P.h - v.lag) * (1 - exp(-3.2 * dt)); h = v.lag + P.yaw * .9 + (o.yaw || 0); const d = 7.6; const x = P.x - cos(h) * d, z = P.z - sin(h) * d, y = KS.high(x, z); eye = [x, 3.1 + y, z]; p = -.2 + atan((KS.high(P.x, P.z) - y) / d); r = 0; } else v.lag = null;
      if (over) { const f = smooth(clamp(over.f, 0, 1)), H = over.size, tilt = 1.32, back = H / tan(tilt), to = [over.x - cos(over.h) * back, H + KS.high(over.x, over.z), over.z - sin(over.h) * back]; if (f > .02) { eye = [0, 1, 2].map(i => lerp(eye[i], to[i], f)); h = P.h + norm(h - P.h) * (1 - f) + norm(over.h - P.h) * f; p = lerp(p, -tilt, f ** .7); r *= 1 - f; fov = lerp(fy, 50 * PI / 180, f); } }
      const things = this.gather(sim, { own: !inside }), main = this.cam(eye, h, p, r, fov, asp, inside ? .1 : .3);
      if (inside && !o.plain) { // one mirror for each picture
        const k = [0, 1, 0, 2][this.n % 4], q = this.mirrors[k], pos = k === 0 ? at(-.6, 1.3, 0) : at(.72, 1.04, k === 1 ? -1.04 : 1.04), c = this.cam(pos, P.h + PI + (k === 1 ? .2 : k === 2 ? -.2 : 0), (k ? -.055 : -.02) - tilt0, 0, k ? .52 : .28, q.asp, .15); c.px = q.h / 2 / c.ty; st.bind(3, st.white); gl.bindFramebuffer(gl.FRAMEBUFFER, q.t.f); gl.viewport(0, 0, q.w, q.h); const own = this.gather(sim, { own: k > 0 }); this.world(c, { sim, things: own, lite: true, far: 330 }); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      main.px = canvas.height / 2 / main.ty; gl.viewport(0, 0, canvas.width, canvas.height); this.world(main, { sim, things, top: over && over.f > .1, marks: over && over.f > .4 ? over.marks : null, far: over ? 420 : 560 }); if (inside) this.inside(this.cam(...seat, fov, asp, .1), P, fy, asp, o); this.last = main;
    }

    /* Dashboard, steering wheel and mirrors. Drawn last, on top of the world, and always as if the car stood on flat ground. */
    inside(c, P, fy, asp, o) {
      const { st, m } = this, gl = st.gl, E = c.eye, C = cos(P.h), Z = sin(P.h), at = (x, y, z) => [P.x + C * x - Z * z, y, P.z + Z * x + C * z], tint = lin(MINE); gl.clear(gl.DEPTH_BUFFER_BIT); const near = { uFogK: 0, uSnow: 0, uBeam: 0, uHill: 0 };
      st.begin('main', c, { ...near, uDim: 1 }); this.model(E, m.bonnet, P.x, 0, P.z, P.h, { tint }); st.set({ uDim: this.night ? .4 : .62 }); this.model(E, m.inside, P.x, 0, P.z, P.h, { tint });
      const w = at(.31, .85, -.36), mat = this.mm, part = (mesh, x, z, roll, k) => { const d = at(x, .927, z); place(d[0] - E[0], d[1] - E[1], d[2] - E[2], P.h, -.16, roll, k, mat); st.set({ uM: mat, uTint: ONE, uLamps: NONE, uAnim: NONE }); gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.n); };
      st.set({ uAmbT: [.55, .55, .55], uAmbB: [.5, .5, .5], uDim: this.night ? .55 : .9 }); for (const [mesh, z, f] of [[m.revs, -.428, P.rev * 9.55 / 7000], [m.speed, -.292, abs(P.v) * 3.6 / 200]]) { part(mesh, .4, z, 0, .106); part(m.needle, .396, z, -(clamp(f, 0, 1) - .5) * 1.5 * PI, .74); }
      st.set({ uAmbT: st.env.uAmbT, uAmbB: st.env.uAmbB, uDim: this.night ? .5 : .7 }); this.model(E, m.wheel, ...w, P.h, { pitch: -.42, roll: -P.steer * 5.4 });
      /* The mirrors hang still in front of you, and slide out of sight when you turn your head */
      gl.disable(gl.DEPTH_TEST); const b = camera(P.h, -.055, 0, fy, asp), s = min(1, asp / 1.45), H = b.ty, spots = o.spots || { mid: [.3, .77], left: [-.83, -.12], right: [.83, -.12] }; for (const q of this.mirrors) { const [u, y] = spots[q.id] || [9, 9], hgt = (q.id === 'mid' ? .235 : .34) * H * s, X = u * b.tx, Y = y * b.ty, pos = [0, 1, 2].map(i => b.f[i] + b.s[i] * X + b.u[i] * Y); st.bind(3, q.t.t); st.set({ uDim: 1 }); place(...pos, P.h, -.055, 0, hgt, mat); st.set({ uM: mat }); for (const e of [q.rim, q.glass]) { gl.bindVertexArray(e.vao); gl.drawArrays(gl.TRIANGLES, 0, e.n); } } gl.enable(gl.DEPTH_TEST);
    }

    /* A coloured band on the road along a path, for the picture from above */
    band(path, s0, s1, off, col, wide = .45) { const g = new Geo(300), c = lin(col).map(q => Math.round(255 * min(1, q * .95) ** (1 / 2.2))); s0 = max(0, s0); s1 = min(path.len, s1); let p = null; const f = typeof off === 'function' ? off : () => off; for (let s = s0; s <= s1; s += 1) { const a = path.at(s, f(s) - wide, {}), b = path.at(s, f(s) + wide, {}), q = [[a.x, a.z], [b.x, b.z]]; if (p) g.col(c, M.glow).flat(p[0], p[1], q[1], q[0]); p = q; } const e = path.at(s1, f(s1), {}), C = cos(e.h), Z = sin(e.h), P = (u, w) => [e.x + C * u - Z * w, e.z + Z * u + C * w]; if (g.n) g.fan(P(2.2, 0), [P(0, -1.25), P(0, 1.25)]); return this.st.mesh(g.data()); }
    drop(list) { for (const q of list || []) { this.st.gl.deleteBuffer(q.buf); this.st.gl.deleteVertexArray(q.vao); } }
  }
  Object.assign(KS, { View, SKY });
})();

/* A small 3D engine on WebGL 2: meshes, light, planar shadows, sky, fog, headlights, snow and the textures for the mirrors.
   Everything is drawn relative to the eye, so that nothing shakes far from the middle of the map.
   All meshes are built on flat ground. The vertex shader lifts them to where the ground really is. */
(() => {
  const KS = window.KS, { clamp, rng } = KS;
  const { sin, cos, tan, hypot, max, min, abs, PI, floor, ceil } = Math;

  /* What a surface is made of. The number follows each vertex to the shader. */
  const M = { plain: 0, paint: 1, windows: 2, glow: 3, sign: 4, asphalt: 5, grass: 6, glass: 7, brake: 8, left: 9, right: 10, head: 11, leaf: 12, wheel: 13, limb: 14, sleeve: 15, slabs: 16, line: 17, tiles: 18, boards: 19, blob: 20, field: 21, mirror: 22, stone: 23, pool: 24 };
  const STRIDE = 28, rgb = {}, hex = c => rgb[c] || (rgb[c] = [1, 3, 5].map(i => parseInt(c.length === 4 ? c[(i + 1) / 2] + c[(i + 1) / 2] : c.substr(i, 2), 16)));

  /* Builds a mesh. Points are [x, y, z]. at() moves and turns everything that follows. */
  class Geo {
    constructor(cap = 256) { this.n = 0; this.cap = cap; this.view(new ArrayBuffer(cap * STRIDE)); this.t = [0, 0, 0, 1, 0, 1]; this.col('#ffffff'); }
    view(b) { this.buf = b; this.f = new Float32Array(b); this.b = new Int8Array(b); this.u = new Uint8Array(b); }
    at(x = 0, y = 0, z = 0, turn = 0, size = 1) { this.t = [x, y, z, cos(turn) * size, sin(turn) * size, size]; return this; }
    col(c, m = 0, a = 255) { const q = typeof c === 'string' ? hex(c) : c; this.c = [q[0], q[1], q[2], a]; this.m = m; return this; }
    vert(p, n, u = 0, v = 0) {
      if (this.n === this.cap) { const old = this.u; this.cap *= 2; this.view(new ArrayBuffer(this.cap * STRIDE)); this.u.set(old); }
      const [tx, ty, tz, c, s, k] = this.t, i = this.n++ * 7, j = i * 4, { f, b, u: U } = this;
      f[i] = tx + p[0] * c - p[2] * s; f[i + 1] = ty + p[1] * k; f[i + 2] = tz + p[0] * s + p[2] * c;
      const nx = (n[0] * c - n[2] * s) / k, nz = (n[0] * s + n[2] * c) / k, L = 127 / (hypot(nx, n[1], nz) || 1);
      b[j + 12] = nx * L; b[j + 13] = n[1] * L; b[j + 14] = nz * L; U[j + 15] = this.m; U[j + 16] = this.c[0]; U[j + 17] = this.c[1]; U[j + 18] = this.c[2]; U[j + 19] = this.c[3]; f[i + 5] = u; f[i + 6] = v;
    }
    tri(a, b, c, uv, n) { n = n || cross(a, b, c); this.vert(a, n, ...(uv ? uv[0] : [])); this.vert(b, n, ...(uv ? uv[1] : [])); this.vert(c, n, ...(uv ? uv[2] : [])); return this; }
    quad(a, b, c, d, uv, n) { n = n || cross(a, b, c, d); const q = uv || [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const [p, k] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) this.vert(p, n, q[k][0], q[k][1]); return this; }
    /* Flat on the ground, from points [x, z] */
    flat(a, b, c, d, uv, y = 0) { const q = p => [p[0], y, p[1]]; return this.quad(q(a), q(b), q(c), q(d), uv, UP); }
    fan(mid, pts, y = 0, uv) { for (let i = 0; i + 1 < pts.length; i++) this.tri([mid[0], y, mid[1]], [pts[i][0], y, pts[i][1]], [pts[i + 1][0], y, pts[i + 1][1]], uv, UP); return this; }
    /* faces: t top, b bottom, n s e w for the sides towards -z +z +x -x. uv in metres. */
    box(x0, y0, z0, x1, y1, z1, faces = 'tnsew') {
      const A = x1 - x0, B = z1 - z0, H = y1 - y0, side = (a, b, L) => this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [[0, 0], [L, 0], [L, H], [0, H]]);
      if (faces.includes('t')) this.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [[0, 0], [A, 0], [A, B], [0, B]]); if (faces.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
      if (faces.includes('n')) side([x0, z0], [x1, z0], A); if (faces.includes('s')) side([x1, z1], [x0, z1], A); if (faces.includes('e')) side([x1, z0], [x1, z1], B); if (faces.includes('w')) side([x0, z1], [x0, z0], B); return this;
    }
    /* A round post or cone round a vertical axis */
    cyl(x, z, y0, y1, r0, r1 = r0, n = 8, cap = true) {
      for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, p = (t, r, y) => [x + cos(t) * r, y, z + sin(t) * r], k = (r0 - r1) / max(y1 - y0, .01), N = t => [cos(t), k, sin(t)];
        const q = [[p(a, r0, y0), N(a)], [p(b, r0, y0), N(b)], [p(b, r1, y1), N(b)], [p(a, r1, y1), N(a)]]; for (const j of r1 > .001 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) this.vert(...q[j]); if (cap && r1 > .02) this.tri([x, y1, z], p(a, r1, y1), p(b, r1, y1)); }
      return this;
    }
    /* A round bar between two points */
    bar(a, b, r, n = 6, r2 = r) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = hypot(...d), w = d.map(q => q / L), h = abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0], u = unit([w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]]), v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const N = t => [0, 1, 2].map(i => u[i] * cos(t) + v[i] * sin(t)), P = (o, t, r) => { const q = N(t); return [0, 1, 2].map(i => o[i] + q[i] * r); };
      for (let i = 0; i < n; i++) { const s = i / n * 2 * PI, t = (i + 1) / n * 2 * PI, q = [[P(a, s, r), N(s)], [P(a, t, r), N(t)], [P(b, t, r2), N(t)], [P(b, s, r2), N(s)]]; for (const j of [0, 1, 2, 0, 2, 3]) this.vert(...q[j], ...(this.uv || [])); this.tri(a, P(a, s, r), P(a, t, r), this.uv && [this.uv, this.uv, this.uv]); this.tri(b, P(b, s, r2), P(b, t, r2), this.uv && [this.uv, this.uv, this.uv]); }
      return this;
    }
    ball(x, y, z, r, ry = r, rz = r, n = 8, k = 5) {
      const P = (i, j) => { const a = i / n * 2 * PI, b = j / k * PI, s = sin(b); return [[x + cos(a) * s * r, y + cos(b) * ry, z + sin(a) * s * rz], [cos(a) * s / r, cos(b) / ry, sin(a) * s / rz]]; };
      for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; for (const t of j === 0 ? [0, 2, 3] : j === k - 1 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) this.vert(...q[t], ...(this.uv || [])); }
      return this;
    }
    data() { return new Uint8Array(this.buf, 0, this.n * STRIDE); }
  }
  const UP = [0, 1, 0], unit = v => { const L = hypot(...v) || 1; return v.map(q => q / L); };
  const cross = (a, b, c, d) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e = d || c, f = d && hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < 1e-6 ? c : e, v = [f[0] - a[0], f[1] - a[1], f[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return hypot(...n) > 1e-9 ? n : d ? cross(b, c, d) : UP; };

  /* Many small meshes sorted into squares of the map, so that only what is near and in view is drawn */
  class Tiles {
    constructor(size = 96, layers = 6) { this.size = size; this.layers = layers; this.map = new Map(); }
    get(x, z, layer) { const i = floor(x / this.size), j = floor(z / this.size), k = i * 1000 + j; let t = this.map.get(k); if (!t) this.map.set(k, t = { x: (i + .5) * this.size, z: (j + .5) * this.size, g: [] }); return t.g[layer] || (t.g[layer] = new Geo(96)); }
    pack() {
      const T = [...this.map.values()]; let n = 0; for (const t of T) for (const g of t.g) if (g) n += g.n; const out = new Uint8Array(n * STRIDE); n = 0;
      this.list = T.map(t => { const r = { x: t.x, z: t.z, at: [], n: [] }; for (let l = 0; l < this.layers; l++) { const g = t.g[l]; r.at[l] = n; r.n[l] = g ? g.n : 0; if (g) { out.set(g.data(), n * STRIDE); n += g.n; } } return r; });
      this.map.clear(); this.total = n; return out;
    }
  }

  const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec3 uEye, uSun, uSunC, uAmbT, uAmbB, uFog, uTint, uHP, uHD; uniform float uFogK, uTime, uSnow, uFlat, uNight, uBeam, uDim; uniform vec4 uLamps, uLM;
`;
  /* The only hill on the map. The same sum as KS.high in world.js, so that you see the road that the car drives on. uLift: metres above it, for paint and shadows. */
  const H = KS.MAP.hill, num = v => v.toFixed(2), HILL = `uniform float uHill, uLift;
float ramp(float t) { t = clamp(t, 0., 1.); return t < .22 ? t * t / .3432 : t > .78 ? 1. - (1. - t) * (1. - t) / .3432 : (t - .11) / .78; }
float high(vec2 p) { return uHill < .5 ? 0. : ${num(H.h)} * (1. - ramp((abs(p.y - (${num(H.z)})) - ${num(H.flat)}) / ${num(H.side)})) * (ramp((p.x - ${num(H.x0)}) / ${num(H.up)}) - ramp((p.x - ${num(H.x1)}) / ${num(H.down)})); }
`;
  const VERT = HILL + `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec4 aCol; layout(location=3) in vec2 aUV; layout(location=4) in uint aMat;
#ifdef INST
layout(location=5) in vec4 aI; layout(location=6) in vec4 aT;
#endif
uniform mat4 uVP, uM; uniform vec4 uAnim;
out vec3 vPos, vN; out vec4 vCol; out vec2 vUV; flat out int vM;
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
void main() {
  vec3 p = aPos, n = aNrm; vM = int(aMat); vUV = aUV; vCol = aCol;
  if (vM == ${M.wheel}) { p.xy = rot(p.xy - aUV, -uAnim.x) + aUV; n.xy = rot(n.xy, -uAnim.x); if (aUV.x > 0. && uAnim.y != 0.) { vec2 c = vec2(aUV.x, sign(p.z) * uAnim.w); p.xz = rot(p.xz - c, uAnim.y) + c; n.xz = rot(n.xz, uAnim.y); } }
  if (vM == ${M.limb} || vM == ${M.sleeve}) { float a = (aCol.a * 2. - 1.) * uAnim.z; p.xy = rot(p.xy - aUV, a) + aUV; n.xy = rot(n.xy, a); }
#ifdef INST
  float c = cos(aI.z) * aI.w, s = sin(aI.z) * aI.w; vec3 r = vec3(aI.x + p.x * c - p.z * s, p.y * aI.w * aT.a * 2., aI.y + p.x * s + p.z * c);
  if (vM == ${M.leaf}) r.xz += sin(uTime * 1.3 + aI.xy * .7 + p.y) * .012 * p.y;
  r = r - uEye; n = vec3(n.x * c - n.z * s, n.y * aI.w, n.x * s + n.z * c); vCol.rgb *= aT.rgb * 2.;
#else
  vec3 r = (uM * vec4(p, 1.)).xyz; n = mat3(uM) * n;
#endif
  if (uFlat > 0.) { r.xz -= uSun.xz / uSun.y * (r.y + uEye.y); r.y = -uEye.y; }
  if (uHill > .5) { vec2 g = r.xz + uEye.xz, a = vec2(.5, 0.), b = a.yx; r.y += high(g) + uLift; n = vec3(n.x - (high(g + a) - high(g - a)) * n.y, n.y, n.z - (high(g + b) - high(g - b)) * n.y); }
  vPos = r + uEye; vN = n; gl_Position = uVP * vec4(r, 1.);
}`;
  const FRAG = `in vec3 vPos, vN; in vec4 vCol; in vec2 vUV; flat in int vM; out vec4 o;
uniform sampler2D uAtlas, uNoise, uLampMap, uMirror;
vec4 ns(vec2 p) { return texture(uNoise, p); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float band(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) - smoothstep(b - w, b + w, x); }
vec3 sky(vec3 d) { return mix(uFog, uAmbT * 1.15, smoothstep(0., .5, d.y)); }
/* Light from your own headlights at p. up: how much a surface sees of it. */
float beam(vec3 p, float up) {
  if (uBeam < .5) return 0.; vec3 h = p - uHP; float x = dot(h.xz, uHD.xz), z = dot(h.xz, vec2(-uHD.z, uHD.x)); if (x < .4) return 0.; float a = z / x, hi = uBeam > 1.5 ? 1. : 0.;
  float wide = exp(-pow(abs(a - .03) / mix(.5, .34, hi), 2.)), far = mix(26., 74., hi), v = h.y / x - max(a, 0.) * .10 * (1. - hi), cut = mix(smoothstep(.004, -.016, v) * .985 + .015, 1., hi);
  return wide * cut * 2.6 / (1. + pow(x / far, 2.6)) * smoothstep(.4, 5., x) * up;
}
void main() {
  if (uFlat > 0.) { o = vec4(0., 0., 0., uFlat); return; }
  vec3 e = uEye - vPos; float dist = length(e); vec3 V = e / dist, N = normalize(vN); if (dot(N, V) < 0.) N = -N;
  vec3 c = pow(vCol.rgb, vec3(2.2)); float shine = 0., glow = 0., retro = 0., wrap = 0., snow = uSnow, alpha = 1.; vec2 w = vPos.xz;
  if (vM == ${M.paint} || vM == ${M.sleeve}) { c *= uTint; if (vM == ${M.paint}) { shine = .5; snow *= .5; } }
  else if (vM == ${M.windows}) { // a wall with windows, uv in metres. alpha: which kind of house
    vec2 cell = vec2(3.1, 3.), q = vUV / cell, f = fract(q), fw = fwidth(q), id = floor(q); float k = smoothstep(.55, .2, max(fw.x, fw.y)), shop = step(vUV.y, 3.) * step(.5, vCol.a);
    vec4 r = mix(vec4(.26, .74, .3, .82), vec4(.07, .93, .16, .84), shop); float pane = band(f.x, r.x, r.y, fw.x) * band(f.y, r.z, r.w, fw.y), frame = band(f.x, r.x - .035, r.y + .035, fw.x) * band(f.y, r.z - .035, r.w + .035, fw.y);
    float bars = 1. - band(f.x, .485, .515, fw.x) * (1. - shop); float h = hash(id + floor(vCol.a * 255.)); vec3 g = mix(vec3(.05, .07, .09), sky(reflect(-V, N)) * .75, .35 + .3 * h);
    c = mix(c, mix(c * 1.25, vec3(.75), .6), frame * k); c = mix(c, g, pane * bars * mix(.55, 1., k)); shine = pane * k * .3; glow = uNight * pane * bars * step(.52, h) * 1.1; c = mix(c, vec3(1., .66, .3), step(.01, glow)); snow *= 1. - pane;
  }
  else if (vM == ${M.glow}) { glow = 1.4; snow = 0.; }
  else if (vM == ${M.sign}) { bool back = vCol.r < .9; if ((dot(normalize(vN), V) < 0.) != back) discard; vec4 t = texture(uAtlas, vUV); if (t.a < .5) discard; if (!back) { c = pow(t.rgb / max(t.a, .01), vec3(2.2)); retro = 1.; } snow = 0.; }
  else if (vM == ${M.asphalt}) { // uv.x: metres along the road. uv.y: across it, in lanes from the middle
    float n = ns(w * .037).r, g = ns(w * .9).g, track = exp(-pow((abs(abs(vUV.y) - .5) - .21) * 9., 2.)) * step(.01, abs(vUV.y)); c *= .74 + .3 * n + .3 * (g - .5) * smoothstep(60., 5., dist); c *= 1. - .1 * track;
    float s = uSnow * smoothstep(.2, .95, .62 + (n - .5) * .5 + (ns(w * .045).g - .5) * .45 - track * .6); c = mix(c * (1. - .3 * uSnow), vec3(.56, .61, .68), s * .8); shine = .05 + .2 * uSnow * (1. - s); snow = 0.;
  }
  else if (vM == ${M.grass}) { float a = ns(w * .0043).r, b = ns(w * .031).g, d = ns(w * .55).b; c = mix(vec3(.105, .17, .038), vec3(.2, .235, .062), a * .75 + b * .35); c *= .72 + .34 * b + .42 * (d - .4) * smoothstep(70., 4., dist); }
  else if (vM == ${M.field}) { float a = ns(w * .012).r, b = ns(w * .3).g; c *= .8 + .25 * a + .3 * (b - .5) * smoothstep(120., 10., dist); float r = sin(vUV.x * 7.) * smoothstep(90., 15., dist); c *= 1. + .1 * r; }
  else if (vM == ${M.glass}) { c = vec3(.015, .02, .025); shine = 1.; snow *= .35; }
  else if (vM == ${M.brake}) { float on = max(uLamps.x, uLamps.w * .28); c *= .45; glow = on * 2.6; snow = 0.; }
  else if (vM == ${M.left} || vM == ${M.right}) { float on = vM == ${M.left} ? uLamps.y : uLamps.z; c *= .55; glow = on * 3.; snow = 0.; }
  else if (vM == ${M.head}) { glow = uLamps.w * 2.2; shine = .4; snow = 0.; }
  else if (vM == ${M.leaf}) { c *= .72 + .55 * ns(w * .21 + vPos.y * .17).g; wrap = .45; snow *= .85; }
  else if (vM == ${M.slabs}) { vec2 q = vUV / vec2(.7, .7), f = abs(fract(q) - .5), fw = fwidth(q); c *= .84 + .24 * ns(w * .08).r; c *= 1. - .22 * smoothstep(.47 - fw.x, .5, max(f.x, f.y)) * smoothstep(.4, .1, max(fw.x, fw.y)); }
  else if (vM == ${M.line}) { float n = ns(w * .43).g; c *= .8 + .22 * n; retro = .32; float s = uSnow * smoothstep(.3, .8, ns(w * .045).g * .7 + ns(w * .3).r * .3); c = mix(c, vec3(.5, .55, .62), s * .75); snow = 0.; }
  else if (vM == ${M.tiles}) { float f = abs(fract(vUV.y * 3.) - .5), g = abs(fract(vUV.x * 3.4) - .5), k = smoothstep(.5, .1, fwidth(vUV.y * 3.)); c *= 1. - .22 * smoothstep(.36, .5, f) * k - .1 * smoothstep(.3, .5, g) * k; }
  else if (vM == ${M.boards}) { float q = vUV.x * 5.5, k = smoothstep(.45, .1, fwidth(q)); c *= .92 + .12 * ns(vUV * .3).r - .3 * smoothstep(.4, .47, abs(fract(q) - .5)) * k; }
  else if (vM == ${M.stone}) { c *= .7 + .5 * ns(w * .35 + vPos.y * .3).g; }
  else if (vM == ${M.blob}) { float d = length(vUV * 2. - 1.); o = vec4(0., 0., 0., vCol.a * pow(max(1. - d, 0.), 1.2) * uDim); return; }
  else if (vM == ${M.pool}) { float x = vUV.x, z = vUV.y * 2. - 1.; float a = exp(-pow(z / (.18 + x * .75), 2.) * 1.6) * smoothstep(0., .1, x) * pow(max(1. - x, 0.), 1.7); o = vec4(vCol.rgb * a * vCol.a * uNight, 0.); return; }
  else if (vM == ${M.mirror}) { o = vec4(texture(uMirror, vUV).rgb * .93, 1.); return; }
  c = mix(c, vec3(.74, .79, .87), snow * smoothstep(.3, .72, N.y + (ns(w * .13).r - .5) * .35));
  float d = dot(N, uSun); d = mix(max(d, 0.), max(d * .6 + .4, 0.), wrap); vec3 L = mix(uAmbB, uAmbT, N.y * .5 + .5) + uSunC * d;
  float up = vM == ${M.asphalt} || vM == ${M.line} || vM == ${M.grass} || vM == ${M.field} || vM == ${M.slabs} ? .55 : max(dot(N, -uHD), .12);
  if (uNight > 0.) { float lm = texture(uLampMap, (w - uLM.xy) * uLM.zw).r; L += vec3(1., .74, .46) * lm * .62 * mix(1., .55, clamp(vPos.y / 9., 0., 1.)); L += vec3(1., .96, .88) * beam(vPos, up); }
  vec3 r = c * L; float fr = pow(1. - max(dot(N, V), 0.), 4.);
  if (shine > 0.) { vec3 R = reflect(-V, N); r += sky(R) * shine * (.12 + .75 * fr); r += uSunC * pow(max(dot(R, uSun), 0.), 90.) * shine * 1.6; }
  if (glow > 0.) r = mix(r, c * 1.9, min(glow, 1.)) + c * max(glow - 1., 0.);
  if (retro > 0. && uBeam > .5) { vec3 h = vPos - uHP; float x = dot(h, uHD), a = length(h - uHD * x) / max(x, 1.); if (x > 0.) r += c * retro * (uBeam > 1.5 ? 2.2 : 1.1) * exp(-a * a * 9.) / (1. + pow(x / (uBeam > 1.5 ? 150. : 75.), 3.)); }
  r *= uDim; float f = 1. - exp(-pow(dist * uFogK, 1.6)); r = mix(r, uFog, f);
  r = r * (2.2 * r + .06) / (r * (1.95 * r + .72) + .12); o = vec4(pow(clamp(r, 0., 1.), vec3(1. / 2.2)), alpha);
}`;
  const SKYV = `out vec3 vD; uniform mat4 uInv; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vec4 q = uInv * vec4(p, 1., 1.); vD = q.xyz / q.w; gl_Position = vec4(p, 1., 1.); }`;
  const SKYF = `in vec3 vD; out vec4 o; uniform sampler2D uNoise; uniform vec3 uTop; uniform float uCloud;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec3 d = normalize(vD); float h = max(d.y, 0.); vec3 c = mix(uFog, uTop, pow(smoothstep(0., .62, h), .62)); float s = max(dot(d, uSun), 0.);
  c += uSunC * (pow(s, 6.) * .07 + pow(s, 900.) * 3.) * (1. - uNight);
  if (d.y > .015) { vec2 p = d.xz / (d.y + .09); float t = uTime * .0016, n = texture(uNoise, p * .034 + t).r * .55 + texture(uNoise, p * .085 - t * .7).g * .3 + texture(uNoise, p * .21 + t).b * .18, k = smoothstep(1. - uCloud, 1.22 - uCloud * .72, n) * smoothstep(.015, .2, d.y); vec3 cl = mix(uSunC * .32 + uAmbT * .72, uAmbT * .72, smoothstep(.45, .95, n)); c = mix(c, cl, k * .88); }
  if (uNight > .5) { vec2 g = vec2(atan(d.z, d.x) * 90., d.y * 130.), i = floor(g); float r = hash(i); c += vec3(.75, .82, 1.) * step(.985, r) * smoothstep(.35, .05, length(fract(g) - .5)) * smoothstep(.05, .4, d.y) * (1. - uCloud) * .8; }
  float a = atan(d.z, d.x), ridge = .010 + .021 * texture(uNoise, vec2(a * .55, .31)).r + .010 * texture(uNoise, vec2(a * 3.1, .77)).g + .0055 * texture(uNoise, vec2(a * 14., .13)).b; vec3 wood = mix(mix(vec3(.035, .062, .034), vec3(.36, .42, .5), uSnow * .5) * (uAmbT + uSunC * .4), uFog, .62);
  c = mix(c, wood, smoothstep(ridge + .0016, ridge - .0016, d.y)); if (d.y < .002) c = mix(c, uFog, smoothstep(.002, -.004, d.y));
  c = c * (2.2 * c + .06) / (c * (1.95 * c + .72) + .12); o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}`;
  /* Round lights with a soft edge, always facing you */
  const DOTV = HILL + `layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; uniform mat4 uVP; uniform float uPx; out vec4 vC; void main() { vec3 r = aP.xyz - uEye; r.y += high(aP.xz); gl_Position = uVP * vec4(r, 1.); float d = max(gl_Position.w, .1); gl_PointSize = clamp(aP.w * uPx / d, 1.5, 260.); vC = aC * exp(-pow(d * uFogK, 1.6) * .6); }`;
  const DOTF = `in vec4 vC; out vec4 o; void main() { float d = length(gl_PointCoord * 2. - 1.); if (d > 1.) discard; float a = pow(1. - d, 2.2) * vC.a + smoothstep(.34, .2, d) * vC.a; o = vec4(vC.rgb * a, 0.); }`;
  const FLAKEV = `uniform mat4 uVP; uniform float uPx, uRain; uniform vec3 uMove; out float vA; float h(float n) { return fract(sin(n) * 43758.5453); }
void main() { float i = float(gl_VertexID); vec3 B = vec3(26., 13., 26.), b = vec3(h(i * 1.13), h(i * 2.71), h(i * 3.37)) * B; vec3 v = vec3(.5 + .6 * h(i), -1.5 - h(i * 5.), .3); vec3 p = mod(b + v * uTime + vec3(sin(uTime + i), 0., cos(uTime * .8 + i)) * .3 - uEye, B) - B * .5; gl_Position = uVP * vec4(p, 1.); float d = max(gl_Position.w, .1); gl_PointSize = clamp(.022 * uPx / d, 1., 14.); vA = smoothstep(13., 6., d) * smoothstep(.8, 2.4, d); }`;
  const FLAKEF = `in float vA; out vec4 o; void main() { float d = length(gl_PointCoord * 2. - 1.); if (d > 1.) discard; o = vec4(vec3(.85, .9, 1.) * mix(1., .45, uNight), (1. - d) * vA * .85); }`;

  const mat = () => new Float32Array(16);
  /* A camera: a direction h (like the roads), pitch p and roll r, field of view fy (vertical) */
  function camera(h, p, r, fy, aspect, near = .12, far = 1400) {
    const f = [cos(h) * cos(p), sin(p), sin(h) * cos(p)], s0 = [-sin(h), 0, cos(h)], u0 = [-cos(h) * sin(p), cos(p), -sin(h) * sin(p)], cr = cos(r), sr = sin(r);
    const s = [0, 1, 2].map(i => s0[i] * cr + u0[i] * sr), u = [0, 1, 2].map(i => u0[i] * cr - s0[i] * sr), ky = 1 / tan(fy / 2), kx = ky / aspect, A = (far + near) / (near - far), B = 2 * far * near / (near - far), m = mat(), v = mat();
    for (let i = 0; i < 3; i++) { m[i * 4] = s[i] * kx; m[i * 4 + 1] = u[i] * ky; m[i * 4 + 2] = -f[i] * A; m[i * 4 + 3] = f[i]; } m[14] = B;
    /* the way back, for the sky: from the screen to a direction */
    for (let i = 0; i < 3; i++) { v[i] = s[i] / kx; v[4 + i] = u[i] / ky; v[12 + i] = f[i]; } v[15] = 1; v[8] = v[9] = v[10] = 0;
    return { vp: m, inv: v, f, s, u, h, tx: 1 / kx, ty: 1 / ky, near };
  }

  /* The drawing context with its programs and shared state */
  class Stage {
    constructor(canvas) {
      this.canvas = canvas; const gl = this.gl = canvas.getContext('webgl2', { antialias: true, stencil: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw Error('webgl2');
      const prog = (v, f, def = '') => { const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, COMMON.replace('es\n', 'es\n' + def) + src); gl.compileShader(s); gl.attachShader(p, s); return s; }); gl.linkProgram(p); return { p, parts, u: {} }; };
      this.P = { main: prog(VERT, FRAG), inst: prog(VERT, FRAG, '#define INST\n'), sky: prog(SKYV, SKYF), dot: prog(DOTV, DOTF), flake: prog(FLAKEV, FLAKEF) };
      this.env = {}; this.noise = this.makeNoise(); this.white = this.tex(1, 1, new Uint8Array([0, 0, 0, 255]));
      gl.enable(gl.DEPTH_TEST); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); this.dotBuf = gl.createBuffer(); this.dotVao = gl.createVertexArray(); gl.bindVertexArray(this.dotVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.dotBuf);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); this.empty = gl.createVertexArray();
    }
    /* Shaders compile in the background. Check them when they are needed. */
    ready() {
      const { gl } = this; for (const [k, q] of Object.entries(this.P)) { if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw Error(k + ': ' + q.parts.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(q.p)); const n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(q.p, i); q.u[a.name] = [gl.getUniformLocation(q.p, a.name), a.type]; } }
    }
    use(k) { const q = this.P[k]; if (this.cur !== q) { this.gl.useProgram(q.p); this.cur = q; } return q; }
    set(o) {
      const { gl } = this, U = this.cur.u; for (const k in o) { const u = U[k]; if (!u) continue; const v = o[k];
        switch (u[1]) { case gl.FLOAT: gl.uniform1f(u[0], v); break; case gl.FLOAT_VEC2: gl.uniform2fv(u[0], v); break; case gl.FLOAT_VEC3: gl.uniform3fv(u[0], v); break; case gl.FLOAT_VEC4: gl.uniform4fv(u[0], v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u[0], false, v); break; default: gl.uniform1i(u[0], v); } }
    }
    /* Sends the light, the camera and the textures to a program */
    begin(k, cam, extra) { this.use(k); this.set(this.env); this.set({ uVP: cam.vp, uInv: cam.inv, uEye: cam.eye, uFlat: 0, uLift: 0, uDim: 1, uAtlas: 0, uNoise: 1, uLampMap: 2, uMirror: 3, ...extra }); }
    bind(unit, t) { const { gl } = this; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); }
    tex(w, h, data, o = {}) {
      const { gl } = this, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); const F = o.r8 ? [gl.R8, gl.RED] : [gl.RGBA8, gl.RGBA];
      if (data && data.getContext) gl.texImage2D(gl.TEXTURE_2D, 0, F[0], F[1], gl.UNSIGNED_BYTE, data); else gl.texImage2D(gl.TEXTURE_2D, 0, F[0], w, h, 0, F[1], gl.UNSIGNED_BYTE, data);
      if (o.mip) { gl.generateMipmap(gl.TEXTURE_2D); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const W = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, W); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, W); return t;
    }
    /* Three kinds of soft noise that repeat without seams */
    makeNoise() {
      const n = 256, d = new Uint8Array(n * n * 4), r = rng(5); const layer = (ch, cells) => {
        const sum = new Float32Array(n * n); let amp = 1, tot = 0; for (const c of cells) { const g = Float32Array.from({ length: c * c }, r), k = c / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x * k, v = y * k, i = u | 0, j = v | 0, a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), i1 = (i + 1) % c, j1 = (j + 1) % c; sum[y * n + x] += amp * ((g[j * c + i] * (1 - s) + g[j * c + i1] * s) * (1 - t) + (g[j1 * c + i] * (1 - s) + g[j1 * c + i1] * s) * t); } tot += amp; amp *= .55; }
        let lo = 9, hi = -9; for (const q of sum) { lo = min(lo, q); hi = max(hi, q); } for (let i = 0; i < n * n; i++) d[i * 4 + ch] = (sum[i] - lo) / (hi - lo) * 255; };
      layer(0, [4, 8, 16, 32, 64]); layer(1, [32, 64, 128]); layer(2, [64, 128, 256]); for (let i = 3; i < d.length; i += 4) d[i] = 255; return this.tex(n, n, d, { mip: true, repeat: true });
    }
    /* Uploads a mesh. inst: Float32Array with eight numbers for each copy. */
    mesh(data, inst) {
      const { gl } = this, vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const a = (i, n, t, norm, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, STRIDE, o); }; a(0, 3, gl.FLOAT, false, 0); a(1, 3, gl.BYTE, true, 12); a(2, 4, gl.UNSIGNED_BYTE, true, 16); a(3, 2, gl.FLOAT, false, 20); gl.enableVertexAttribArray(4); gl.vertexAttribIPointer(4, 1, gl.UNSIGNED_BYTE, STRIDE, 15);
      const m = { vao, n: data.byteLength / STRIDE, buf }; if (inst) { m.inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.inst); gl.bufferData(gl.ARRAY_BUFFER, inst, gl.STATIC_DRAW); for (const i of [5, 6]) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); } } gl.bindVertexArray(null); return m;
    }
    /* Which copies to draw: count of them from number first */
    copies(m, first, count) { const { gl } = this; gl.bindBuffer(gl.ARRAY_BUFFER, m.inst); gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 32, first * 32); gl.vertexAttribPointer(6, 4, gl.FLOAT, false, 32, first * 32 + 16); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, count); }
    target(w, h) { const { gl } = this, t = this.tex(w, h, null), f = gl.createFramebuffer(), d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, w, h }; }
    sky(cam, o) { const { gl } = this; gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.empty); this.begin('sky', cam, o); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); }
    /* dots: Float32Array x, y, z, size, r, g, b, strength */
    dots(cam, d, n, px) { if (!n) return; const { gl } = this; gl.bindVertexArray(this.dotVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.dotBuf); gl.bufferData(gl.ARRAY_BUFFER, d.subarray(0, n * 8), gl.DYNAMIC_DRAW); this.begin('dot', cam, { uPx: px }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, n); gl.depthMask(true); gl.disable(gl.BLEND); }
    flakes(cam, n, px) { const { gl } = this; gl.bindVertexArray(this.empty); this.begin('flake', cam, { uPx: px }); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, n); gl.depthMask(true); gl.disable(gl.BLEND); }
  }
  /* A matrix that places something at x, y, z (already relative to the eye), turned h, with pitch and roll */
  const place = (x, y, z, h, pitch = 0, roll = 0, k = 1, out = mat()) => { const c = cos(h), s = sin(h), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll);
    out[0] = c * cp * k; out[1] = sp * k; out[2] = s * cp * k; out[4] = (-c * sp * cr + s * sr) * k; out[5] = cp * cr * k; out[6] = (-s * sp * cr - c * sr) * k; out[8] = (-s * cr - c * sp * sr) * k; out[9] = cp * sr * k; out[10] = (c * cr - s * sp * sr) * k; out[12] = x; out[13] = y; out[14] = z; out[15] = 1; return out; };

  Object.assign(KS, { M, Geo, Tiles, Stage, camera, place, STRIDE });
})();

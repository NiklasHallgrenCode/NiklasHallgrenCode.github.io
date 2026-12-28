// Reads a screenshot of the in-game "Collect every souvenir" achievement: finds the round icons, tells colored
// (collected) icons from gray ones, and matches each colored icon to a souvenir by comparing it with this page's icons.
// Everything runs in the browser; the screenshot is never uploaded.
window.MMShot = (() => {
  const P = {
    maxSide: 2400,   // larger screenshots are scaled down first
    bgTol: 22,       // how far (per channel) a pixel may be from the panel background and still count as background
    grid: 16,        // icons are compared at grid x grid pixels
    maskFrac: 0.9,   // compare only inside this share of the circle (the frame darkens the art's edge)
    chroma: 28,      // a pixel is "colored" when max(r,g,b) - min(r,g,b) is above this
    colorFrac: 0.1,  // an icon is collected when more than this share of its pixels is colored
    minScore: 0.5,   // weakest match still offered (a few icons are drawn smaller in the game and score about 0.6)
    sureScore: 0.75, // matches below this get a "check this" flag
    sureLead: 0.06,  // ...and so do matches that beat the next best souvenir by less than this
  };

  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ---- icon detection ----
  function backgroundOf(d, W, H) {
    const counts = new Map();
    const step = Math.max(1, Math.floor(Math.sqrt(W * H / 40000)));
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        const i = (y * W + x) * 4;
        const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3);
        counts.set(k, (counts.get(k) || 0) + 1);
      }
    }
    let best = 0, key = 0;
    for (const [k, n] of counts) if (n > best) { best = n; key = k; }
    return [((key >> 10) & 31) * 8 + 4, ((key >> 5) & 31) * 8 + 4, (key & 31) * 8 + 4];
  }

  function components(mask, W, H) {
    const seen = new Uint8Array(W * H);
    const stack = new Int32Array(W * H);
    const out = [];
    for (let start = 0; start < W * H; start++) {
      if (!mask[start] || seen[start]) continue;
      let top = 0, n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
      stack[top++] = start; seen[start] = 1;
      while (top) {
        const p = stack[--top];
        const x = p % W, y = (p - x) / W;
        n++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && mask[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack[top++] = p - 1; }
        if (x < W - 1 && mask[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack[top++] = p + 1; }
        if (y > 0 && mask[p - W] && !seen[p - W]) { seen[p - W] = 1; stack[top++] = p - W; }
        if (y < H - 1 && mask[p + W] && !seen[p + W]) { seen[p + W] = 1; stack[top++] = p + W; }
      }
      out.push({ x0, x1, y0, y1, n, w: x1 - x0 + 1, h: y1 - y0 + 1 });
    }
    return out;
  }

  const median = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[s.length >> 1] : 0; };

  function findIcons(src) {
    const scale = Math.min(1, P.maxSide / Math.max(src.width, src.height));
    const W = Math.round(src.width * scale), H = Math.round(src.height * scale);
    const c = canvas(W, H);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(src, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data;
    const bg = backgroundOf(d, W, H);
    const mask = new Uint8Array(W * H);
    for (let p = 0, i = 0; p < W * H; p++, i += 4) {
      mask[p] = Math.max(Math.abs(d[i] - bg[0]), Math.abs(d[i + 1] - bg[1]), Math.abs(d[i + 2] - bg[2])) > P.bgTol ? 1 : 0;
    }
    // Round icons: roughly square boxes, mostly filled, all about the same size.
    let blobs = components(mask, W, H).filter(b => b.w >= 14 && b.h >= 14 && b.w / b.h > 0.8 && b.w / b.h < 1.25 && b.n / (b.w * b.h) > 0.45);
    const size = median(blobs.map(b => Math.max(b.w, b.h)));
    blobs = blobs.filter(b => Math.max(b.w, b.h) > size * 0.8 && Math.max(b.w, b.h) < size * 1.25);
    // Dark icons can blend into the background and get missed, so rebuild the whole grid from the rows and columns
    // the found icons sit on, then keep every grid cell that isn't empty background.
    const cols = gridLines(blobs.map(b => (b.x0 + b.x1) / 2), size);
    const rows = gridLines(blobs.map(b => (b.y0 + b.y1) / 2), size);
    const shot = { canvas: c, ctx: g, data: d, W, H, bg, size, found: blobs.length, icons: [] };
    for (const y of rows) for (const x of cols) {
      const ic = { x, y, s: size };
      if (!isFlat(shot, ic)) shot.icons.push(ic);
    }
    return shot;
  }

  // Centres of the grid's rows (or columns): cluster the icon centres, then fill gaps that are whole multiples of the spacing.
  function gridLines(vals, size) {
    const groups = [];
    for (const v of [...vals].sort((a, b) => a - b)) {
      const last = groups[groups.length - 1];
      if (last && v - last.last < size * 0.4) { last.sum += v; last.n++; last.last = v; } else groups.push({ sum: v, n: 1, last: v });
    }
    const centres = groups.map(gr => gr.sum / gr.n);
    const gaps = centres.slice(1).map((v, i) => v - centres[i]);
    const pitch = median(gaps.filter(x => x > size * 0.9 && x < size * 2)) || size * 1.25;
    const out = centres.slice(0, 1);
    for (let i = 1; i < centres.length; i++) {
      const gap = centres[i] - centres[i - 1];
      const k = Math.round(gap / pitch);
      if (k >= 2 && Math.abs(gap - k * pitch) < pitch * 0.25) for (let j = 1; j < k; j++) out.push(centres[i - 1] + gap * j / k);
      out.push(centres[i]);
    }
    return out;
  }

  // Empty grid cells (after the last icon) are flat background.
  function isFlat(shot, ic) {
    const r = ic.s * 0.35, d = shot.data;
    let n = 0, sum = 0, sq = 0;
    for (let y = Math.round(ic.y - r); y <= ic.y + r; y += 2) {
      for (let x = Math.round(ic.x - r); x <= ic.x + r; x += 2) {
        if ((x - ic.x) ** 2 + (y - ic.y) ** 2 > r * r || x < 0 || y < 0 || x >= shot.W || y >= shot.H) continue;
        const i = (y * shot.W + x) * 4;
        const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
        n++; sum += l; sq += l * l;
      }
    }
    if (!n) return true;
    const mean = sum / n;
    return Math.sqrt(Math.max(0, sq / n - mean * mean)) < 5;
  }

  // ---- per-icon colour and descriptor ----
  function isColored(shot, ic) {
    const r = ic.s * 0.3;
    let n = 0, hit = 0;
    for (let y = Math.round(ic.y - r); y <= ic.y + r; y++) {
      for (let x = Math.round(ic.x - r); x <= ic.x + r; x++) {
        if ((x - ic.x) ** 2 + (y - ic.y) ** 2 > r * r || x < 0 || y < 0 || x >= shot.W || y >= shot.H) continue;
        const i = (y * shot.W + x) * 4;
        const d = shot.data;
        n++;
        if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > P.chroma) hit++;
      }
    }
    return { colored: n > 0 && hit / n > P.colorFrac, frac: n ? hit / n : 0 };
  }

  const N = () => P.grid;
  let circle = null;
  function circleMask() {
    const key = N() + ':' + P.maskFrac;
    if (circle && circle.key === key) return circle.m;
    const n = N(), r = n / 2, rr = (r * P.maskFrac - 0.25) ** 2;
    const m = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) m[y * n + x] = (x + 0.5 - r) ** 2 + (y + 0.5 - r) ** 2 <= rr ? 1 : 0;
    circle = { key, m };
    return m;
  }

  // RGB values inside the circle, centred and scaled to length 1, so the dot product of two is their correlation.
  function describe(src, sx, sy, sw, sh, luma = false) {
    const n = N();
    const c = canvas(n, n);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, sx, sy, sw, sh, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n).data;
    const m = circleMask();
    const v = [];
    for (let p = 0; p < n * n; p++) {
      if (!m[p]) continue;
      if (luma) v.push(0.3 * d[p * 4] + 0.59 * d[p * 4 + 1] + 0.11 * d[p * 4 + 2]);
      else v.push(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]);
    }
    const f = Float32Array.from(v);
    let mean = 0, norm = 0;
    for (const x of f) mean += x / f.length;
    for (let i = 0; i < f.length; i++) { f[i] -= mean; norm += f[i] * f[i]; }
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < f.length; i++) f[i] /= norm;
    return f;
  }
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

  // fit says where the art sits in an icon's box: centre offset and width, as shares of the box size.
  function iconDescriptor(shot, ic, fit, luma = false) {
    const side = ic.s * fit.scale;
    return describe(shot.canvas, ic.x + fit.dx * ic.s - side / 2, ic.y + fit.dy * ic.s - side / 2, side, side, luma);
  }

  // The frame around the art isn't symmetric, so the art is a few pixels off the box's centre, and being off by even
  // that much ruins the comparison. Find the offset and size at which a sample of the icons matches best.
  function calibrate(shot, refs) {
    const step = Math.max(1, shot.icons.length / 20);
    const sample = [];
    for (let i = 0; i < shot.icons.length; i += step) sample.push(shot.icons[Math.floor(i)]);
    let best = { dx: 0, dy: 0, scale: 0.76, mean: -1 };
    const tryFit = (dx, dy, scale) => {
      let sum = 0;
      for (const ic of sample) {
        const v = iconDescriptor(shot, ic, { dx, dy, scale }, true);
        let top = -1;
        for (const r of refs) if (r) top = Math.max(top, dot(v, r.g));
        sum += top;
      }
      if (sum / sample.length > best.mean) best = { dx, dy, scale, mean: sum / sample.length };
    };
    for (const scale of [0.68, 0.76, 0.84]) {
      for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) tryFit(dx * 0.04, dy * 0.04, scale);
    }
    for (const d of [0.02, 0.01]) {
      const c = best;
      for (const s of [-2, 0, 2]) for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) tryFit(c.dx + x * d, c.dy + y * d, c.scale + s * d);
    }
    return best;
  }

  function crop(shot, ic, px = 48) {
    const c = canvas(px, px);
    const side = ic.s * 1.02;
    c.getContext('2d').drawImage(shot.canvas, ic.x - side / 2, ic.y - side / 2, side, side, 0, 0, px, px);
    return c.toDataURL('image/png');
  }

  // ---- reference icons ----
  const refCache = new Map();
  async function refDescriptors(souvenirs) {
    const key = P.grid + ':' + P.maskFrac;
    if (refCache.has(key)) return refCache.get(key);
    const imgs = await Promise.all(souvenirs.map(s => new Promise(res => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = s.icon;
    })));
    const refs = souvenirs.map((s, k) => imgs[k] && {
      id: s.id,
      v: describe(imgs[k], 0, 0, imgs[k].naturalWidth, imgs[k].naturalHeight),
      g: describe(imgs[k], 0, 0, imgs[k].naturalWidth, imgs[k].naturalHeight, true),
    }).filter(Boolean);
    refCache.set(key, refs);
    return refs;
  }

  // ---- matching ----
  // Best souvenir for every icon by picture, each souvenir used once (strongest pairs first). The game's list is only
  // roughly alphabetical (Aiushtha's Pendant sits among the I's), so the order can't be used to find matches.
  function matchByPicture(scores) {
    const pairs = [];
    scores.forEach((row, i) => row.forEach((sc, k) => { if (sc >= P.minScore) pairs.push([sc, i, k]); }));
    pairs.sort((a, b) => b[0] - a[0]);
    const pick = new Array(scores.length).fill(-1), used = new Set();
    for (const [, i, k] of pairs) if (pick[i] < 0 && !used.has(k)) { pick[i] = k; used.add(k); }
    return pick;
  }

  // Two pairs of souvenirs share one picture. Guess which is which from the icons around them: collected and
  // uncollected souvenirs are each listed in roughly alphabetical order. Returns the icons that stay uncertain.
  function settleTwins(pick, colored, twins) {
    const unsure = new Set();
    const around = i => {
      const near = [];
      for (let j = i - 4; j <= i + 4; j++) if (pick[j] >= 0 && colored[j] === colored[i] && twins[pick[j]] < 0) near.push(pick[j]);
      return median(near);
    };
    twins.forEach((b, a) => {
      if (b < a) return; // no twin, or already handled
      const i = pick.indexOf(a), j = pick.indexOf(b);
      if (i >= 0 && j >= 0) {
        const p = around(i), q = around(j);
        if (Math.abs(p - b) + Math.abs(q - a) < Math.abs(p - a) + Math.abs(q - b)) { pick[i] = b; pick[j] = a; }
        if (colored[i] !== colored[j]) unsure.add(i).add(j); // both collected: the result is the same either way
      } else if (i >= 0 || j >= 0) {
        const one = i >= 0 ? i : j, p = around(one);
        pick[one] = Math.abs(p - a) <= Math.abs(p - b) ? a : b;
        unsure.add(one);
      }
    });
    return unsure;
  }

  // ---- whole screenshot ----
  async function read(blob, souvenirs) {
    const src = await createImageBitmap(blob);
    const shot = findIcons(src);
    if (!shot.icons.length) return { icons: 0, colored: 0, gray: 0, rows: [], unknown: 0, complete: false };
    const list = [...souvenirs].sort((a, b) => a.name.localeCompare(b.name, 'en'));
    const byId = Object.fromEntries((await refDescriptors(souvenirs)).map(r => [r.id, r]));
    const refs = list.map(s => byId[s.id]);
    const fit = calibrate(shot, refs);
    const colored = shot.icons.map(ic => isColored(shot, ic).colored);
    // Gray icons are matched too: a souvenir that one of them clearly shows isn't collected.
    const scores = shot.icons.map((ic, i) => {
      const v = iconDescriptor(shot, ic, fit, !colored[i]);
      return refs.map(r => (r ? dot(v, colored[i] ? r.v : r.g) : -1));
    });
    const pick = matchByPicture(scores);
    const twins = refs.map((r, k) => refs.findIndex((q, kk) => kk !== k && r && q && dot(r.v, q.v) > 0.98));
    const unsure = settleTwins(pick, colored, twins);

    const rows = [];
    shot.icons.forEach((ic, i) => {
      if (!colored[i]) return;
      const k = pick[i];
      const others = scores[i].map((sc, kk) => [sc, kk]).filter(([, kk]) => kk !== k).sort((a, b) => b[0] - a[0]);
      const rival = others.find(([, kk]) => k < 0 || kk !== twins[k]);
      const sc = k >= 0 ? scores[i][k] : null;
      rows.push({
        crop: crop(shot, ic), id: k >= 0 ? list[k].id : null, score: sc,
        check: k < 0 || sc < P.sureScore || sc - rival[0] < P.sureLead || unsure.has(i),
        alts: others.slice(0, 3).map(([, kk]) => list[kk].id),
      });
    });
    return {
      icons: shot.icons.length, colored: rows.length, gray: shot.icons.length - rows.length, rows, fit,
      unknown: rows.filter(r => !r.id).length, complete: shot.icons.length >= list.length - 4,
    };
  }

  return { P, read, findIcons, isColored, iconDescriptor, refDescriptors, calibrate, describe, dot, crop };
})();

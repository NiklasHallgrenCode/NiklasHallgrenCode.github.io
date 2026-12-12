// Reads a screenshot of the in-game "Collect every souvenir" achievement: finds the round icons, tells colored
// (collected) icons from gray ones, and matches each colored icon to a souvenir by comparing it with this page's icons.
// Everything runs in the browser; the screenshot is never uploaded.
window.MMShot = (() => {
  const P = {
    maxSide: 2400,   // larger screenshots are scaled down first
    bgTol: 22,       // how far (per channel) a pixel may be from the panel background and still count as background
    grid: 12,        // icons are compared at grid x grid pixels
    maskFrac: 0.9,   // compare only inside this share of the circle (the frame darkens the art's edge)
    perChannel: false, // normalise r, g and b separately
    artScale: 0.79,  // part of the icon's frame (by width) that holds the souvenir art
    chroma: 28,      // a pixel is "colored" when max(r,g,b) - min(r,g,b) is above this
    colorFrac: 0.1,  // an icon is collected when more than this share of its pixels is colored
    skipScore: 0.15, // value of calling an icon a souvenir this page doesn't list
    missScore: -0.1, // cost of a souvenir not appearing in the screenshot
    orderTrust: 0.42, // gray icons must match this well on average (skipped ones count as 0) to trust the alphabetical walk
    maxSkip: 0.15,   // ...and at most this share of them may be left unmatched
    checkOrdered: 0.35, // with the alphabetical walk, matches below this get a "check this" flag
    minScore: 0.5,   // picture-only matching: weakest match still offered
    sureScore: 0.65, // picture-only matching: matches below this get a "check this" flag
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
    const groups = P.perChannel && !luma ? [0, 1, 2] : [-1];
    let total = 0;
    for (const c of groups) {
      const pick = i => c < 0 || i % 3 === c;
      let mean = 0, cnt = 0;
      for (let i = 0; i < f.length; i++) if (pick(i)) { mean += f[i]; cnt++; }
      mean /= cnt || 1;
      let norm = 0;
      for (let i = 0; i < f.length; i++) if (pick(i)) { f[i] -= mean; norm += f[i] * f[i]; }
      norm = Math.sqrt(norm) || 1;
      for (let i = 0; i < f.length; i++) if (pick(i)) f[i] /= norm;
      total += 1;
    }
    for (let i = 0; i < f.length; i++) f[i] /= Math.sqrt(total);
    return f;
  }
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

  function iconDescriptor(shot, ic, luma = false) {
    const side = ic.s * P.artScale;
    return describe(shot.canvas, ic.x - side / 2, ic.y - side / 2, side, side, luma);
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
    const key = P.grid + ':' + P.maskFrac + ':' + P.perChannel;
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
  // The game lists collected souvenirs A to Z, then the rest A to Z. Walk the souvenirs alphabetically and give each
  // one to the next colored icon, the next gray icon, or neither, so that the pictures agree best overall. Icons left
  // over are souvenirs the game has and this page doesn't. This also tells apart souvenirs that share one icon.
  function alignByOrder(cs, gs, K) {
    const n = cs.length, m = gs.length, W = m + 1, L = (n + 1) * W;
    const SKIP = P.skipScore, MISS = P.missScore;
    let prev = new Float32Array(L), cur = new Float32Array(L);
    const how = new Uint8Array((K + 1) * L);
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const p = i * W + j;
      prev[p] = (i + j) * SKIP;
      how[p] = i ? 4 : j ? 5 : 0;
    }
    for (let k = 1; k <= K; k++) {
      const base = k * L;
      for (let i = 0; i <= n; i++) {
        for (let j = 0; j <= m; j++) {
          const p = i * W + j;
          let best = prev[p] + MISS, b = 1;
          if (i) { const v = prev[p - W] + cs[i - 1][k - 1]; if (v > best) { best = v; b = 2; } }
          if (j) { const v = prev[p - 1] + gs[j - 1][k - 1]; if (v > best) { best = v; b = 3; } }
          if (i) { const v = cur[p - W] + SKIP; if (v > best) { best = v; b = 4; } }
          if (j) { const v = cur[p - 1] + SKIP; if (v > best) { best = v; b = 5; } }
          cur[p] = best;
          how[base + p] = b;
        }
      }
      [prev, cur] = [cur, prev];
    }
    const colorPick = new Array(n).fill(-1), grayPick = new Array(m).fill(-1);
    let k = K, i = n, j = m;
    while (k > 0 || i > 0 || j > 0) {
      const b = how[k * L + i * W + j];
      if (b === 1) k--;
      else if (b === 2) { colorPick[i - 1] = k - 1; i--; k--; }
      else if (b === 3) { grayPick[j - 1] = k - 1; j--; k--; }
      else if (b === 4) i--;
      else j--;
    }
    return { colorPick, grayPick };
  }

  // Picture-only fallback: best match for every colored icon, each souvenir used once (strongest pairs first).
  function matchByPicture(cs, K) {
    const pairs = [];
    cs.forEach((row, i) => row.forEach((sc, k) => { if (sc >= P.minScore) pairs.push([sc, i, k]); }));
    pairs.sort((a, b) => b[0] - a[0]);
    const pick = new Array(cs.length).fill(-1), used = new Set();
    for (const [, i, k] of pairs) if (pick[i] < 0 && !used.has(k)) { pick[i] = k; used.add(k); }
    return pick;
  }

  // ---- whole screenshot ----
  async function read(blob, souvenirs) {
    const src = await createImageBitmap(blob);
    const shot = findIcons(src);
    if (!shot.icons.length) return { icons: 0, colored: 0, gray: 0, rows: [], unknown: 0, complete: false, mode: 'none', grayMean: 0 };
    const list = [...souvenirs].sort((a, b) => a.name.localeCompare(b.name, 'en'));
    const refAll = await refDescriptors(souvenirs);
    const byId = Object.fromEntries(refAll.map(r => [r.id, r]));
    const refs = list.map(s => byId[s.id]);
    const colored = [], gray = [];
    for (const ic of shot.icons) (isColored(shot, ic).colored ? colored : gray).push(ic);
    const score = (v, key) => refs.map(r => (r ? dot(v, r[key]) : -1));
    const cs = colored.map(ic => score(iconDescriptor(shot, ic), 'v'));
    const gs = gray.map(ic => score(iconDescriptor(shot, ic, true), 'g'));

    // Trust the alphabetical walk only when the icons line up with it (a game in another language sorts differently).
    // With enough gray icons, nearly all of them must find a good match; otherwise the colored icons must match about
    // as well in alphabetical order as they do on pictures alone.
    const walkable = (colored.length + 1) * (gray.length + 1) * (list.length + 1) < 2e7; // about 20 MB; the game's grid needs 1
    const { colorPick, grayPick } = walkable ? alignByOrder(cs, gs, list.length)
      : { colorPick: colored.map(() => -1), grayPick: gray.map(() => -1) };
    const picturePick = matchByPicture(cs, list.length);
    const grayMean = gray.length ? grayPick.reduce((a, k, j) => a + (k < 0 ? 0 : gs[j][k]), 0) / gray.length : 0;
    const graySkip = gray.length ? grayPick.filter(k => k < 0).length / gray.length : 1;
    const colorMean = pk => (pk.length ? pk.reduce((a, k, i) => a + (k < 0 ? 0 : cs[i][k]), 0) / pk.length : 0);
    const ordered = walkable && (gray.length >= 12
      ? grayMean >= P.orderTrust && graySkip <= P.maxSkip
      : colored.length > 0 && colorMean(colorPick) >= colorMean(picturePick) - 0.06);
    const pick = ordered ? colorPick : picturePick;
    // Souvenirs that share one icon on midwaymadness.org can only be told apart by the alphabetical walk.
    const twins = refs.map((r, k) => refs.findIndex((q, kk) => kk !== k && r && q && dot(r.v, q.v) > 0.98));
    // With the whole list in view the gray icons back up the colored ones; with part of it, be stricter.
    const complete = shot.icons.length >= list.length - 4;
    const checkBelow = ordered && complete ? P.checkOrdered : P.sureScore;

    const rows = colored.map((ic, i) => {
      const k = pick[i];
      // Other likely souvenirs for this icon: in order mode, those that fit alphabetically between its neighbours.
      let lo = -1, hi = list.length;
      if (ordered) {
        for (let a = i - 1; a >= 0; a--) if (pick[a] >= 0) { lo = pick[a]; break; }
        for (let a = i + 1; a < pick.length; a++) if (pick[a] >= 0) { hi = pick[a]; break; }
      }
      const alts = cs[i].map((sc, kk) => [sc, kk]).filter(([, kk]) => kk !== k && kk > lo && kk < hi)
        .sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, kk]) => list[kk].id);
      const sc = k >= 0 ? cs[i][k] : null;
      const twin = k >= 0 && !ordered && twins[k] >= 0 ? list[twins[k]].id : null;
      if (twin) { alts.unshift(twin); alts.splice(3); }
      return { crop: crop(shot, ic), id: k >= 0 ? list[k].id : null, score: sc, check: k < 0 || sc < checkBelow || !!twin, alts: [...new Set(alts)] };
    });
    return {
      icons: shot.icons.length, colored: colored.length, gray: gray.length, rows,
      unknown: rows.filter(r => !r.id).length, complete,
      mode: ordered ? 'order' : 'pictures', grayMean,
    };
  }

  return { P, read, findIcons, isColored, iconDescriptor, refDescriptors, describe, dot, crop, alignByOrder };
})();

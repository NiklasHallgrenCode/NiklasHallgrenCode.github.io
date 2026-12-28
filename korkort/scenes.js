/* Junctions seen from above, plus the other drawings used in lessons. Colours come from CSS variables (--sc-…) so they follow light and dark mode. */
(() => {
  const { SIGNS, svgKit } = window.KK;
  const { P, at, ink } = svgKit;
  const signSvg = new Map(SIGNS.map(s => [s.id, s.svg]));

  /* Everything is drawn as if it came from the south, then turned: S 0°, W 90°, N 180°, E 270°. */
  const TURN = { S: 0, W: 90, N: 180, E: 270 };
  const ORDER = ['S', 'W', 'N', 'E'];
  const C = 150, HALF = 40, LANE = 20;
  const rot = (x, y, deg, cx = C, cy = C) => {
    const a = deg * Math.PI / 180, dx = x - cx, dy = y - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)].map(v => +v.toFixed(1));
  };
  const placeSign = (id, x, y, size) => {
    const svg = signSvg.get(id); if (!svg) return '';
    const [w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
    const k = size / Math.max(w, h);
    return svg.replace('<svg ', `<svg x="${(x - w * k / 2).toFixed(1)}" y="${(y - h * k / 2).toFixed(1)}" width="${(w * k).toFixed(1)}" height="${(h * k).toFixed(1)}" `);
  };

  /* Vehicles, pointing up, centred on 0,0 */
  const VEH = {
    car: { len: 44, w: 23, draw: c => `<rect x="-11.500" y="-22" width="23" height="44" rx="7" fill="${c}" stroke="var(--sc-edge)" stroke-width="1.500"/><path d="M-8.500-10Q0-15 8.500-10L7.500-3.500H-7.500zM-7.500 12H7.500L8.300 16.500Q0 19-8.300 16.500z" fill="var(--sc-glass)"/>` },
    bus: { len: 74, w: 26, draw: c => `<rect x="-13" y="-37" width="26" height="74" rx="5" fill="${c}" stroke="var(--sc-edge)" stroke-width="1.500"/><path d="M-10-33H10V-25H-10z" fill="var(--sc-glass)"/>` },
    bike: { len: 26, w: 10, draw: c => `<path d="M0-14V14M-6-7H6" stroke="${c}" stroke-width="3.500" stroke-linecap="round"/><ellipse cx="0" cy="1" rx="6" ry="4.500" fill="${c}" stroke="var(--sc-edge)"/><circle cx="0" cy="-1" r="3.200" fill="var(--sc-edge)"/>` },
    ped: { len: 16, w: 16, draw: c => `<ellipse cx="0" cy="0" rx="8.500" ry="5" fill="${c}" stroke="var(--sc-edge)"/><circle cx="0" cy="0" r="3.600" fill="var(--sc-edge)"/>` },
    parked: { len: 44, w: 23, draw: () => '<rect x="-11.500" y="-22" width="23" height="44" rx="7" fill="var(--sc-parked)" stroke="var(--sc-edge)" stroke-width="1.500"/><path d="M-8.500-10Q0-15 8.500-10L7.500-3.500H-7.500z" fill="var(--sc-glass)"/>' }
  };
  const label = (x, y, t, me) => me
    ? `<g><rect x="${x - 15}" y="${y - 9}" width="30" height="18" rx="9" fill="var(--sc-me)"/><text x="${x}" y="${y + 4.500}" text-anchor="middle" class="sc-t" fill="var(--sc-me-ink)">You</text></g>`
    : `<g><circle cx="${x}" cy="${y}" r="10" fill="var(--sc-tag)"/><text x="${x}" y="${y + 4.500}" text-anchor="middle" class="sc-t" fill="var(--sc-tag-ink)">${t}</text></g>`;
  const colour = a => a.me ? 'var(--sc-me)' : a.k === 'bus' ? 'var(--sc-bus)' : 'var(--sc-other)';
  const arrowPath = (d, me, deg = 0, alt = false) => `<g${deg ? ` transform="rotate(${deg} ${C} ${C})"` : ''}><path d="${d}" fill="none" stroke="${me ? 'var(--sc-me)' : alt ? 'var(--sc-alt)' : 'var(--sc-path)'}" stroke-width="${alt ? 5 : 4}" stroke-dasharray="8 6" marker-end="url(#${me ? 'ME' : alt ? 'AL' : 'OT'})"/></g>`;
  const marker = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.600" markerHeight="3.600" orient="auto"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker>`;
  let uid = 0; // several scenes can be on the page at once, so ids must differ
  const wrap = (inner, title) => {
    const u = 'sc' + (++uid);
    return `<svg viewBox="0 0 300 300" role="img" aria-label="${title}"><defs>${marker(u + 'm', 'var(--sc-me)')}${marker(u + 'o', 'var(--sc-path)')}${marker(u + 'a', 'var(--sc-alt)')}<clipPath id="${u}c"><rect width="300" height="300" rx="10"/></clipPath></defs><g clip-path="url(#${u}c)"><rect width="300" height="300" fill="var(--sc-ground)"/>${inner.replaceAll('url(#ME)', `url(#${u}m)`).replaceAll('url(#OT)', `url(#${u}o)`).replaceAll('url(#AL)', `url(#${u}a)`)}</g></svg>`;
  };

  /* one arm of the junction, drawn from the south edge to the middle */
  const arm = (dir, kind, o) => {
    const h = kind === 'exit' ? 26 : HALF, y0 = 300;
    let g = `<rect x="${C - h}" y="${C - 1}" width="${2 * h}" height="${y0 - C + 1}" fill="var(${kind === 'exit' ? '--sc-exit' : '--sc-road'})"/>`;
    if (kind === 'exit') g += `<rect x="${C - HALF - 60}" y="${C + HALF}" width="${2 * HALF + 120}" height="15" fill="var(--sc-walk)"/>`;
    else {
      if (!o.plain) g += `<path d="M${C} ${C + HALF + 8}V300" stroke="var(--sc-line)" stroke-width="2.500" stroke-dasharray="12 9"/>`;
      if (o.yield) g += [4, 17, 30].map(x => `<path d="M${C + x - 1} ${C + HALF + 9}h9l-4.500-8z" transform="rotate(180 ${C + x + 3.500} ${C + HALF + 5})" fill="var(--sc-line)"/>`).join('');
      if (o.stop) g += `<rect x="${C + 2}" y="${C + HALF + 3}" width="${HALF - 4}" height="5" fill="var(--sc-line)"/>`;
      if (o.zebra) g += Array.from({ length: 7 }, (_, i) => `<rect x="${C - HALF + 3 + i * 11.500}" y="${C + HALF + 12}" width="6" height="22" fill="var(--sc-line)"/>`).join('');
      if (o.bikeX) g += Array.from({ length: 7 }, (_, i) => `<path d="M${C - HALF + 3 + i * 11.500} ${C + HALF + 10}h5v5h-5zM${C - HALF + 3 + i * 11.500} ${C + HALF + 27}h5v5h-5z" fill="var(--sc-line)"/>`).join('');
    }
    return `<g transform="rotate(${TURN[dir]} ${C} ${C})">${g}</g>`;
  };

  const junction = o => {
    const arms = o.arms, dirs = Object.keys(arms);
    const roads = dirs.filter(d => arms[d] === 'road'), through = roads.length < 4 && [['N', 'S'], ['E', 'W']].find(p => p.every(d => roads.includes(d)));
    let g = dirs.filter(d => arms[d] !== 'exit').map(d => arm(d, 'road', { yield: (o.signs?.[d] || []).includes('B1'), stop: (o.signs?.[d] || []).includes('B2'), zebra: (o.zebra || []).includes(d), bikeX: (o.bikeX || []).includes(d), plain: through && through.includes(d) })).join('');
    g = dirs.filter(d => arms[d] === 'exit').map(d => arm(d, 'exit', {})).join('') + g;
    if (through) g += `<path d="${through[0] === 'N' ? `M${C} 0V300` : `M0 ${C}H300`}" stroke="var(--sc-line)" stroke-width="2.500" stroke-dasharray="12 9"/>`;
    if (o.bikePath) g += `<rect x="${C + HALF + 6}" y="0" width="22" height="300" fill="var(--sc-bike)" opacity=".9"/>` + `<rect x="${C + HALF}" y="${C - HALF}" width="40" height="80" fill="var(--sc-road)"/>`;
    g += (o.after || '');
    const paths = [], cars = [], tags = [];
    for (const a of o.actors) {
      const k = VEH[a.k || 'car'], deg = TURN[a.at] ?? 0, gap = a.back ?? 12;
      if (a.xy) { // free placement: x, y, heading
        const [x, y, hd] = a.xy;
        cars.push(`<g transform="translate(${x} ${y}) rotate(${hd})">${k.draw(colour(a))}</g>`);
        if (a.d) paths.push(arrowPath(a.d, a.me, 0, true));
        if (a.id || a.me) tags.push(label(a.tag ? a.tag[0] : x, a.tag ? a.tag[1] : y, a.id, a.me));
        continue;
      }
      const y = C + HALF + gap + k.len / 2, x = C + (arms[a.at] === 'exit' ? 12 : LANE);
      const rel = (ORDER.indexOf(a.go) - ORDER.indexOf(a.at) + 4) % 4, top = y - k.len / 2 - 4;
      const d = rel === 2 ? `M${x} ${top}V${a.short ? C - 10 : 62}` : rel === 1 ? `M${x} ${top}V${C + 6}Q${x} ${C - LANE} ${C - 8} ${C - LANE}H66` : `M${x} ${top}V${C + HALF}Q${x} ${C + LANE} ${x + 20} ${C + LANE}H234`;
      paths.push(arrowPath(d, a.me, deg));
      const [cx, cy] = rot(x, y, deg);
      cars.push(`<g transform="translate(${cx} ${cy}) rotate(${deg})">${k.draw(colour(a))}</g>`);
      const [lx, ly] = rot(x, y + 6, deg); tags.push(label(lx, ly, a.id, a.me));
    }
    let signs = '';
    for (const [d, ids] of Object.entries(o.signs || {})) ids.forEach((id, i) => { const [sx, sy] = rot(C + HALF + 24, C + HALF + 24, TURN[d]); signs += placeSign(id, sx, sy + i * 32, id[0] === 'T' ? 30 : 34); });
    return wrap(g + paths.join('') + cars.join('') + tags.join('') + signs, o.title);
  };

  /* roundabout */
  const roundabout = o => {
    const ringR = 74, isl = 32;
    let g = ['S', 'W', 'N', 'E'].map(d => arm(d, 'road', { yield: false })).join('') + `<circle cx="${C}" cy="${C}" r="${ringR}" fill="var(--sc-road)"/><circle cx="${C}" cy="${C}" r="${isl}" fill="var(--sc-ground)" stroke="var(--sc-line)" stroke-width="2"/>`;
    g += ['S', 'W', 'N', 'E'].map(d => `<g transform="rotate(${TURN[d]} ${C} ${C})">${[4, 17, 30].map(x => `<path d="M${C + x} ${C + ringR + 1}h8l-4 8z" fill="var(--sc-line)"/>`).join('')}<path d="M${C} ${C + ringR + 4}V300" stroke="var(--sc-line)" stroke-width="2.500"/></g>`).join('');
    const mid = (ringR + isl) / 2;
    const you = `<g transform="translate(${C + LANE} ${C + ringR + 38})">${VEH.car.draw('var(--sc-me)')}</g>` + label(C + LANE, C + ringR + 44, '', true);
    const a0 = rot(C, C + mid, 62); // A is on the west side, on its way south
    const aCar = `<g transform="translate(${a0[0]} ${a0[1]}) rotate(152)">${VEH.car.draw('var(--sc-other)')}</g>` + label(a0[0], a0[1], 'A', false);
    const s0 = rot(C, C + mid, 32), s1 = rot(C, C + mid, -62);
    const pa = `M${s0[0]} ${s0[1]}A${mid} ${mid} 0 0 0 ${s1[0]} ${s1[1]}`;
    const py = `M${C + LANE} ${C + ringR + 12}V${C + ringR - 8}`;
    return wrap(g + arrowPath(pa, false) + arrowPath(py, true) + aCar + you + placeSign('B1', C + HALF + 22, C + ringR + 28, 34) + placeSign('D3', C + HALF + 22, C + ringR + 62, 30), o.title);
  };

  /* straight road with a parked car */
  const narrow = (side, title) => {
    const road = `<rect x="${C - 34}" y="0" width="68" height="300" fill="var(--sc-road)"/>`;
    const px = side === 'me' ? C + 21 : C - 21;
    const youX = C + 16, aX = C - 16;
    const pYou = side === 'me' ? `M${youX} 218V196Q${youX} 178 ${C - 12} 166V150` : `M${youX} 218V72`;
    const pA = side === 'me' ? `M${aX} 78V232` : `M${aX} 78V100Q${aX} 118 ${C + 10} 130V146`;
    return wrap(road + `<g transform="translate(${px} 150)">${VEH.parked.draw()}</g>` + arrowPath(pYou, true) + arrowPath(pA, false) +
      `<g transform="translate(${youX} 246)">${VEH.car.draw('var(--sc-me)')}</g><g transform="translate(${aX} 50) rotate(180)">${VEH.car.draw('var(--sc-other)')}</g>` + label(youX, 252, '', true) + label(aX, 46, 'A', false), title);
  };
  const busStop = title => {
    const road = `<rect x="${C - HALF}" y="0" width="80" height="300" fill="var(--sc-road)"/><path d="M${C + HALF} 40V62L${C + HALF + 26} 82V176L${C + HALF} 196V210H${C + HALF - 1}V40z" fill="var(--sc-road)"/><path d="M${C} 0V300" stroke="var(--sc-line)" stroke-width="2.500" stroke-dasharray="12 9"/>`;
    return wrap(road + arrowPath(`M${C + LANE} 226V176`, true) + arrowPath(`M${C + HALF + 12} 84Q${C + HALF + 10} 62 ${C + LANE} 48V24`, false) +
      `<g transform="translate(${C + LANE} 254)">${VEH.car.draw('var(--sc-me)')}</g><g transform="translate(${C + HALF + 12} 128)">${VEH.bus.draw('var(--sc-bus)')}<path d="M-13-33l-5-4M-13-29h-6M-13-25l-5 4" stroke="var(--sc-blink)" stroke-width="2.500" stroke-linecap="round"/></g>` +
      label(C + LANE, 260, '', true) + label(C + HALF + 12, 136, 'A', false) + placeSign('E22', C + HALF + 58, 88, 42) + placeSign('C31-50', C + HALF + 40, 250, 36), title);
  };
  signSvg.set('C31-50', signSvg.get('C31').replace('>70<', '>50<'));

  const X = { N: 'road', E: 'road', S: 'road', W: 'road' };
  const SCENES = {
    right1: { cap: 'No signs: A comes from your right, so A goes first.', svg: () => junction({ title: 'Crossroads without signs. You drive north, A comes from the right.', arms: X, actors: [{ at: 'S', go: 'N', me: 1 }, { at: 'E', go: 'W', id: 'A' }] }) },
    right2: { cap: 'You come from A’s right, so A waits.', svg: () => junction({ title: 'Crossroads without signs. You drive north, A comes from the left.', arms: X, actors: [{ at: 'S', go: 'N', me: 1 }, { at: 'W', go: 'E', id: 'A' }] }) },
    left: { cap: 'You turn left: oncoming A goes first.', svg: () => junction({ title: 'You turn left. A comes towards you and drives straight on.', arms: X, actors: [{ at: 'S', go: 'W', me: 1 }, { at: 'N', go: 'S', id: 'A' }] }) },
    exit: { cap: 'You drive out of a petrol station, over the pavement: everyone else goes first.', svg: () => junction({ title: 'You drive out from an exit. A comes along the road from the left.', arms: { W: 'road', E: 'road', S: 'exit' }, actors: [{ at: 'S', go: 'E', me: 1, back: 18 }, { at: 'W', go: 'E', id: 'A' }] }) },
    exit2: { cap: 'A comes out of a property and waits, although A comes from your right.', svg: () => junction({ title: 'You drive straight on. A comes out of a property on the right.', arms: { N: 'road', S: 'road', E: 'exit' }, actors: [{ at: 'S', go: 'N', me: 1 }, { at: 'E', go: 'S', id: 'A', back: 18 }] }) },
    three: { cap: 'B has nobody on the right and goes first. Then A, then you.', svg: () => junction({ title: 'Crossroads without signs. You come from the south, A from the east, B from the north.', arms: X, actors: [{ at: 'S', go: 'N', me: 1 }, { at: 'E', go: 'W', id: 'A' }, { at: 'N', go: 'S', id: 'B' }] }) },
    main: { cap: 'You are on the priority road: A waits.', svg: () => junction({ title: 'You drive on a priority road. A waits at a give-way sign on the right.', arms: X, signs: { S: ['B4'], E: ['B1'] }, actors: [{ at: 'S', go: 'N', me: 1 }, { at: 'E', go: 'W', id: 'A' }] }) },
    mainleft: { cap: 'A first, then you, then B.', svg: () => junction({ title: 'You turn left from a priority road. A comes towards you. B waits on the side road.', arms: X, signs: { S: ['B4'], E: ['B1'] }, actors: [{ at: 'S', go: 'W', me: 1 }, { at: 'N', go: 'S', id: 'A' }, { at: 'E', go: 'W', id: 'B' }] }) },
    bend: { cap: 'The thick line shows the priority road. A follows it and goes first.', svg: () => junction({ title: 'You come from the south on a road with a give-way sign. A follows the priority road from the north to the east.', arms: X, signs: { S: ['B1', 'T15x'] }, actors: [{ at: 'S', go: 'N', me: 1 }, { at: 'N', go: 'E', id: 'A' }] }) },
    tee: { cap: 'No signs: A comes from your right and goes first, also from a small street.', svg: () => junction({ title: 'T-junction without signs. You drive straight on, A comes from the side street on the right.', arms: { N: 'road', S: 'road', E: 'road' }, actors: [{ at: 'S', go: 'N', me: 1 }, { at: 'E', go: 'S', id: 'A' }] }) },
    round: { cap: 'A is already in the roundabout and goes first.', svg: () => roundabout({ title: 'You are about to enter a roundabout. A is already in it, coming from your left.' }) },
    bike: { cap: 'You turn across C’s path: let the cyclist pass.', svg: () => junction({ title: 'You turn right. Cyclist C rides straight on along the cycle path beside the road.', arms: { N: 'road', S: 'road', E: 'road' }, bikePath: 1, after: Array.from({ length: 6 }, (_, i) => `<path d="M${C + HALF + 4} ${C - HALF + 3 + i * 13}h5v5h-5zM${C + HALF + 25} ${C - HALF + 3 + i * 13}h5v5h-5z" fill="var(--sc-line)"/>`).join(''), actors: [{ at: 'S', go: 'E', me: 1 }, { k: 'bike', id: 'C', xy: [C + HALF + 17, 212, 0], tag: [C + HALF + 44, 214], d: `M${C + HALF + 17} 192V84` }] }) },
    ped: { cap: 'You turn: the pedestrian goes first.', svg: () => junction({ title: 'You turn right. A pedestrian crosses the road you are entering.', arms: X, zebra: ['E'], actors: [{ at: 'S', go: 'E', me: 1 }, { k: 'ped', id: 'P', xy: [C + HALF + 23, 98, 0], tag: [C + HALF + 48, 92], d: `M${C + HALF + 23} 110V196` }] }) },
    bus: { cap: 'The limit is 50 and the bus signals: let it out.', svg: () => busStop('The limit is 50. A bus in a bus bay ahead of you signals to pull out.') },
    narrow: { cap: 'The parked car is on your side: you wait.', svg: () => narrow('me', 'Narrow street with a parked car on your side. A comes towards you.') },
    narrow2: { cap: 'The parked car is on A’s side: A waits.', svg: () => narrow('a', 'Narrow street with a parked car on A’s side. A comes towards you.') }
  };
  /* extra plate for the bend scene: thick line from the north (top) to the east (right) */
  signSvg.set('T15x', `<svg viewBox="0 0 90 90" aria-hidden="true" focusable="false"><rect width="90" height="90" rx="5" fill="#e12d39"/><rect x="4" y="4" width="82" height="82" rx="3" fill="#ffd500"/><path d="M45 10V38Q45 45 52 45H81" fill="none" stroke="#101214" stroke-width="13"/><path d="M8 45H38M45 82V52" fill="none" stroke="#101214" stroke-width="5"/></svg>`);

  /* ---------- other drawings ---------- */
  const t = (x, y, s, o = '') => `<text x="${x}" y="${y}" class="fg-t" text-anchor="middle" ${o}>${s}</text>`;
  const dim = (x1, x2, y, s) => `<path d="M${x1} ${y - 5}V${y + 5}M${x2} ${y - 5}V${y + 5}M${x1} ${y}H${x2}" stroke="var(--bad)" stroke-width="2" fill="none"/>` + t((x1 + x2) / 2, y - 9, s, 'font-weight="700"');
  const block = (x, w) => `<rect x="${x}" y="50" width="${w}" height="30" fill="var(--bad)" opacity=".22"/><path d="M${x} 80h${w}" stroke="var(--bad)" stroke-width="4"/>`;
  const strip = (title, inner, w = 340) => `<svg viewBox="0 18 ${w} 100" role="img" aria-label="${title}"><rect y="20" width="${w}" height="60" fill="var(--sc-road)"/><path d="M0 50H${w}" stroke="var(--sc-line)" stroke-width="2" stroke-dasharray="12 9"/><rect y="80" width="${w}" height="12" fill="var(--sc-walk)"/>${inner}<path d="M12 65h34m-8-5 8 5-8 5" stroke="var(--sc-line)" stroke-width="2.500" fill="none"/></svg>`;
  const FIGS = {
    parking: () => `<div class="fig-grid">
      <figure>${strip('10 metres before a crossing', block(100, 146) + [206, 214, 222, 230, 238].map(x => `<rect x="${x}" y="22" width="4.500" height="56" fill="var(--sc-line)"/>`).join('') + dim(100, 204, 108, '10 m'))}<figcaption>Pedestrian or cycle crossing: on it and 10 m before</figcaption></figure>
      <figure>${strip('10 metres from a junction', `<rect x="150" y="80" width="60" height="38" fill="var(--sc-road)"/><rect x="150" y="50" width="60" height="30" fill="var(--bad)" opacity=".22"/>` + block(60, 90) + block(210, 90) + dim(60, 150, 108, '10 m') + dim(210, 300, 108, '10 m'))}<figcaption>Junction: in it and 10 m from the edge of the crossing road</figcaption></figure>
      <figure>${strip('20 metres before and 5 metres after a bus stop sign', block(50, 208) + `<path d="M216 80V62" stroke="var(--ink-2)" stroke-width="3"/>` + placeSign('E22', 216, 54, 34) + dim(50, 216, 108, '20 m') + dim(216, 258, 108, '5 m'))}<figcaption>Bus stop: 20 m before and 5 m after the sign</figcaption></figure>
      <figure>${strip('30 metres from a level crossing', block(20, 262) + `<path d="M284 20V92M300 20V92" stroke="var(--sc-line)" stroke-width="3"/>` + [26, 38, 50, 62, 74, 86].map(y => `<path d="M278 ${y}H306" stroke="var(--sc-line)" stroke-width="3" opacity=".6"/>`).join('') + dim(20, 280, 108, '30 m: no parking'))}<figcaption>Level crossing: no parking within 30 m, on either side</figcaption></figure></div>`,
    blind: () => `<figure class="fig-one"><svg viewBox="0 0 360 190" role="img" aria-label="Your car from above. The mirrors show the road behind, but not the areas diagonally behind you on both sides."><rect width="360" height="190" rx="8" fill="var(--sc-road)"/><path d="M0 63H360M0 127H360" stroke="var(--sc-line)" stroke-width="2" stroke-dasharray="14 10"/>
      <path d="M222 84 0 34V72L218 88zM222 106 0 156V118L218 102z" fill="var(--accent)" opacity=".34"/><path d="M196 95 0 78V112z" fill="var(--accent)" opacity=".5"/>
      <path d="M216 82V8H92Q98 44 146 66zM216 108V182H92Q98 146 146 124z" fill="var(--bad)" opacity=".45"/>
      <g transform="translate(216 95) rotate(90)">${VEH.car.draw('var(--sc-me)')}</g><g transform="translate(168 32) rotate(90)">${VEH.car.draw('var(--sc-other)')}</g>
      <text x="168" y="37" text-anchor="middle" class="sc-t" fill="var(--sc-tag-ink)">A</text><text x="272" y="99" class="fg-l">You</text><text x="60" y="100" class="fg-l" text-anchor="middle">mirrors</text><text x="236" y="36" class="fg-l">blind spot</text><text x="236" y="164" class="fg-l">blind spot</text></svg><figcaption>A is right beside you, and no mirror shows it. Only a look over the shoulder does.</figcaption></figure>`,
    lamps: () => {
      const I = {
        oil: '<path d="M8 30h26l12-8 4 4-9 10H20l-8 8H8zM18 26h14M25 26v-5M20 21h10"/><path d="M50 33q3 5 0 7-3-2 0-7z" fill="currentColor"/>',
        temp: '<path d="M30 10v24M30 16h7M30 22h7M30 28h7"/><circle cx="30" cy="37" r="4.500" fill="currentColor"/><path d="M10 40q5-4 10 0M40 40q5-4 10 0M10 47q5-4 10 0t10 0 10 0 10 0"/>',
        batt: '<path d="M10 20h40v24H10zM16 20v-5h8v5M36 20v-5h8v5M16 32h8M36 32h8M40 28v8"/>',
        brake: '<circle cx="30" cy="30" r="13"/><path d="M12 16a24 24 0 0 0 0 28M48 16a24 24 0 0 1 0 28M30 23v8"/><circle cx="30" cy="37" r="1.500" fill="currentColor"/>',
        bag: '<circle cx="22" cy="14" r="5"/><path d="M18 24l-2 18h14l8 8M20 22l22 20"/><circle cx="40" cy="28" r="9"/>',
        eng: '<path d="M14 24h8l5-5h10l5 5h4v7h4v-4h4v16h-4v-4h-4l-5 6H24l-6-6h-4v-6h-4M10 26v14M26 19v-5M20 14h14"/>',
        abs: '<circle cx="30" cy="30" r="15"/><path d="M11 15a24 24 0 0 0 0 30M49 15a24 24 0 0 1 0 30"/><text x="30" y="34.500" font-size="12" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none">ABS</text>',
        esc: '<path d="M18 30l3-9h18l3 9v8H18zM22 38v4M38 38v4M18 30h24"/><path d="M20 47q6-3 0-3M38 50q-8-3 0-6"/>',
        tyre: '<path d="M16 14q-8 16 2 30h24q10-14 2-30M20 44v4M27 44v4M33 44v4M40 44v4M30 20v11"/><circle cx="30" cy="37" r="1.500" fill="currentColor"/>',
        main: '<path d="M32 16q18 2 18 14T32 44q-4-14 0-28zM26 18H10M25 26H9M25 34H9M26 42H10"/>',
        dip: '<path d="M32 16q18 2 18 14T32 44q-4-14 0-28zM26 18l-15 5M25 26l-15 5M25 34l-15 5M26 42l-15 5"/>',
        fog: '<path d="M28 16q-18 2-18 14t18 14q4-14 0-28zM34 18h16M35 26h16M35 34h16M34 42h16M43 12q-4 9 0 18t0 18"/>'
      };
      const rows = [
        ['r', 'oil', 'Oil pressure', 'Oljetryck', 'Stop at once and switch off the engine'],
        ['r', 'temp', 'Engine too hot', 'Motortemperatur', 'Stop, switch off, let it cool. Don’t open the cap'],
        ['r', 'brake', 'Brakes', 'Bromsar', 'Parking brake on? If not: too little brake fluid or a fault. Don’t drive'],
        ['r', 'batt', 'No charging', 'Laddning', 'Drive to a workshop with as little power use as you can'],
        ['r', 'bag', 'Airbag', 'Krockkudde', 'It may not work. Book a workshop'],
        ['y', 'eng', 'Engine, exhaust', 'Motorlampa', 'Drive gently and book a workshop'],
        ['y', 'abs', 'ABS', 'Låsningsfria bromsar', 'The brakes work, but the wheels can lock'],
        ['y', 'esc', 'Stability control', 'Antisladd', 'Flashing: it is working now, the road is slippery'],
        ['y', 'tyre', 'Tyre pressure', 'Däcktryck', 'Check the tyres as soon as you can'],
        ['y', 'fog', 'Rear fog light', 'Dimbakljus', 'Turn it off when the view clears'],
        ['b', 'main', 'Main beam', 'Helljus', 'Dip it when you meet someone'],
        ['g', 'dip', 'Dipped beam', 'Halvljus', 'On, as it should be']
      ];
      return `<ul class="lamps">${rows.map(([c, i, en, sv, d]) => `<li><span class="lamp ${c}"><svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[i]}</svg></span><span><b>${en}</b> <i lang="sv">${sv}</i><br>${d}</span></li>`).join('')}</ul>`;
    }
  };

  Object.assign(window.KK, { SCENES, FIGS });
})();

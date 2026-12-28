/* Swedish road signs, markings and signals, drawn as SVG.
   Meanings follow vägmärkesförordningen (2007:90) as amended through SFS 2026:2156. The drawings are simplified. */
(() => {
  const Y = '#ffd500', R = '#e12d39', B = '#0063a6', G = '#00805f', K = '#101214', W = '#ffffff', N = '#9aa3a9', O = '#f59a1b', BR = '#7a4a21';

  /* ---------- drawing helpers ---------- */
  const box = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${inner}</svg>`;
  const at = (x, y, s, inner, r) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${inner}</g>`;
  const ink = (c, inner) => `<g color="${c}">${inner}</g>`;
  const f = (d, c, extra) => `<path d="${d}" fill="${c || 'currentColor'}"${extra ? ' ' + extra : ''}/>`;
  const cut = d => f(d, '', 'fill-rule="evenodd"');
  const s = (d, w, cap, c) => `<path d="${d}" fill="none" stroke="${c || 'currentColor'}" stroke-width="${w}" stroke-linecap="${cap || 'round'}" stroke-linejoin="${cap === 'butt' ? 'miter' : 'round'}"/>`;
  const o = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c || 'currentColor'}"/>`;
  const ring = (x, y, r, w, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c || 'currentColor'}" stroke-width="${w}"/>`;
  const rect = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c || 'currentColor'}"${r ? ` rx="${r}"` : ''}/>`;
  const txt = (x, y, size, str, c, extra) => `<text x="${x}" y="${y}" font-family="Overpass, 'Arial Narrow', Arial, sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" fill="${c || K}"${extra ? ' ' + extra : ''}>${str}</text>`;

  /* ---------- pictograms (each in its own small coordinate box) ---------- */
  const P = {
    walk: o(36, 8, 8) + f('M27 18h16q6 0 6 7l-3 30H27l-5-28q-1-9 5-9z') + s('M27 24 16 40l4 14', 6) + s('M46 24l9 14-4 12', 6) + s('M32 54 27 72 9 93', 9.5) + s('M41 54l8 18 11 22', 9.5) + s('M9 94l-6-3', 6) + s('M60 95l-6 2', 5),
    adult: o(20, 8, 8) + f('M9 18h22q6 0 7 7l3 28h-6l-4-20v66h-9V58h-4v41H9V33L5 53h-6l3-28q1-7 7-7z'),
    child: o(15, 6, 6) + f('M9 13h12l6 23H3z') + s('M9 16 0 27', 4) + s('M21 16l9 12', 4) + s('M11 35v13M19 35v13', 5.5, 'butt'),
    girl: o(36, 8, 8) + f('M28 17h15l9 35H20z') + s('M29 21 15 34 5 30', 5) + s('M43 21l12 13', 5) + s('M30 50 24 68 11 88', 7.5) + s('M43 50l3 20-6 22', 7.5) + s('M11 88l-5-3M40 92l-6 0', 5),
    boy: o(26, 6, 7) + f('M18 14h16l3 29H17z') + s('M19 18 5 30', 5) + s('M34 18l11 12 6-5', 5) + s('M21 42 12 58 1 72', 7) + s('M32 42l7 16 13 13', 7) + s('M1 72l-5-3M52 71l0 0', 5),
    bike: ring(20, 42, 17, 4.5) + ring(80, 42, 17, 4.5) + s('M80 42 64 18H34L20 42M52 42l12-24M52 42 34 18M80 42H52', 4.2) + s('M66 18l3-9M61 8h15M34 18l4-14-10-1', 4.4) + o(52, 42, 5),
    rider: o(55, 4, 8) + s('M66 41 58 20', 14) + s('M56 19 45 33 32 40', 6) + s('M66 46 49 55l3 24-8 1', 8),
    moto: ring(17, 54, 13, 6) + ring(81, 54, 13, 6) + f('M22 36 36 27l16 3 10 7 22-3 8 8-22 5-8 9H40L30 48z') + s('M17 54 32 25l8-2', 5) + o(38, 8, 8.5) + s('M62 32 47 19', 14) + s('M48 20 35 28', 6) + s('M62 34 47 40l6 14', 8),
    car: cut('M12 33 23 9q3-7 11-7h32q8 0 11 7l11 24q8 4 8 12v14H86v5q0 4-4 4h-5q-4 0-4-4v-5H27v5q0 4-4 4h-5q-4 0-4-4v-5H4V45q0-8 8-12zM24 30h52L68 12q-1-3-4-3H36q-3 0-4 3z'),
    carSide: cut('M1 29q0-9 9-11l17-3L40 3q2-2 5-2h22q4 0 6 2l12 12 8 2q6 2 6 10v6H1zM35 15h17V6h-7q-2 0-3 1zM57 15h19l-8-8q-1-1-3-1h-8z') + o(21, 34, 8.5) + o(78, 34, 8.5),
    truck: cut('M1 44V27l9-15q1-2 4-2h16v34zM8 27h16V15h-9z') + rect(33, 2, 66, 42) + o(15, 48, 8) + o(52, 48, 8) + o(84, 48, 8),
    trailer: rect(0, 6, 42, 32) + rect(56, 6, 44, 32) + rect(40, 30, 18, 4) + o(12, 42, 7) + o(31, 42, 7) + o(68, 42, 7) + o(88, 42, 7),
    bus: cut('M6 1h84q6 0 7 6l3 27q0 6-6 6H6q-6 0-6-6V7q0-6 6-6zM6 9v11h11V9zM22 9v11h12V9zM39 9v11h12V9zM56 9v11h12V9zM73 9v11h16l-1-11z') + o(22, 41, 8) + o(76, 41, 8),
    tractor: ring(72, 44, 14, 8) + o(72, 44, 4) + ring(22, 50, 8, 6) + f('M10 26h34v18H10z') + s('M46 44V6h34l4 24', 5, 'butt') + rect(44, 3, 42, 5) + s('M26 26V10', 4, 'butt') + f('M44 28h32v12H44z'),
    moose: f('M22 22q4-6 12-6 8-6 18-3 8 4 18 4 14 0 20 5 6 5 5 15l-8 5-22 2-22-1-12-5-8-9-9 1-8 6q-4 0-3-5l6-8z') + s('M20 21 13 6M20 21 5 13M21 20 24 3M22 20 34 6M21 20 0 20', 3.4) + s('M37 38 32 52 20 62M46 40l3 14-9 15M80 38l-7 12 9 16M88 34l6 14-4 16', 5.2) + s('M12 36l1 7', 3),
    worker: o(39, 8, 8) + s('M46 20 60 42', 17) + s('M57 46 48 64l-2 24', 8.5) + s('M63 44l6 20 1 24', 8.5) + s('M43 22 34 42l12 8', 6) + s('M52 40 16 66', 3.6) + f('M0 90q8-24 18-26 9 4 17 26z') + s('M34 89h62', 3, 'butt') + s('M46 88h-6M70 88h-6', 6),
    train: rect(14, 34, 50, 18) + cut('M60 18h28v34H60zM67 25v12h13V25z') + rect(56, 13, 36, 5) + f('M19 20h12l-3 15h-6z') + rect(42, 27, 9, 8, '', 3) + rect(6, 52, 84, 7) + o(20, 65, 7.5) + o(40, 65, 7.5) + o(60, 65, 7.5) + o(80, 65, 7.5) + s('M2 75h96', 3, 'butt') + o(28, 11, 5) + o(35, 4, 7) + o(45, -3, 9) + s('M8 58 2 68', 4),
    tram: cut('M4 26h92l4 20v9H0v-9zM9 32l-2 11h15V32zM27 32v11h13V32zM45 32v11h12V32zM62 32v11h13V32zM80 32v11h14l-2-11z') + rect(0, 53, 100, 7) + o(18, 64, 6) + o(33, 64, 6) + o(67, 64, 6) + o(82, 64, 6) + s('M50 26 28 13 50 1l22 12z', 4),
    plane: f('M0 32q0-4 8-5h28L62 0h12L60 28h18l10-9h11l-4 13 4 13H88l-10-9H60l14 28H62L36 37H8q-8-1-8-5z'),
    tunnel: cut('M12 46V26Q14 8 36 2h28q22 6 24 24v20H76V28q-2-14-18-16H42q-16 2-18 16v18z') + s('M26 14l8 9M74 14l-8 9M42 1v12M58 1v12M12 30h12M76 30h12', 2.2, 'butt', Y) + f('M28 46V30q2-13 22-13t22 13v16z') + rect(0, 50, 100, 5),
    fence: s('M12 14v52M27 14v52M42 14v52M57 14v52M72 14v52M87 14v52', 8, 'butt') + s('M4 26h91M4 54h91', 5, 'butt') + f('M8 14l4-6 4 6zM23 14l4-6 4 6zM38 14l4-6 4 6zM53 14l4-6 4 6zM68 14l4-6 4 6zM83 14l4-6 4 6z'),
    horse: o(52, 7, 6.5) + s('M52 19v22', 11, 'butt') + s('M50 22 38 35', 4.5) + s('M52 42l-6 16-5 3', 7) + f('M28 45q12 4 26 2 18-3 30 2 6 4 4 14l-5 9q-20 1-38-1-13-3-17-13z') + f('M30 63Q20 50 20 41l-9 8q-5 3-8-2l9-15q4-8 12-8l2-5 3 5q12 7 16 24z') + s('M87 51q10 6 7 24', 5) + s('M38 66l3 16-2 16M32 62 21 70l5 13', 5.8) + s('M80 66l-6 14 6 18M85 64l7 16-4 18', 6.2),
    skier: o(36, 8, 7.5) + s('M42 20 52 40', 13) + s('M53 44 40 54l6 20', 8) + s('M56 44l10 14-2 16', 8) + s('M40 22 26 36l10 6M36 42l52 14', 5) + s('M22 82 78 62M36 90l52-18', 4.5) + s('M22 82l-5-3', 4),
    wheelchair: o(40, 8, 8) + s('M41 18l2 28h24l13 26 9-4', 8) + s('M43 30h20', 6) + s('M34 38a24 24 0 1 0 30 36', 6.5),
    camera: `<g transform="rotate(-26 50 40)">${rect(22, 22, 64, 30)}${f('M22 28 8 24v26l14-4z')}</g>` + rect(52, 60, 9, 34),
    police: o(50, 11, 9.5) + f('M37 6q13-8 26 0l-2 5H39z') + f('M34 24h32q5 0 5 6v32H29V30q0-6 5-6z') + rect(33, 60, 15, 42) + rect(52, 60, 15, 42) + s('M35 26 64 56', 4, 'butt', W),
    road: s('M30 100 45 0M70 100 55 0', 3)
  };
  const adultChild = at(14, 0, 1, P.adult) + at(56, 49, 1.02, P.child) + s('M54 53l4 13', 4.5);
  const kids = at(0, 0, 1, P.girl) + at(56, 21, 1, P.boy);
  const cyclist = P.rider + at(0, 38, 1, P.bike);

  /* arrow along an arc, anticlockwise like Swedish roundabouts */
  const pt = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)].map(v => +v.toFixed(2));
  const arc = (cx, cy, r, a0, a1, w) => {
    const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1), [hx, hy] = pt(cx, cy, r + w * 1.05, a1), [gx, gy] = pt(cx, cy, r - w * 1.05, a1), [tx, ty] = pt(cx, cy, r * 1.02, a1 - (w * 1.75 / r) * 57.3);
    return s(`M${x0} ${y0}A${r} ${r} 0 0 0 ${x1} ${y1}`, w, 'butt') + f(`M${hx} ${hy}L${tx} ${ty}L${gx} ${gy}z`);
  };
  const circ3 = (cx, cy, r, w) => arc(cx, cy, r, 60, -10, w) + arc(cx, cy, r, -60, -130, w) + arc(cx, cy, r, 180, 110, w);
  const arrow = (x, y, len, w, r) => at(x, y, 1, f(`M${-len / 2} ${-w / 2}H${len / 2 - w * 1.7}V${-w * 1.45}L${len / 2} 0 ${len / 2 - w * 1.7} ${w * 1.45}V${w / 2}H${-len / 2}z`), r);

  /* ---------- sign shapes ---------- */
  const tri = (inner, c) => box(114, 101, `<path d="M57 12.2 102.4 90.8H11.6z" fill="${Y}" stroke="${R}" stroke-width="20" stroke-linejoin="round" paint-order="stroke"/>` + ink(c || K, inner));
  const slash = s('M21 21 79 79', 8, 'butt', R);
  const proh = (inner, noSlash) => box(100, 100, o(50, 50, 49.5, R) + o(50, 50, 38.5, Y) + ink(K, inner) + (noSlash ? '' : slash));
  const endC = inner => box(100, 100, o(50, 50, 49.5, Y) + ink(N, inner) + s('M13 77 73 17M19 82 79 22M25 86 84 27M32 90 88 34', 2.8, 'butt', K));
  const park = inner => o(50, 50, 49.5, R) + o(50, 50, 38.5, B) + inner;
  const mand = inner => box(100, 100, o(50, 50, 49.5, B) + ring(50, 50, 47, 2, W) + ink(W, inner));
  const panel = (w, h, c, inner, border, r) => box(w, h, rect(0, 0, w, h, c, r || 5) + `<rect x="2.6" y="2.6" width="${w - 5.2}" height="${h - 5.2}" rx="3.4" fill="none" stroke="${border || W}" stroke-width="1.8"/>` + ink(W, inner));
  const zone = (w, h, inner) => box(w, h, rect(0, 0, w, h, B, 5) + rect(3, 3, w - 6, h - 6, W, 3) + rect(13, 13, w - 26, h - 26, B) + ink(W, inner));
  const plate = (w, h, inner, c, b) => box(w, h, rect(0, 0, w, h, b || K, 5) + rect(b === R ? 4 : 2.5, b === R ? 4 : 2.5, w - (b === R ? 8 : 5), h - (b === R ? 8 : 5), c || W, 3) + inner);
  const bplate = (w, h, inner) => panel(w, h, B, inner);
  const ends = (w, h) => s(`M${w * .1} ${h * .92} ${w * .92} ${h * .08}`, 6, 'butt', R);
  const road = (inner, w, h) => box(w || 120, h || 72, rect(0, 0, w || 120, h || 72, '#2b3136', 4) + ink(W, inner));
  const lamp = (lit, sym) => box(44, 104, rect(0, 0, 44, 104, K, 6) + [[R, 18], [Y, 52], [G, 86]].map(([c, y], i) => o(22, y, 13, lit.includes(i) ? (c === G ? '#12b886' : c) : '#2a3036') + ring(22, y, 13, 1.2, '#5b646b')).join('') + (sym || ''));

  const SIGNS = [];
  const add = (id, g, sv, en, note, svg) => SIGNS.push({ id, g, sv, en, note, svg });

  /* ---------- A: warning ---------- */
  add('A1', 'A', 'Varning för farlig kurva', 'Dangerous bend', 'One sharp bend, in the direction of the arrow. Brake before the bend, not in it.', tri(s('M73 87V74Q72 57 53 52', 11, 'butt') + f('M57 41 41 50 51 64z')));
  add('A2', 'A', 'Varning för flera farliga kurvor', 'Several dangerous bends', 'Two or more bends in a row. The bottom of the arrow shows which way the first one goes.', tri(s('M72 88V58L50 74V45', 11, 'butt') + f('M41 48 50 35l9 13z')));
  add('A3', 'A', 'Varning för nedförslutning', 'Steep downhill', 'Change to a low gear before the slope and let the engine brake. Brakes that are used the whole way down overheat and fade.', tri(f('M33.5 53 102.4 90.8H11.6z') + txt(0, 0, 20, '10%', K, 'transform="translate(63 59) rotate(29)"')));
  add('A4', 'A', 'Varning för stigning', 'Steep uphill', 'Expect slow vehicles ahead, and wheelspin in winter.', tri(f('M80.5 53 102.4 90.8H11.6z') + txt(0, 0, 20, '10%', K, 'transform="translate(51 59) rotate(-29)"')));
  add('A5', 'A', 'Varning för avsmalnande väg', 'Road narrows', 'The road gets narrower on one or both sides. Be ready to give way to oncoming traffic.', tri(s('M41 88V75l8.500-13V43M73 88V75l-8.500-13V43', 8.5, 'butt')));
  add('A6', 'A', 'Varning för bro', 'Opening bridge', 'A bridge that can open. Be ready to stop for signals and barriers.', tri(s('M33 68 61 40', 8, 'butt') + f('M20 87 28 71h9l3 6q5-4 9 0 5 4 9 0 5-4 9 0 4 3 9 0l4-6h9l8 16z')));
  add('A7', 'A', 'Varning för kaj', 'Quay or ferry berth', 'The road ends at the water.', tri(f('M12 90.800 34 52h15v38.800z') + at(46, 34, .36, P.carSide, 28) + s('M50 73q6-5 12 0 6 5 12 0 6-5 12 0l5 2M50 83q6-5 12 0 6 5 12 0 6-5 12 0 5 4 10 2', 3.4, 'butt')));
  add('A8', 'A', 'Varning för ojämn väg', 'Uneven road', 'Bumps or potholes. Slow down.', tri(f('M22 87v-9h6c7 0 6-13 13-13s8 13 16 13 9-13 16-13 6 13 13 13h6v9z')));
  add('A9', 'A', 'Varning för farthinder', 'Speed bump', 'A speed bump or raised crossing ahead.', tri(f('M27 84v-9h10q20-18 40 0h10v9z')));
  add('A10', 'A', 'Varning för slirig väg', 'Slippery road', 'The road may be more slippery than it looks, for example when wet. Slow down and steer gently.', tri(at(42, 40, .31, P.car, 14) + s('M30 73c15 0 16 3 5 6-9 3-5 7 7 7M50 71c16 2 38 4 38 9 0 4-10 2-15 4', 4)));
  add('A11', 'A', 'Varning för stenskott', 'Loose chippings', 'Stones can fly up. Keep a longer distance and lower your speed.', tri(cut('M34 51h10l5 13h4v17H17l10-17zM37 54.5 32 64h12.500l-3.500-9.500z') + o(46, 81, 6) + s('M52 80 62 58M54 82l14-13M55 85l22-5', 2.8) + f('M60 47l8 1 3 6-6 5-7-5zM69 59l8 1 2 6-7 3-5-5zM81 72l6 1 1 5-5 2-4-4z') + s('M14 88h86', 3, 'butt')));
  add('A12', 'A', 'Varning för stenras', 'Falling rocks', 'Rocks may fall or already lie on the road.', tri(f('M62 88 64 72l6-14 3-16 27 46z') + f('M60 40l8-1 4 7-5 7-9-3zM48 62l8-1 5 6-4 8-9-1-3-6zM29 80l7-3 6 4-1 7H28z') + s('M14 89h86', 3, 'butt')));
  add('A13', 'A', 'Varning för övergångsställe', 'Pedestrian crossing ahead', 'Look for people near the crossing and lift off the accelerator early.', tri(f('M25 77h11l-4 9H21zM43 77h10l-2 9H40zM61 77h10l3 9H64zM79 77h10l4 9H82z') + at(39, 27, .57, P.walk)));
  add('A14', 'A', 'Varning för gående', 'Pedestrians on the road', 'People walk along or across the road here, often without a pavement.', tri(at(33, 29, .56, adultChild)));
  add('A15', 'A', 'Varning för barn', 'Children', 'Near a school, playground or similar. Children act on impulse, so keep the speed low and be ready to stop.', tri(at(28, 34, .56, kids)));
  add('A16', 'A', 'Varning för cyklande och mopedförare', 'Cyclists and moped riders', 'Cyclists or moped riders cross or join the road here.', tri(at(29, 31, .56, cyclist)));
  add('A17', 'A', 'Varning för skidåkare', 'Skiers crossing', 'A ski track crosses the road.', tri(at(28, 35, .56, P.skier)));
  add('A18', 'A', 'Varning för ridande', 'Horse riders', 'Pass horses slowly, with a wide gap and no sudden noise.', tri(at(30, 31, .57, P.horse)));
  add('A19', 'A', 'Varning för djur', 'Animals', 'A stretch where animals often cross. The symbol shows which kind. Most dangerous at dawn and dusk.', tri(at(32, 50, .54, P.moose)));
  add('A20', 'A', 'Varning för vägarbete', 'Roadworks', 'People and machines at work. Follow the temporary signs and slow down.', tri(at(28, 34, .58, P.worker)));
  add('A21', 'A', 'Slut på sträcka med vägarbete', 'End of roadworks', 'The stretch with roadworks ends here.', box(120, 88, rect(0, 0, 120, 88, Y) + ink(K, at(20, 5, .86, P.worker)) + s('M2 2 118 86', 13, 'butt', K)));
  add('A22', 'A', 'Varning för flerfärgssignal', 'Traffic lights ahead', 'Be ready to stop, also when the light is green and has been green for a while.', tri(o(57, 36, 9, R) + ring(57, 36, 9, 2.4) + ring(57, 57, 9, 2.4) + o(57, 78, 9, '#00906b') + ring(57, 78, 9, 2.4)));
  add('A23', 'A', 'Varning för lågt flygande flygplan', 'Low-flying aircraft', 'Do not let sudden noise from above surprise you.', tri(at(32, 47, .5, P.plane)));
  add('A24', 'A', 'Varning för sidvind', 'Crosswind', 'Strong gusts from the side. Hold the wheel firmly, slow down, and take extra care with a trailer or roof box.', tri(f('M27 66 70 48v18L29 78z') + s('M39 61l3 13M51 56l4 14M62 51l4 15', 5, 'butt', Y) + s('M80 88 78 56 70 49', 4.5)));
  add('A25', 'A', 'Varning för mötande trafik', 'Two-way traffic', 'Oncoming traffic from here on, for example where a one-way road or dual carriageway ends.', tri(arrow(44, 67, 40, 7, 90) + arrow(70, 67, 40, 7, -90)));
  add('A26', 'A', 'Varning för tunnel', 'Tunnel', 'Take off sunglasses, keep your distance and note where the emergency exits are.', tri(at(28, 47, .58, P.tunnel)));
  add('A27', 'A', 'Varning för svag vägkant eller hög körbanekant', 'Soft verge or high edge', 'The edge may not carry the car, or there is a drop beside the asphalt. Stay on the carriageway. If a wheel goes over: slow down first, then steer back gently.', tri(rect(26, 74, 33, 10) + at(48, 41, .31, P.car, 17) + [62, 68, 74, 80, 86].map((x, i) => o(x, 77 + (i % 2) * 4, 2.6)).join('') + o(65, 82, 2.4) + o(77, 82, 2.4) + o(90, 82, 2.2)));
  add('A28', 'A', 'Varning för vägkorsning', 'Junction', 'Junction where the right-hand rule (högerregeln) applies: give way to traffic from the right.', tri(s('M41 51 73 83M73 51 41 83', 12.5, 'butt')));
  add('A29', 'A', 'Varning för vägkorsning där trafikanter på anslutande väg har väjningsplikt eller stopplikt', 'Junction where side roads give way', 'Traffic from the side roads must give way to you. Still check that they do.', tri(f('M48 86V45l9-12 9 12v41z') + s('M36 61h42', 6.5, 'butt')));
  add('A30', 'A', 'Varning för cirkulationsplats', 'Roundabout ahead', 'Slow down, choose a lane, and be ready to give way to traffic already in the roundabout.', tri(circ3(57, 65, 18, 8)));
  add('A31', 'A', 'Varning för långsamtgående fordon', 'Slow vehicles', 'Tractors and other slow vehicles use this road. The gap closes much faster than you expect.', tri(at(22, 52, .52, P.tractor) + rect(68, 60, 21, 17) + o(75, 81, 4.6) + o(85, 81, 4.6)));
  add('A34', 'A', 'Varning för kö', 'Queue', 'Risk of queues. Slow down early and use the hazard lights to warn those behind if the traffic stops suddenly.', tri(at(29, 46, .24, P.car) + at(43, 52, .24, P.car) + at(57, 61, .25, P.car)));
  add('A35', 'A', 'Varning för järnvägskorsning med bommar', 'Level crossing with barriers (new symbol)', 'New symbol from 5 January 2027. The old one with a gate means the same and is replaced little by little until 2041, so learn both.', tri(s('M17 80h82M20 72h72', 2.6, 'butt') + s('M23 85l9-17M32 85l9-17M41 85l9-17M50 85l9-17M59 85l9-17M68 85l9-17M86 85l7-14', 3.2, 'butt') + s('M37 56 80 66', 5, 'butt') + s('M78 58v29', 5, 'butt') + s('M76 62l9 3', 4, 'butt')));
  add('A35b', 'A', 'Varning för järnvägskorsning med bommar (äldre)', 'Level crossing with barriers (old symbol)', 'The gate is the old picture of a barrier. Still valid on the signs that have not been replaced.', tri(at(29, 40, .57, P.fence)));
  add('A36', 'A', 'Varning för järnvägskorsning utan bommar', 'Level crossing without barriers', 'No barriers will stop you. Slow down, look and listen both ways, and be able to stop before the track.', tri(at(28, 40, .58, P.train)));
  add('A37', 'A', 'Varning för korsning med spårväg', 'Tram crossing', 'Trams cross here. As a rule you must give way to trams.', tri(at(29, 45, .56, P.tram)));
  add('A38', 'A', 'Avstånd till plankorsning', 'Distance to level crossing', 'Three, two and one stripes: the posts divide the distance from the warning sign to the crossing into thirds.', box(120, 100, [3, 2, 1].map((n, i) => rect(4 + i * 40, 4, 32, 92, Y) + Array.from({ length: n }, (_, k) => f(`M${8 + i * 40} ${28 + k * 26}l24-13v11l-24 13z`, R)).join('')).join('')));
  add('A39', 'A', 'Kryssmärke', 'Crossbuck', 'Stands right before the crossing, whether there is one track or several. Wait here for the train.', box(120, 80, rect(53, 2, 6, 76, N) + rect(61, 2, 6, 76, N) + [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => `<g transform="translate(60 40) scale(${a} ${b})">${f('M6 3 50 27l-4 8L2 11z', R) + f('M2 11 46 35l-4 7L-2 18z', Y)}</g>`).join('') + f('M48 40 54 29h12l6 11-6 11H54z', N)));
  add('A40', 'A', 'Varning för annan fara', 'Other danger', 'A danger with no symbol of its own. A plate below explains what it is.', tri(s('M57 41v36', 12.5)));
  add('A41', 'A', 'Varning för olycka', 'Accident', 'There has been an accident ahead. Slow down and expect people on the road.', tri(at(75, 48, .42, P.car, 101)));

  /* ---------- B: priority ---------- */
  const walkTri = inner => panel(100, 100, B, f('M50 9 93 84H7z', W) + ink(K, inner));
  add('B1', 'B', 'Väjningsplikt', 'Give way', 'You must give way to traffic on the crossing road. Show it early by slowing down or stopping. You only have to stop if someone is coming.', box(114, 101, `<path d="M57 88.800 11.600 10.200h90.800z" fill="${Y}" stroke="${R}" stroke-width="20" stroke-linejoin="round" paint-order="stroke"/>`));
  add('B2', 'B', 'Stopplikt', 'Stop', 'Always stop completely at the stop line, or just before the crossing road if there is no line. Then give way.', box(100, 100, f('M29.300 0h41.400L100 29.300v41.400L70.700 100H29.300L0 70.700V29.300z', W) + f('M30.600 3h38.800L97 30.600v38.800L69.400 97H30.600L3 69.400V30.600z', R) + txt(50, 61, 31, 'STOP', W, 'textLength="78" lengthAdjust="spacingAndGlyphs"')));
  add('B3', 'B', 'Övergångsställe', 'Pedestrian crossing', 'At a crossing without signals you must give way to anyone on it or about to step onto it.', walkTri(f('M18 73h12l-5 10H12zM36 73h11l-3 10H32zM54 73h10l3 10H56zM71 73h11l6 10H76z') + at(32, 17, .62, P.walk)));
  add('B4', 'B', 'Huvudled', 'Priority road', 'Traffic from side roads must give way to you, until sign B5. Parking is not allowed on a huvudled.', box(100, 100, f('M50 0 100 50 50 100 0 50z', K) + f('M50 3 97 50 50 97 3 50z', W) + f('M50 14 86 50 50 86 14 50z', Y)));
  add('B5', 'B', 'Huvudled upphör', 'End of priority road', 'From here you no longer have priority. Without other signs the right-hand rule applies.', box(100, 100, f('M50 0 100 50 50 100 0 50z', K) + f('M50 3 97 50 50 97 3 50z', W) + f('M50 14 86 50 50 86 14 50z', Y) + s('M23.500 76.500 76.500 23.500', 13, 'butt', K)));
  add('B6', 'B', 'Väjningsplikt mot mötande trafik', 'Give way to oncoming traffic', 'Narrow passage: you wait. The red arrow is you.', proh(arrow(37, 50, 50, 9, 90) + ink(R, arrow(64, 50, 50, 9, -90)), true));
  add('B7', 'B', 'Mötande trafik har väjningsplikt', 'Oncoming traffic gives way', 'Narrow passage: they wait for you. The red arrow is the one who has to wait.', panel(100, 100, B, ink(R, arrow(32, 50, 64, 11, 90)) + arrow(69, 50, 64, 11, -90)));
  add('B8', 'B', 'Cykelöverfart', 'Cycle crossing with priority', 'You must give way to cyclists and moped class II riders on the crossing or about to enter it. Do not confuse it with a plain cykelpassage, which has markings only.', walkTri(f('M17 74h9l-4 8h-9zM34 74h9l-2 8h-9zM52 74h9l2 8h-9zM70 74h9l4 8h-9z') + at(26, 24, .48, cyclist)));

  /* ---------- C: prohibition ---------- */
  add('C1', 'C', 'Förbud mot infart med fordon', 'No entry', 'You may not drive in from this direction. Traffic can still come out towards you.', box(100, 100, o(50, 50, 49.5, R) + rect(5, 40, 90, 20, Y, 3)));
  add('C2', 'C', 'Förbud mot trafik med fordon', 'No vehicles', 'No vehicles in either direction. C1 only closes one direction.', box(100, 100, o(50, 50, 49.5, R) + o(50, 50, 31, Y)));
  add('C3', 'C', 'Förbud mot trafik med annat motordrivet fordon än moped klass II', 'No motor vehicles except moped class II', 'No cars, motorcycles or moped class I. Cyclists and moped class II may pass.', proh(at(47, 16, .3, P.car) + at(24, 52, .38, P.moto)));
  add('C4', 'C', 'Förbud mot trafik med motordrivet fordon med fler än två hjul', 'No motor vehicles with more than two wheels', 'Cars are banned, motorcycles and mopeds on two wheels are not.', proh(at(27, 32, .46, P.car)));
  add('C5', 'C', 'Förbud mot trafik med motorcykel och moped klass I', 'No motorcycles or moped class I', 'Cars and moped class II may pass.', proh(at(22, 27, .58, P.moto)));
  add('C6', 'C', 'Förbud mot trafik med motordrivet fordon med tillkopplad släpvagn', 'No vehicles towing a trailer', 'A släpkärra (the common single-axle trailer behind a car) is still allowed unless a plate says otherwise.', proh(at(20, 36, .6, P.trailer)));
  add('C7', 'C', 'Förbud mot trafik med tung lastbil', 'No heavy lorries', 'Heavy lorry = total weight over 3.5 tonnes. A light lorry may pass.', proh(at(21, 33, .58, P.truck)));
  add('C10', 'C', 'Förbud mot trafik med cykel och moped klass II', 'No cycles or moped class II', 'Often placed on fast roads where cyclists have a path of their own.', proh(at(22, 33, .56, P.bike)));
  add('C15', 'C', 'Förbud mot gångtrafik', 'No pedestrians', 'Walking is banned. Look for another route on foot.', proh(at(32, 20, .6, P.walk)));
  add('C16', 'C', 'Begränsad fordonsbredd', 'Maximum width', 'Vehicles or loads wider than the figure may not pass. Remember your mirrors and load.', proh(txt(50, 54, 23, '2,2') + txt(50, 73, 17, 'm') + f('M12 42v16l12-8zM88 42v16l-12-8z'), true));
  add('C17', 'C', 'Begränsad fordonshöjd', 'Maximum height', 'Used where the clearance is below 4.5 metres. Think of roof boxes and bikes on the roof.', proh(txt(43, 59, 25, '3,5') + txt(72, 59, 16, 'm') + f('M40 13h20l-10 13zM40 87h20L50 74z'), true));
  add('C18', 'C', 'Begränsad fordonslängd', 'Maximum length', 'The whole vehicle or combination, including the load.', proh(at(33, 20, .34, P.truck) + txt(50, 63, 16, '20') + txt(50, 84, 11, 'm') + f('M20 71l10-6v4h40v-4l10 6-10 6v-4H30v4z'), true));
  add('C19', 'C', 'Minsta avstånd', 'Minimum distance', 'Keep at least this distance to the vehicle ahead, for example in tunnels.', proh(txt(50, 38, 21, '50') + txt(50, 56, 14, 'm') + at(13, 45, .27, P.carSide) + at(60, 45, .27, P.carSide) + f('M34 72l9-6v4h14v-4l9 6-9 6v-4H43v4z'), true));
  add('C20', 'C', 'Begränsad bruttovikt på fordon', 'Maximum gross weight', 'Bruttovikt is what the vehicle weighs right now, with its load.', proh(txt(50, 59, 25, '12 t'), true));
  add('C25', 'C', 'Förbud mot sväng i korsning', 'No turning', 'No turning in the direction of the arrow. It applies in the junction where it stands.', proh(s('M65 74V44q0-5-5-5H40', 9, 'butt') + f('M43 26v26L22 39z')));
  add('C26', 'C', 'Förbud mot U-sväng', 'No U-turn', 'Turning left is still allowed.', proh(s('M65 74V43q0-14-14-14T37 43v14', 9, 'butt') + f('M24 55h26L37 75z')));
  add('C27', 'C', 'Förbud mot omkörning', 'No overtaking', 'You may not overtake motor vehicles until sign C28. You may still overtake two-wheelers.', proh(ink(R, at(17, 38, .31, P.car)) + at(52, 38, .31, P.car) + s('M20 60h60', 2, 'butt'), true));
  add('C28', 'C', 'Slut på förbud mot omkörning', 'End of overtaking ban', 'Overtaking is allowed again where it is safe.', endC(at(17, 38, .31, P.car) + at(52, 38, .31, P.car)));
  add('C31', 'C', 'Hastighetsbegränsning', 'Speed limit', 'The highest speed allowed, until a new limit or a sign that ends it. It is a maximum, not a target.', proh(txt(50, 65, 43, '70'), true));
  add('C32', 'C', 'Tillfällig hastighetsbegränsning upphör', 'End of temporary speed limit', 'The temporary limit, for example at roadworks, ends. The limit that applied before it is back.', endC(txt(50, 65, 43, '50', N)));
  add('C33', 'C', 'Stopp vid tull', 'Stop, customs', 'Compulsory stop at customs.', proh(txt(50, 42, 17, 'TULL') + rect(16, 46, 68, 8, K, 4) + txt(50, 70, 14, 'TOLD'), true));
  add('C34', 'C', 'Stopp av angiven anledning', 'Stop for the stated reason', 'You must stop for the reason written under the bar. With SIGNAL: stop here when the traffic light is red.', proh(txt(50, 42, 15, 'STOPP') + rect(16, 46, 68, 8, K, 4) + txt(50, 68, 12, 'SIGNAL'), true));
  add('C35', 'C', 'Förbud mot att parkera fordon', 'No parking', 'You may stop to let people on or off and to load or unload. It applies on this side of the road, up to the next junction or a new sign. One line = no parking.', box(100, 100, park('') + slash));
  add('C36', 'C', 'Förbud mot att parkera fordon på dag med udda datum', 'No parking on odd dates', 'One bar = I = odd dates.', box(100, 100, park(rect(46.5, 28, 7, 44, W)) + slash));
  add('C37', 'C', 'Förbud mot att parkera fordon på dag med jämnt datum', 'No parking on even dates', 'Two bars = II = even dates.', box(100, 100, park(rect(38, 27, 7, 46, W) + rect(55, 27, 7, 46, W)) + slash));
  add('C38', 'C', 'Datumparkering', 'Alternate-date parking', 'On even dates you may not park on the side with even house numbers, on odd dates not on the side with odd numbers.', box(100, 100, park(rect(26, 52, 7, 22, W) + rect(38, 52, 7, 22, W) + rect(61, 26, 7, 22, W)) + slash));
  add('C39', 'C', 'Förbud mot att stanna och parkera fordon', 'No stopping or parking', 'You may only stop for traffic reasons or to avoid danger. Two lines = no stopping either.', box(100, 100, park('') + slash + s('M79 21 21 79', 8, 'butt', R)));
  add('C40', 'C', 'Ändamålsplats', 'Place reserved for a purpose', 'Only for the purpose on the sign. Lastplats means loading or unloading heavy or bulky goods.', box(76, 112, rect(0, 0, 76, 112, R, 6) + rect(4, 4, 68, 104, Y, 3) + txt(38, 28, 18, 'Last-') + txt(38, 48, 18, 'plats') + at(20, 62, .36, park('') + slash + s('M79 21 21 79', 8, 'butt', R))));
  add('C42', 'C', 'Vändplats', 'Turning area', 'A place to turn round. No parking, or no stopping at all if that symbol is on the sign.', box(76, 112, rect(0, 0, 76, 112, R, 6) + rect(4, 4, 68, 104, Y, 3) + txt(38, 28, 18, 'Vänd-') + txt(38, 48, 18, 'plats') + at(20, 62, .36, park('') + slash)));
  add('C44', 'C', 'Förbud mot trafik med annat motordrivet fordon med dubbdäck än moped klass II', 'No studded tyres', 'Found on some city streets with dirty air.', proh(ring(50, 45, 18, 11) + [10, 32, 54, 76, 98, 120, 142, 164].map(a => { const [x, y] = pt(50, 45, 23, a), [u, v] = pt(50, 45, 30, a); return s(`M${x} ${y}L${u} ${v}`, 3.200, 'butt'); }).join('') + s('M27 78h46', 3, 'butt')));

  /* ---------- D: mandatory ---------- */
  add('D1', 'D', 'Påbjuden körriktning', 'Compulsory direction', 'You must drive in the direction of the arrow.', mand(arrow(50, 50, 70, 9, 180)));
  add('D2', 'D', 'Påbjuden körbana', 'Compulsory lane or side', 'Pass on the side the arrow points to, for example at a traffic island.', mand(arrow(50, 50, 72, 9, 45)));
  add('D3', 'D', 'Cirkulationsplats', 'Roundabout', 'Drive anticlockwise. Used together with the give-way sign: yield to everyone already in the roundabout.', mand(circ3(50, 50, 24, 9)));
  add('D4', 'D', 'Påbjuden cykelbana', 'Cycle path', 'For cycles and moped class II. Not for cars.', mand(at(20, 32, .6, P.bike)));
  add('D5', 'D', 'Påbjuden gångbana', 'Footpath', 'For pedestrians.', mand(at(21, 13, .7, adultChild)));
  add('D6', 'D', 'Påbjuden gång- och cykelbana', 'Shared path', 'Pedestrians and cyclists share the path.', mand(at(35, 14, .36, adultChild) + at(32, 57, .37, P.bike)));
  add('D7', 'D', 'Påbjudna gång- och cykelbanor', 'Divided path', 'Pedestrians and cyclists each have their own side.', mand(rect(48.8, 4, 2.4, 92) + at(13, 31, .37, adultChild) + at(55, 41, .35, P.bike)));
  add('D10', 'D', 'Påbjudet körfält eller körbana för fordon i linjetrafik m.fl.', 'Bus lane', 'For buses in regular service. A plate or road marking shows if others, such as taxis, may use it. You may not drive in it, and stopping is banned.', mand(at(16, 32, .68, P.bus)));
  add('D11', 'D', 'Slut på påbjuden bana, körfält, väg eller led', 'End of the compulsory lane or path', 'What the sign showed ends here.', box(100, 100, o(50, 50, 49.5, B) + ring(50, 50, 47, 2, W) + ink(W, at(16, 32, .68, P.bus)) + s('M18 82 82 18', 7, 'butt', R)));

  /* ---------- E: information ---------- */
  const mway = f('M18 93h15l3-46h-8zM57 93H42l-3-46h8zM31 36h5.300L36.900 8H34zM44 36h-5.300L38.100 8H41z') + f('M5 41h12l4-4h33l4 4h12v3.500H5z');
  add('E1', 'E', 'Motorväg', 'Motorway', 'Motorway rules start: no U-turns, no reversing, no stopping outside marked places. The limit is 110 unless signs say otherwise.', panel(75, 100, G, mway));
  add('E2', 'E', 'Motorväg upphör', 'End of motorway', 'Motorway rules end. Check your speed: you are "speed-blind" after a long stretch.', panel(75, 100, G, mway + ends(75, 100)));
  add('E3', 'E', 'Motortrafikled', 'Expressway', 'Same driving rules as a motorway, but there may be oncoming traffic with no barrier in between.', panel(75, 100, G, at(7, 30, .61, P.car)));
  add('E4', 'E', 'Motortrafikled upphör', 'End of expressway', 'Expressway rules end. Expect junctions, cyclists and slow vehicles again, and check your speed.', panel(75, 100, G, at(7, 30, .61, P.car) + ends(75, 100)));
  const city = f('M8 40V30l8-5 9 5v-5h5l6-20 6 20v5h5l7-3 6 3v-6h9v6h6l6-6h9v16z', K);
  add('E5', 'E', 'Tättbebyggt område', 'Built-up area', 'Base speed limit 50 from here unless signs say otherwise. Expect pedestrians, cyclists and junctions.', plate(100, 48, city));
  add('E6', 'E', 'Tättbebyggt område upphör', 'End of built-up area', 'Base speed limit 70 from here unless signs say otherwise.', plate(100, 48, city + s('M5 43 95 5', 3.6, 'butt', R)));
  add('E7', 'E', 'Gågata', 'Pedestrian street', 'Walking pace, give way to pedestrians. Motor vehicles may only cross it, or drive on it for deliveries, residents, hotel guests, people who are ill or disabled. No parking except in marked places.', zone(100, 100, at(24, 19, .62, adultChild)));
  add('E9', 'E', 'Gångfartsområde', 'Walking-speed area', 'Walking pace, give way to pedestrians, and park only in marked places. Everyone may drive here. When you leave you must give way to all traffic.', box(120, 86, rect(0, 0, 120, 86, B, 5) + rect(3, 3, 114, 80, W, 3) + rect(12, 12, 96, 62, B) + ink(W, at(21, 34, .32, P.walk) + at(48, 24, .2, P.car) + at(58, 44, .3, P.boy) + s('M66 70 84 44', 2) + cut('M82 34 94 24l12 10v32H82zM88 38v7h12v-7zM88 50v16h6V50z'))));
  add('E11', 'E', 'Rekommenderad lägre hastighet', 'Recommended lower speed', 'Advice, not a limit: the street is built for this speed.', zone(100, 100, txt(50, 34, 14, 'max', W) + txt(50, 62, 30, '30', W) + txt(50, 79, 13, 'km/tim', W)));
  add('E13', 'E', 'Rekommenderad högsta hastighet', 'Recommended maximum speed', 'A variable sign: right now something, such as a queue or ice, makes a higher speed unsuitable. It is always lower than the speed limit.', panel(100, 100, K, txt(50, 66, 44, '50', W)));
  add('E15', 'E', 'Sammanvävning', 'Merging', 'Two lanes become one. Nobody has priority: adjust to each other and merge like a zip.', box(74, 108, rect(0, 0, 74, 108, K, 6) + rect(3.5, 3.5, 67, 101, W, 4) + s('M17 94Q35 78 35 52V42M57 94Q39 78 39 52V42', 13, 'butt', R) + f('M20 46h34L37 14z', R)));
  add('E16', 'E', 'Enkelriktad trafik', 'One-way traffic', 'Everyone drives in the direction of the arrow. You may stop and park on either side unless signs forbid it.', panel(110, 42, B, arrow(55, 21, 78, 7, 0)));
  add('E17', 'E', 'Återvändsväg', 'Dead end', 'You cannot drive through.', panel(80, 100, B, rect(35, 32, 10, 54) + rect(23, 16, 34, 16, W) + rect(24.500, 17.500, 31, 13, R)));
  add('E18', 'E', 'Mötesplats', 'Passing place', 'A wider spot on a narrow road where vehicles can meet. No parking.', panel(100, 100, B, txt(50, 77, 76, 'M', W)));
  add('E19', 'E', 'Parkering', 'Parking', 'Parking allowed, for at most 24 hours on weekdays unless plates say otherwise. Read every plate below the sign.', panel(100, 100, B, txt(52, 78, 78, 'P', W)));
  add('E20', 'E', 'Områdesmärke', 'Zone sign', 'The rule in the symbol applies in the whole zone, on every street, until the end-of-zone sign.', box(100, 100, rect(0, 0, 100, 100, R, 6) + rect(4, 4, 92, 92, Y, 3) + at(18, 18, .64, park('') + slash)));
  add('E21', 'E', 'Slut på område', 'End of zone', 'The zone rule ends.', box(100, 100, rect(0, 0, 100, 100, N, 4) + rect(1.500, 1.500, 97, 97, W, 3) + ring(50, 50, 27, 8, N) + s('M31 31 69 69', 6, 'butt', N) + s('M5 95 80 5M13 95 88 5M21 95 96 5M29 95 98 13', 3, 'butt', K)));
  add('E22', 'E', 'Busshållplats', 'Bus stop', 'No stopping or parking from 20 m before to 5 m after the sign, unless markings show another length. You may let people on or off if you do not hinder the buses.', panel(110, 56, B, at(24, 14, .62, P.bus)));
  add('E24', 'E', 'Automatisk trafikövervakning', 'Speed cameras', 'Automatic speed cameras on this stretch.', panel(100, 100, B, at(4, 4, .92, P.camera)));
  add('E25', 'E', 'Betalväg', 'Toll road', 'A toll or congestion charge applies. Cameras register the plate, so you do not stop.', panel(100, 100, K, f('M10 92 42 14h16l32 78z', K) + s('M12 92 43 14M88 92 57 14', 2.400, 'butt') + s('M50 16v14M50 38v12', 3, 'butt') + f('M92 40 62 52q-12 2-14 8 6 4 16 0l-10 8q2 5 8 4l30-10z') + o(46, 70, 11, Y) + ring(46, 70, 11, 2, K) + o(62, 62, 11, Y) + ring(62, 62, 11, 2, K)));
  add('E26', 'E', 'Tunnel', 'Tunnel', 'The figure is the length of the tunnel. Inside, the sign is repeated every kilometre with the length that is left.', panel(80, 100, B, rect(10, 9, 60, 46, W) + ink(K, at(15, 14, .5, P.tunnel)) + txt(40, 81, 17, '2,0 km', W)));
  add('E27', 'E', 'Nöduppställningsplats', 'Emergency bay', 'Only for breakdowns and emergencies.', panel(80, 100, B, f('M8 4h14v92H8z') + s('M31 20v64', 2.600, 'butt', K) + f('M31 12h9l25 16v44L40 88h-9z') + s('M34 16v68', 2.600, 'butt', K) + ['S', 'O', 'S'].map((c, i) => txt(53, 41 + i * 14, 13, c, K)).join('')));
  add('E31', 'E', 'Miljözon', 'Environmental zone', 'Class 1: heavy vehicles. Class 2: cars must meet Euro 5 (petrol) or Euro 6 (diesel). Class 3: electric, fuel-cell and gas vehicles only.', box(76, 112, rect(0, 0, 76, 112, R, 6) + rect(4, 4, 68, 104, Y, 3) + txt(38, 23, 12.500, 'MILJÖZON') + o(38, 56, 25, R) + o(38, 56, 19.500, Y) + ink(K, at(29, 48, .25, P.car) + o(25, 61, 4.500) + o(29, 65, 3)) + s('M23.500 41.500 52.500 70.500', 4.500, 'butt', R) + txt(38, 98, 13, 'KLASS 2')));
  add('E33', 'E', 'Cykelgata', 'Cycle street', 'At most 30 km/h, and you adapt to the speed of the cyclists. You must give way when you drive in. Parking only in marked places.', zone(100, 100, at(18, 19, .26, P.car) + at(25, 46, .52, P.bike)));
  add('E35', 'E', 'Kör genom bommen', 'Drive through the barrier', 'New sign from 5 January 2027, on the back of level-crossing barriers. If you are trapped between lowered barriers: drive on through. They are made to break.', panel(130, 52, G, f('M42 47l6-8-10-1 9-7-9-5 11-3-10-8 15-1 2-9 12 6 11-6 8 7 24-1-16 9 9 6-10 3 13 8-16 1 3 9z') + ink(G, at(56, 16, .33, P.car)) + `<g transform="translate(4 32) rotate(-12)">${rect(0, -4, 12, 7, R)}${rect(12, -4, 5, 7, R)}${rect(17, -4, 18, 7, Y)}${rect(35, -4, 14, 7, R)}</g>` + `<g transform="translate(88 18) rotate(32)">${rect(0, -4, 11, 7, R)}${rect(11, -4, 13, 7, Y)}${rect(24, -4, 14, 7, R)}</g>` + rect(15, 22, 6, 24, N, 2)));

  /* ---------- F: direction signs (colour code) ---------- */
  const dir = (c, t, name, b) => box(124, 40, f('M4 1h96l22 19-22 19H4q-3 0-3-3V4q0-3 3-3z', b || t) + f('M5 3.500h94l19.500 16.500L99 36.500H5q-1.500 0-1.500-1.500V5q0-1.500 1.500-1.500z', c) + txt(52, 27, 17, name, t, 'letter-spacing=".4"') + s('M107 13l6 7-6 7', 3, '', t));
  add('F-blue', 'F', 'Blå vägvisare', 'Blue: ordinary public roads', 'Direction signs along and to ordinary public roads.', dir(B, W, 'KIRUNA'));
  add('F-green', 'F', 'Grön vägvisare', 'Green: motorway or expressway', 'Direction signs along and to a motorway or motortrafikled.', dir(G, W, 'MALMÖ'));
  add('F-white', 'F', 'Vit vägvisare', 'White: local places', 'Local destinations in town, and facilities such as a sports hall.', dir(W, K, 'CENTRUM'));
  add('F-yellow', 'F', 'Gul vägvisare med röd bård', 'Yellow with red border: private road', 'Direction signs along and to a private road (enskild väg). The owner decides about traffic there.', dir(Y, K, 'Ekbacken', R));
  add('F-brown', 'F', 'Brun vägvisare', 'Brown: tourist sights', 'Places of interest to tourists.', dir(BR, W, 'Slottet'));
  add('F-orange', 'F', 'Orange vägvisare', 'Orange: temporary diversion', 'Follow orange signs when the ordinary road is closed.', dir(O, K, 'LUND'));

  /* ---------- T: extra plates ---------- */
  add('T1', 'T', 'Vägsträckas längd', 'Length of the stretch', 'How long the danger or rule goes on. Here: 0 to 1.2 km from the sign.', plate(110, 44, txt(55, 30, 20, '0–1,2 km')));
  add('T2', 'T', 'Avstånd', 'Distance', 'How far it is to the place the main sign is about.', plate(90, 38, txt(45, 27, 21, '100 m')));
  add('T3', 'T', 'Avstånd till stopplikt', 'Distance to stop sign', 'Placed under a give-way sign to tell you that a stop sign is coming.', plate(100, 58, txt(50, 28, 19, 'STOPP') + txt(50, 48, 19, '200 m'), Y, R));
  add('T6', 'T', 'Tidsangivelse', 'Times', 'Black: weekdays, except the day before a Sunday or holiday. Black in brackets: the day before a Sunday or holiday, usually Saturday. Red: Sundays and holidays.', plate(100, 74, txt(50, 25, 19, '8–17') + txt(50, 45, 19, '(8–14)') + txt(50, 65, 19, '8–13', R)));
  add('T7', 'T', 'Rörelsehindrade', 'Disabled permit holders', 'Used under a P sign: the space is for people with a disabled parking permit.', panel(90, 90, B, at(9, 9, .76, P.wheelchair)));
  add('T8', 'T', 'Symboltavla', 'Symbol plate', 'The sign above only applies to the kind of vehicle or road user shown.', plate(110, 56, ink(K, at(28, 12, .56, P.truck))));
  add('T11', 'T', 'Utsträckning', 'Extent', 'Two arrows: the rule applies on both sides of the sign. One arrow left or right: it applies that way. Arrow down: it ends here.', plate(110, 48, ink(K, f('M12 24 30 10v8h20v12H30v8zM98 24 80 10v8H60v12h20v8z'))));
  add('T12', 'T', 'Riktning', 'Direction', 'Shows where the place is.', panel(90, 90, B, s('M27 78V38h24', 10, 'butt') + f('M48 18v40l27-20z')));
  add('T13', 'T', 'Flervägsväjning', 'All-way give way', 'Everyone coming to the junction must give way. Whoever gets there first and shows it clearly usually goes first. Agree by eye contact.', plate(110, 52, txt(55, 23, 16, 'Flervägs-') + txt(55, 42, 16, 'väjning'), Y, R));
  add('T14', 'T', 'Flervägsstopp', 'All-way stop', 'Every road into the junction has a stop sign. In practice you drive off in the order you stopped.', box(110, 52, rect(0, 0, 110, 52, R, 5) + `<rect x="2.6" y="2.6" width="104.8" height="46.800" rx="3.4" fill="none" stroke="${W}" stroke-width="1.6"/>` + txt(55, 24, 16, 'Flervägs-', W) + txt(55, 42, 16, 'stopp', W)));
  add('T15', 'T', 'Vägars fortsättning i korsning', 'Course of the priority road', 'The thick line is the road with priority. The thin lines must give way.', box(90, 90, rect(0, 0, 90, 90, R, 5) + rect(4, 4, 82, 82, Y, 3) + ink(K, s('M46 10v28q0 8 8 8h28', 12, 'butt') + s('M8 46h34M44 82V50', 5, 'butt'))));
  add('T16', 'T', 'Avgift', 'Fee', 'You must pay to park.', bplate(100, 44, txt(50, 30, 21, 'Avgift', W)));
  add('T17', 'T', 'Parkeringsskiva', 'Parking disc', 'Set the disc to the next whole or half hour after you arrive and leave before the time is up.', bplate(116, 54, box(36, 46, '') && (rect(9, 9, 26, 36, B) + `<rect x="9" y="9" width="26" height="36" fill="none" stroke="${W}" stroke-width="1.6"/>` + f('M22 13l3 9h-6zM13 30q9-10 18 0l-3 3H16z') + txt(22, 43, 9, 'P', W)) + txt(74, 25, 17, '2 tim', W) + txt(74, 44, 17, '8–17', W)));
  add('T18', 'T', 'Tillåten tid för parkering', 'Maximum time', 'The longest time you may park.', bplate(100, 44, txt(50, 30, 21, '2 tim', W)));
  add('T19', 'T', 'Boende', 'Residents', 'For residents with a permit.', bplate(100, 44, txt(50, 30, 20, 'Boende', W)));
  add('T20', 'T', 'Parkeringsbiljett', 'Parking ticket', 'Parking is free of charge, but you must still use a parking ticket.', bplate(116, 44, txt(58, 30, 19, 'P-biljett', W)));
  add('T24', 'T', 'Laddplats', 'Charging bay', 'Only for cars that can charge from an outside source.', panel(90, 90, B, at(-14, 30, .62, P.carSide) + s('M46 50q10-8 14 2t8 0', 2.200) + rect(68, 36, 14, 34, W, 5) + f('M76 40l-5 12h4l-2 12 7-14h-4l3-10z', R)));

  /* ---------- M: road markings ---------- */
  const dash = (y, on, off, w, c) => `<path d="M0 ${y}H120" stroke="${c || W}" stroke-width="${w || 2.4}" stroke-dasharray="${on} ${off}" fill="none"/>`;
  const solid = (y, w, c) => `<path d="M0 ${y}H120" stroke="${c || W}" stroke-width="${w || 2.4}" fill="none"/>`;
  add('M1', 'M', 'Mittlinje eller körfältslinje', 'Centre line or lane line', 'Short lines, long gaps. You may cross it when it is safe.', road(dash(36, 9, 27)));
  add('M2', 'M', 'Kantlinje', 'Edge line', 'Marks the edge of the carriageway. Short dashes: you may cross. Solid: do not cross it to let others pass.', road(dash(60, 5, 10) + dash(20, 9, 27)));
  add('M3', 'M', 'Varningslinje', 'Warning line', 'Long lines, short gaps. Overtaking is risky here, or a solid line is coming.', road(dash(36, 27, 9)));
  add('M8', 'M', 'Heldragen linje', 'Solid line', 'You may not cross it with any wheel, except to pass an obstacle, to turn to or from a property, or when the lane is too tight in a junction.', road(solid(36, 2.8)));
  add('M9', 'M', 'Spärrområde', 'Painted no-go area', 'Do not drive or stop on it.', road(f('M0 34 120 8v2L6 35l114 32v2z') + s('M60 24l-14 11 14 12M84 19 64 35l20 18M108 13 82 35l26 25', 4, 'butt')));
  add('M10', 'M', 'Mittlinje och heldragen linje', 'Broken and solid line together', 'The line closest to you decides. Broken on your side: you may cross. Solid on your side: you may not.', road(dash(33.5, 9, 27) + solid(39, 2.4)));
  add('M13', 'M', 'Stopplinje', 'Stop line', 'Where you must stop at a stop sign or a red light.', road(rect(14, 30, 92, 12)));
  add('M14', 'M', 'Väjningslinje', 'Give-way line', 'Triangles ("shark teeth"): give way at or before the line.', road(f('M14 24h16l-8 22zM41 24h16l-8 22zM68 24h16l-8 22zM95 24h16l-8 22z')));
  add('M15', 'M', 'Övergångsställe', 'Pedestrian crossing', 'Zebra stripes. No stopping on it or within 10 m before it.', road([10, 26, 42, 58, 74, 90, 106].map(x => rect(x - 4, 14, 8, 44)).join('')));
  add('M16', 'M', 'Cykelpassage eller cykelöverfart', 'Cycle passage or cycle crossing', 'Rows of squares. With the blue sign B8 and shark teeth it is a cykelöverfart: you must give way. Without them it is a cykelpassage: the cyclist gives way, but you must adapt your speed.', road([8, 24, 40, 56, 72, 88, 104].map(x => rect(x, 16, 7, 7) + rect(x, 49, 7, 7)).join('')));
  add('M17', 'M', 'Farthinder', 'Speed bump', 'Chequered pattern on a speed bump.', road(Array.from({ length: 12 }, (_, i) => rect(i * 10, i % 2 ? 28 : 36, 10, 8)).join('')));
  add('M18', 'M', 'Förberedande upplysning om väjningsplikt eller stopplikt', 'Give way or stop ahead', 'A painted triangle: you will soon have to give way or stop.', road(cut('M36 6h48L60 68zM47 20l13 34 13-34z')));
  add('M19', 'M', 'Körfältspilar', 'Lane arrows', 'Show the right lane for each direction at the next junction. If the lane has a solid line, you must follow the arrow.', road(dash(36, 20, 8) + s('M22 18h34', 3, 'butt') + f('M54 11v14l16-7z') + s('M22 54h30q8 0 8 6', 3, 'butt') + f('M53 58h14l-7 10z')));
  add('M20', 'M', 'Körfältsbyte', 'Change lane', 'You must change lane as soon as possible.', road(dash(36, 20, 8) + s('M24 20q28 0 44 24', 3.4, 'butt') + f('M60 46l15-7 1 18z')));
  const kerb = c => rect(0, 50, 120, 22, '#8b959b') + c;
  add('M21', 'M', 'Heldragen gul linje', 'Solid yellow line', 'No stopping or parking.', road(kerb(`<path d="M10 46H110" stroke="${Y}" stroke-width="4"/>`)));
  add('M22', 'M', 'Bruten gul linje', 'Broken yellow line', 'No parking. Stopping to drop someone off is allowed. It can also mark how long a bus stop is.', road(kerb(`<path d="M10 46H110" stroke="${Y}" stroke-width="4" stroke-dasharray="14 10"/>`)));
  add('M23', 'M', 'Gul sicksacklinje', 'Yellow zigzag line', 'Makes a stopping or parking ban clearer, for example at a bus stop.', road(kerb(s('M18 46V22l14 24 14-24 14 24 14-24 14 24 14-24v24', 3.4, 'butt', Y))));

  /* ---------- S: signals, police, devices ---------- */
  add('S1', 'S', 'Rött ljus', 'Red', 'Stop at the stop line, or before the signal if there is no line.', lamp([0]));
  add('S2', 'S', 'Rött och gult ljus', 'Red and yellow', 'Still stop. Get ready: green is next.', lamp([0, 1]));
  add('S3', 'S', 'Grönt ljus', 'Green', 'You may drive, but not into a junction you cannot clear. Let pedestrians and cyclists finish crossing.', lamp([2]));
  add('S4', 'S', 'Gult ljus', 'Yellow', 'Stop. You may only continue if you are so close that stopping would be dangerous.', lamp([1]));
  add('S5', 'S', 'Blinkande gult ljus', 'Flashing yellow', 'Special caution. The signals are not regulating, so signs and the right-hand rule decide.', lamp([1], s('M2 40l5 4M2 64l5-4M42 40l-5 4M42 64l-5-4', 2.4, '', Y)));
  add('S6', 'S', 'Rött kryss', 'Red cross over a lane', 'The lane is closed. Do not drive in it.', box(90, 90, rect(0, 0, 90, 90, K, 6) + s('M24 24 66 66M66 24 24 66', 13, 'butt', R)));
  add('S7', 'S', 'Gul pil', 'Yellow arrow over a lane', 'Leave the lane as soon as you can, in the direction of the arrow.', box(90, 90, rect(0, 0, 90, 90, K, 6) + ink(Y, arrow(45, 45, 58, 11, 45))));
  add('S8', 'S', 'Grön pil', 'Green arrow over a lane', 'The lane is open for you.', box(90, 90, rect(0, 0, 90, 90, K, 6) + ink('#12b886', arrow(45, 45, 60, 12, 90))));
  add('S9', 'S', 'Växelvis blinkande rött ljus', 'Alternating flashing red', 'Stop. Used at level crossings, opening bridges, ferry berths and emergency-vehicle exits. Wait until the light goes out, not just until the barrier lifts.', box(110, 64, rect(0, 0, 110, 64, K, 32) + o(33, 32, 16, R) + o(77, 32, 16, '#3a2326') + ring(33, 32, 16, 1.500, '#5b646b') + ring(77, 32, 16, 1.500, '#5b646b')));
  const cop = arms => box(130, 104, ink('#46525c', at(15, 0, 1, P.police) + arms));
  add('P1', 'S', 'Polismans tecken: utsträckt arm', 'Police: arm stretched out to the side', 'Stop for those who come from the front or from behind. For those who come from the sides the road is clear.', cop(s('M46 30H8M84 30h38', 9)));
  add('P2', 'S', 'Polismans tecken: uppsträckt hand', 'Police: raised hand', 'Stop for the one the palm is turned towards.', cop(s('M84 32 98 20V6', 9) + s('M46 32 40 58', 9)));
  add('P4', 'S', 'Polismans tecken: vinkande arm', 'Police: waving arm', 'Keep going in the direction of the wave.', cop(s('M46 30 14 40', 9) + s('M84 30 104 22 98 6', 9) + s('M112 6q8 10 0 20M120 2q12 14 0 28', 2.4)));
  add('X1', 'S', 'Markeringspil', 'Marker arrow', 'You must turn sharply in the direction of the arrow, for example in a tight bend.', box(120, 60, rect(0, 0, 120, 60, B) + f('M39 4H19L4 30l15 26h20L24 30zM77 4H57L42 30l15 26h20L62 30zM115 4H95L80 30l15 26h20l-15-26z', Y)));
  add('X3', 'S', 'Markeringsskärm för sidohinder', 'Marker for an obstacle at the side', 'Pass on the side the yellow stripes slope down towards.', box(40, 104, rect(0, 0, 40, 104, B) + f('M0 26 40 2v24L0 50zM0 74 40 50v24L0 98z', Y)));

  window.KK = window.KK || {};
  Object.assign(window.KK, { SIGNS, svgKit: { box, at, ink, f, cut, s, o, ring, rect, txt, arrow, P, Y, R, B, G, K, W, N, O } });
})();

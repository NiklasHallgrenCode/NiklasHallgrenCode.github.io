/* The game around the drive: the list of levels, the controls, directions, tips, mistakes and results. */
(() => {
  const KS = window.KS, { Sim, norm, clamp, smooth, sound } = KS, { PI, abs, min, max, round, ceil, sin, cos, hypot } = Math, TAU = 2 * PI;
  const $ = id => document.getElementById(id), body = document.body, L = KS.LEVELS, RULES = KS.RULES, KEY = 'korkort:game';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---- What is kept between visits, in this browser only ---- */
  const SET = { tips: true, manual: false, sound: true, voice: true, out: false };
  const D = (() => { let v = null; try { v = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage blocked */ } const o = q => q && typeof q === 'object' && !Array.isArray(q) ? q : {}, d = { levels: {}, set: { ...SET } }; v = o(v); for (const k in SET) if (typeof o(v.set)[k] === 'boolean') d.set[k] = v.set[k];
    for (const l of L) { const q = o(o(v.levels)[l.id]); if (q.runs > 0) d.levels[l.id] = { stars: clamp(q.stars | 0, 0, 3), runs: q.runs | 0, miss: (Array.isArray(q.miss) ? q.miss : []).filter(id => Object.hasOwn(RULES, id)) }; } return d; })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* storage blocked */ } };

  const G = { mode: 'load', sim: null, level: null, run: 0, hold: 0, over: null, fade: 0 }; let V = null, W = null, touch = matchMedia('(pointer: coarse)').matches;

  /* ---- Icons ---- */
  const svg = (d, v = 28, a = '') => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true" focusable="false" ${a}>${d}</svg>`, eye = x => svg(`<path d="M2.5 14S7 6.5 14 6.5 25.5 14 25.5 14 21 21.5 14 21.5 2.5 14 2.5 14z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="${x}" cy="14" r="4" fill="currentColor"/>`);
  const ICON = {
    bl: svg('<path d="M14 4 3 14l11 10v-6h11v-8H14z" fill="currentColor"/>'), br: svg('<path d="M14 4l11 10-11 10v-6H3v-8h11z" fill="currentColor"/>'), ll: eye(8.5), lr: eye(19.5),
    hi: svg('<path d="M13 5h2c7 0 11 4 11 9s-4 9-11 9h-2z" fill="currentColor"/><path d="M2 7h8M2 11.7h8M2 16.3h8M2 21h8" stroke="currentColor" stroke-width="2.2"/>'), sl: svg('<path d="M18 5 8 14l10 9" fill="none" stroke="currentColor" stroke-width="3.6"/>'), sr: svg('<path d="m10 5 10 9-10 9" fill="none" stroke="currentColor" stroke-width="3.6"/>'),
    gas: svg('<path d="M14 5 4 17h6v6h8v-6h6z" fill="currentColor"/>'), brake: svg('<rect x="6" y="6" width="16" height="16" rx="3" fill="currentColor"/>')
  };
  const W46 = d => svg(`<g fill="none" stroke="#fff" stroke-width="6">${d}</g>`, 46), tipOf46 = (x, y, a) => `<path d="M0-9 9 4H-9z" fill="#fff" stroke="none" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 180 / PI).toFixed(0)})"/>`;
  const turnIcon = { L: W46('<path d="M29 43V25q0-7-7-7h-7"/>' + tipOf46(12, 18, -PI / 2)), R: W46('<path d="M17 43V25q0-7 7-7h7"/>' + tipOf46(34, 18, PI / 2)), S: W46('<path d="M23 43V14"/>' + tipOf46(23, 13, 0)), M: W46('<path d="M32 43V6M12 43V33q0-6 6-9l5-3"/>' + tipOf46(24, 20, .9)), X: W46('<path d="M14 43V6M14 38q0-10 8-15l6-5"/>' + tipOf46(30, 17, .85)), F: svg('<path d="M12 5v37" stroke="#fff" stroke-width="4"/><path d="M14 6h24l-6 9 6 9H14z" fill="#fff"/>', 46) };
  /* The way through a roundabout. a: the way out, clockwise from straight on */
  const ringIcon = a => { const R = 11, X = 23, Y = 22, p = (t, r) => [X + sin(t) * r, Y - cos(t) * r], [x, y] = p(a, R), [u, v] = p(a, 17), big = PI - a > PI ? 1 : 0; return W46(`<circle cx="${X}" cy="${Y}" r="${R}" stroke-opacity=".35"/><path d="M${X} 45V${Y + R}A${R} ${R} 0 ${big} 0 ${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}"/>` + tipOf46(...p(a, 18), a)); };
  const CAP = { bl: 'Q', br: 'E', ll: 'A', lr: 'D', hi: 'F', gas: '↑', brake: '↓', sl: '←', sr: '→' }, cap = k => touch ? ICON[k] : `<kbd>${CAP[k]}</kbd>`;
  const signs = Object.fromEntries((window.KK ? window.KK.SIGNS : []).map(s => [s.id, s.svg])), limitSign = v => (signs.C31 || '').replace(/>70</, `>${v}<`).replace('font-size="43"', v > 99 ? 'font-size="35"' : 'font-size="43"');

  /* ---- Controls ---- */
  const keys = {}, held = {}, down = {}, glance = { ll: 0, lr: 0 }, drag = { id: null, x: 0, yaw: null }, HOLD = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', Space: 'hard', ArrowLeft: 'sl', ArrowRight: 'sr', KeyA: 'll', KeyD: 'lr' };
  const on = k => !!(keys[k] || held[k]), clear = () => { for (const o of [keys, held, down]) for (const k in o) delete o[k]; glance.ll = glance.lr = 0; drag.id = drag.yaw = null; document.querySelectorAll('.pad.down').forEach(b => b.classList.remove('down')); };
  function input(dt) { // the longer you press, the harder it gets. A quick tap still turns your head for a moment.
    for (const k of ['gas', 'brake']) down[k] = on(k) ? (down[k] || 0) + dt : 0; for (const k in glance) if (glance[k] > 0) glance[k] -= dt; const see = k => on(k) || glance[k] > 0;
    return { gas: on('gas') && !on('brake') ? .55 + .45 * min(1, down.gas / .6) : 0, brake: on('hard') ? 1 : on('brake') ? .26 + .56 * min(1, down.brake / .9) : 0, steer: (on('sr') ? 1 : 0) - (on('sl') ? 1 : 0), look: drag.yaw != null ? 0 : (see('lr') ? 1 : 0) - (see('ll') ? 1 : 0), yaw: drag.yaw };
  }
  const peek = k => { if (k in glance) { glance.ll = glance.lr = 0; glance[k] = .4; } };
  function tap(k) {
    const S = G.sim, P = S && S.me; if (G.mode !== 'drive' || G.hold > 0) return; if (k === 'bl' || k === 'br') P.setBlink(k === 'bl' ? -1 : 1); if (k === 'hi') { P.high = !P.high; sound.tick(P.high); } if (k === 'cam') { D.set.out = !D.set.out; save(); } if ((k === 'sl' || k === 'sr') && !S.manual && S.shiftLane) S.shiftLane(k === 'sl' ? -1 : 1);
  }
  const TAP = { KeyQ: 'bl', KeyE: 'br', KeyF: 'hi', KeyV: 'cam', ArrowLeft: 'sl', ArrowRight: 'sr' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return; const c = e.code;
    if (G.mode !== 'drive') { if (e.repeat && (c === 'Space' || c === 'Enter')) e.preventDefault(); if (G.mode === 'pause' && (c === 'Escape' || c === 'KeyP') && !e.repeat) { e.preventDefault(); resume(); } else if (G.mode === 'brief' && c === 'Escape') menu(); return; }
    if (c === 'Escape' || c === 'KeyP') { e.preventDefault(); if (!e.repeat) pause(); return; } if (HOLD[c] || TAP[c]) { e.preventDefault(); if (touch) setTouch(false); } if (HOLD[c]) { keys[HOLD[c]] = true; if (!e.repeat) peek(HOLD[c]); } if (TAP[c] && !e.repeat) tap(TAP[c]);
  });
  addEventListener('keyup', e => { if (HOLD[e.code]) keys[HOLD[e.code]] = false; });
  addEventListener('blur', () => { clear(); if (G.mode === 'drive' && !(performance.now() < G.calm)) pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { clear(); if (G.mode === 'drive') pause(); } });
  /* Drag across the road to look around */
  $('road').addEventListener('pointerdown', e => { if (G.mode !== 'drive') return; if (e.pointerType === 'touch' && !touch) setTouch(true); if (drag.id == null) { drag.id = e.pointerId; drag.x = e.clientX; try { $('road').setPointerCapture(e.pointerId); } catch { /* already gone */ } } });
  $('road').addEventListener('pointermove', e => { if (e.pointerId !== drag.id) return; const d = (e.clientX - drag.x) / min(700, innerWidth) * 4.4; drag.yaw = abs(d) > .06 ? clamp(d, -2.2, 2.2) : null; }); for (const t of ['pointerup', 'pointercancel']) $('road').addEventListener(t, e => { if (e.pointerId === drag.id) drag.id = drag.yaw = null; });
  function setTouch(v) { touch = v; body.classList.toggle('touch', v); if (G.level) pads(); hud.tip = null; }
  function pads() {
    const S = G.sim, side = S && (S.manual || S.shiftLane), lane = S && !S.manual, list = [['bl', 'Blinka vänster', 1], ['br', 'Blinka höger', 1], ['ll', 'Titta åt vänster'], ['lr', 'Titta åt höger'], ...(side ? [['sl', lane ? 'Byt till vänster körfält' : 'Styr åt vänster', lane], ['sr', lane ? 'Byt till höger körfält' : 'Styr åt höger', lane]] : []), ['brake', 'Bromsa'], ['gas', 'Gasa'], ...(G.level.night ? [['hi', 'Helljus', 1]] : [])];
    body.classList.toggle('steer', !!side); $('touch').innerHTML = list.map(([k, t, once]) => `<button type="button" class="pad ${k}" data-k="${k}" ${once ? 'data-tap' : ''} aria-label="${t}">${ICON[k]}${k === 'gas' ? 'Gas' : k === 'brake' ? 'Broms' : ''}</button>`).join('');
  }
  $('touch').addEventListener('pointerdown', e => { const b = e.target.closest('.pad'); if (!b) return; e.preventDefault(); b.classList.add('down'); if ('tap' in b.dataset) tap(b.dataset.k); else { held[b.dataset.k] = true; peek(b.dataset.k); try { b.setPointerCapture(e.pointerId); } catch { /* already gone */ } } });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('touch').addEventListener(t, e => { const b = e.target.closest('.pad'); if (b) { b.classList.remove('down'); held[b.dataset.k] = false; } }); $('touch').addEventListener('contextmenu', e => e.preventDefault());

  /* Phones: use the whole screen while you drive */
  const full = v => { const d = document, e = d.documentElement; try { if (v && !d.fullscreenElement && e.requestFullscreen && min(innerWidth, innerHeight) < 600) { G.calm = performance.now() + 1500; e.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } else if (!v && d.fullscreenElement) d.exitFullscreen().catch(() => {}); } catch { /* not allowed here */ } };

  /* ---- Directions ---- */
  const ORD = ['första', 'andra', 'tredje', 'fjärde', 'femte'], far = d => (d < 20 ? `${round(d)} m` : d < 300 ? `${round(d / 10) * 10} m` : d < 950 ? `${round(d / 50) * 50} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`).replace(' ', '\u00a0');
  /* The next thing to do: { icon, text, sub, d: metres left, say } */
  function direction(S) {
    const P = S.me, f = P.front, mw = S.mwRoad;
    if (mw && P.s > mw.a - 200 && P.s < mw.b - 5) { if (P.s < mw.endA && P.lane === 0) return { id: 'in', icon: turnIcon.M, text: 'Kör in på motorvägen', sub: 'i en lucka', d: mw.endA - f, say: 'Kör in på motorvägen' }; const d = mw.startB - f; return P.lane === 0 ? { id: 'dec', icon: turnIcon.X, text: 'Följ avfarten', sub: 'bromsa i retardationsfältet', d: 0 } : { id: 'exit', icon: turnIcon.X, text: 'Ta avfarten mot Hagby', d, say: 'Ta nästa avfart, mot Hagby', from: 700 }; }
    const m = P.moves.find(m => P.s < (m.round ? m.s1 - 4 : m.s0 + (m.s1 - m.s0) * .6)), left = S.goal - P.s; if (!m || m.line - f > 1500) return left < 170 ? { id: 'goal', icon: turnIcon.F, text: 'Snart framme', d: left } : { id: 'on', icon: turnIcon.S, text: 'Fortsätt rakt fram', d: null };
    const d = m.line - f, l = m.n.legs[m.i], to = m.c.b, name = to.e.name, id = m.n.id + m.k;
    if (m.round) { const legs = m.n.legs, g = k => ((l.ang - legs[k].ang) % TAU + TAU) % TAU || TAU, outs = legs.map((q, k) => k).filter(k => k !== m.i && !(legs[k].one && legs[k].dir < 0)).sort((a, b) => g(a) - g(b)), n = outs.indexOf(m.j), arm = (l.names || []).find(a => a.k === m.j), text = `Ta ${ORD[n] || 'nästa'} avfarten`; return { id, icon: ringIcon(clamp(norm(to.ang - l.ang - PI), -PI + .3, PI - .3)), text, sub: arm ? `mot ${arm.t}` : '', d, say: `Ta ${ORD[n] || 'nästa'} avfarten i cirkulationsplatsen${arm ? `, mot ${arm.t}` : ''}` }; }
    const text = m.dir === 'L' ? 'Sväng vänster' : m.dir === 'R' ? 'Sväng höger' : 'Kör rakt fram'; return { id, icon: turnIcon[m.dir], text, sub: m.dir !== 'S' && name ? `in på ${name}` : '', d, say: m.dir === 'S' ? 'Kör rakt fram i nästa korsning' : `${text} i nästa korsning` };
  }

  /* ---- Tips from the instructor. Each one has a short list of what to do, ticked off as you do it. ---- */
  const blinkT = d => ({ c: d < 0 ? 'bl' : 'br', t: d < 0 ? 'Blinka vänster' : 'Blinka höger', ok: S => S.me.blink === d }), lookT = (d, sh) => ({ c: d < 0 ? 'll' : 'lr', t: sh ? `Håll in: ${touch ? '' : 'titta över '}${d < 0 ? 'vänster' : 'höger'} axel` : `Titta åt ${d < 0 ? 'vänster' : 'höger'}`, ok: S => { const s = S.seen; return S.t - (d < 0 ? sh ? s.sL : max(s.L, s.sL) : sh ? s.sR : max(s.R, s.sR)) < (sh ? 7 : 9); } });
  const road = (m, sd) => m.n.legs.some((l, k) => { const r = norm(l.ang - m.n.legs[m.i].ang); return k !== m.i && abs(r) < 2.5 && (sd > 0 ? r < 0 : r > 0); });
  function advise(S, x) { // [text, what to do]
    const P = S.me, m = x.m, t = [], turn = m && !m.round && m.dir !== 'S'; if (turn) t.push(blinkT(m.dir === 'L' ? -1 : 1)); const cyc = turn && m.dir === 'R' && m.c.a.e.k.cyc, amber = m && m.n.sig && m.n.sig.blink ? 'Signalen blinkar gult. Då gäller vägmärkena. ' : '', both = () => { if (road(m, -1)) t.push(lookT(-1)); if (road(m, 1)) t.push(lookT(1)); };
    switch (x.kind) {
      case 'start': return ['Titta i speglarna och över vänster axel innan du kör ut från vägkanten.', [blinkT(-1), lookT(-1, true), { c: 'gas', t: 'Gasa', ok: S => S.me.v > 1 }]];
      case 'hoger': if (road(m, 1)) { t.push(lookT(1)); return [`Korsningen har inga märken om väjning. Sakta ner och släpp fram den som kommer från höger.${m.dir === 'L' ? ' Släpp också fram mötande.' : ''}`, t]; } return [`Korsningen har inga märken om väjning, men det finns ingen väg från höger.${m.dir === 'L' ? ' Släpp fram mötande innan du svänger.' : ' Sakta ner och titta ändå.'}`, t];
      case 'vajning': both(); return [`${amber}Släpp fram alla på den korsande vägen, från båda hållen. Kör när ingen behöver bromsa.`, t];
      case 'stopp': both(); t.push({ c: 'brake', t: 'Stanna helt', ok: () => !!m.stood }); return [`${amber}Stanna helt vid stopplinjen, även när det är tomt. Släpp sedan fram alla på den korsande vägen.`, t];
      case 'huvud': if (cyc) t.push(lookT(1, true)); return [amber + (m.dir === 'L' ? 'Du kör på huvudled. När du svänger vänster släpper du först fram mötande.' : m.dir === 'R' ? 'Du kör på huvudled. Släpp fram cyklister och gående som ska rakt fram.' : 'Du kör på huvudled. De andra ska väja, men var beredd på att någon missar det.'), t];
      case 'signal': if (cyc) t.push(lookT(1, true)); return [m.dir === 'L' ? 'Vid grönt får du köra, men när du svänger vänster släpper du först fram mötande.' : m.dir === 'R' ? 'Vid grönt får du köra. Släpp fram cyklister och gående när du svänger.' : 'Var beredd på gult. Gult betyder stanna, om du inte är för nära.', t];
      case 'rund': { const first = m.c.blink < 6; if (!m.passed) return [first ? 'Väj för alla som redan är i cirkulationsplatsen. Du ska ut direkt, så blinka höger redan nu.' : 'Väj för alla som redan är i cirkulationsplatsen. De kommer från vänster.', [lookT(-1), ...(first ? [blinkT(1)] : [])]]; return [P.s > m.s0 + m.c.blink - 1 ? 'Blinka höger nu. Kör ut långsamt och släpp fram gående och cyklister.' : 'Blinka höger när du har passerat utfarten före din.', [blinkT(1)]]; }
      case 'overgang': return [x.title === 'Cykelöverfart' ? 'Du har väjningsplikt mot den som cyklar ut på cykelöverfarten eller går ut på övergångsstället.' : 'Obevakat övergångsställe. Släpp fram den som är på det eller just ska gå ut.', []];
      case 'barn': return ['Parkerade bilar skymmer sikten. Någon kan springa ut mellan dem, så sakta ner.', []];
      case 'buss': return ['Gränsen är 50. Blinkar bussen för att köra ut ska du släppa ut den.', []];
      case 'tag': return ['Sakta ner och titta åt båda hållen. Blinkar signalen rött väntar du tills den har slocknat.', []];
      case 'alg': return ['Titta längs vägkanterna och ha foten redo över bromsen.', []];
      case 'hinder': return ['Hindret är på din sida. Vänta bakom det om någon kommer emot dig.', []];
      case 'morkt': return ['I halvljus ser du en person utan reflex först på 20–30 meters håll. Kör inte fortare än att du kan stanna där ljuset tar slut.', []];
      case 'stopstrack': return ['Traktorn kör bara 30. Håll minst tre sekunders avstånd. Sikten räcker inte för att köra om här.', []];
      case 'pafart': return ['Kom upp i samma fart som bilarna på motorvägen och kör in i en lucka.', [blinkT(-1), lookT(-1, true), { c: 'sl', t: 'Byt körfält', ok: S => S.me.lane > 0 }]];
      case 'omkorning': return x.passed || P.lane === 2 && x.truck && S.mwOf(x.truck.s) < P.s - 20 ? ['Du är förbi. Gå tillbaka till höger körfält när du ser hela lastbilen i backspegeln.', [blinkT(1), lookT(1, true), { c: 'sr', t: 'Byt körfält', ok: S => S.me.lane === 1 }]] : ['Lastbilen kör långsammare än du. Släpp först förbi dem som kommer bakifrån i vänster körfält.', [blinkT(-1), lookT(-1, true), { c: 'sl', t: 'Byt körfält', ok: S => S.me.lane === 2 }]];
      case 'avfart': return P.lane === 0 ? ['Bromsa nu, i retardationsfältet. Titta på hastighetsmätaren: det känns långsammare än det är.', []] : ['Din avfart kommer snart. Håll farten tills du är inne i retardationsfältet.', [blinkT(1), lookT(1, true), { c: 'sr', t: 'Byt körfält', ok: S => S.me.lane === 0 }]];
    } return [null, []];
  }
  function current(S) { // the situation that the tip is about
    const P = S.me, f = P.front, lead = max(62, P.v * 7), mw = S.mwRoad;
    for (const x of S.situations) {
      if (!x.on || x.done) continue; const k = x.kind;
      if (k === 'start') { if (P.s < x.s + 5) return x; } else if (k === 'pafart') { if (P.lane === 0 && P.s > mw.a - 90 && P.s < mw.endA) return x; } else if (k === 'omkorning') { const gap = x.truck ? S.mwOf(x.truck.s) - P.s : 999; if (gap < 170 && P.s < x.to && !(gap < -30 && P.lane === 1)) return x; } else if (k === 'avfart') { if (P.s > mw.startB - 620 && P.s < mw.b) return x; }
      else if (k === 'stopstrack') { if (S.ahead && S.ahead.who === x.car && S.ahead.gap < 110) return x; } else if (k === 'rund' || k === 'signal') { if (x.s - f < lead && P.s < x.m.s1 - (x.m.round ? 6 : 4)) return x; } else if (k === 'morkt' ? x.s - f < 170 && P.s < x.to : x.s - f < (k === 'alg' ? 170 : lead) && f < x.s + 1) return x;
    } return null;
  }
  const HEAD = { barn: 'Skymd sikt', morkt: 'Mörker', alg: 'Viltvarning' }, headOf = x => HEAD[x.kind] || x.title;
  const PRAISE = { start: 'Bra start från vägkanten', hoger: 'Du följde högerregeln', vajning: 'Du väjde och tittade åt båda hållen', stopp: 'Du stannade helt och tittade åt båda hållen', signal: 'Du läste trafiksignalen rätt', rund: 'Rätt väjning och rätt blinkning', overgang: 'Du släppte fram den som skulle över', barn: 'Du hann bromsa för barnet', buss: 'Du släppte ut bussen', tag: 'Du väntade tills signalen hade slocknat', alg: 'Du var beredd på vilt', hinder: 'Du lät den mötande köra först', pafart: 'Bra påfart', avfart: 'Bra avfart', morkt: 'Du anpassade farten till mörkret', huvud: 'Bra kört genom korsningen' };

  /* ---- The picture on top of the road ---- */
  const hud = {}, put = (k, v, f) => { if (hud[k] !== v) { hud[k] = v; f(v); } };
  function toast(kind, head, text = '', ms = 6500) { const box = $('toasts'), d = document.createElement('div'); d.className = 'toast ' + kind; d.innerHTML = `<b>${esc(head)}</b>${text ? `<span>${esc(text)}</span>` : ''}`; if (touch) { /* a phone has room for one */ if (kind === 'good' && box.querySelector('.bad')) return; box.textContent = ''; } while (box.children.length > 1) box.firstChild.remove(); box.append(d); setTimeout(() => d.remove(), ms); }
  function show(S) {
    const P = S.me, kmh = round(P.v * 3.6), on = (S.t - P.blinkOn) * 1.45 % 1 < .5, lit = P.blink && on ? P.blink : 0;
    put('kmh', kmh, v => { $('kmh').textContent = v; }); put('fast', P.v * 3.6 > S.limit + 4, v => $('kmh').classList.toggle('fast', v)); put('limit', S.exam ? 0 : S.limit, v => { $('limit').innerHTML = v ? limitSign(v) : ''; $('limit').hidden = !v; }); put('high', G.level.night ? (P.high ? 2 : 1) : 0, v => { $('beam').hidden = !v; $('beam').classList.toggle('on', v === 2); document.querySelector('.pad.hi')?.classList.toggle('on', v === 2); });
    if (hud.lit !== lit) { if (P.blink || hud.blink) sound.tick(!!lit); put('lit', lit, v => { $('bl').classList.toggle('on', v < 0); $('br').classList.toggle('on', v > 0); }); } put('blink', P.blink, v => { document.querySelector('.pad.bl')?.classList.toggle('on', v < 0); document.querySelector('.pad.br')?.classList.toggle('on', v > 0); });
    put('way', round(clamp((P.s - S.start) / (S.goal - S.start), 0, 1) * 200), v => { $('way').firstChild.style.width = v / 2 + '%'; });
    const d = direction(S), dist = d.d == null ? '' : d.d < 1.5 ? 'nu' : `om\u00a0${far(d.d)}`, sub = [d.sub, dist].filter(Boolean).join(' · '); put('nav', d.id + sub, () => { $('nav').hidden = false; $('nav').innerHTML = `${d.icon}<div><b>${esc(d.text)}</b><span>${esc(sub)}</span></div>`; });
    if (d.say && d.id !== hud.said && d.d < (d.from || (P.v > 16 ? 260 : 120))) { hud.said = d.id; if (D.set.sound && D.set.voice) sound.say(d.say); }
    if (!S.exam && D.set.tips) { const x = current(S), [text, todo] = x ? advise(S, x) : [null, []], done = todo.map(q => q.ok(S) ? 1 : 0).join(''); put('tip', text ? headOf(x) + text : '', () => { $('tip').hidden = !text; if (text) { $('tip').children[0].textContent = headOf(x); $('tip').children[1].textContent = text; hud.todo = null; } }); put('todo', text ? done + todo.map(q => q.t).join() : null, () => { $('todo').innerHTML = todo.map((q, i) => `<span class="${done[i] === '1' ? 'ok' : ''}">${cap(q.c)}${esc(q.t)}</span>`).join(''); }); } else put('tip', '', () => { $('tip').hidden = true; });
    if (S.rails.some(r => r.flash && abs(r.s - P.s) < 130) && (S.t * 2 | 0) !== hud.bell) { hud.bell = S.t * 2 | 0; sound.bell(); }
  }

  /* ---- Dialogs ---- */
  let ready = 0; const act = {}, open = (id, html) => { const b = $(id); b.innerHTML = html; b.hidden = false; b.scrollTop = 0; ready = performance.now() + 450; (b.querySelector('.primary') || b.querySelector('button'))?.focus({ preventScroll: true }); }, shut = () => { $('dlg').hidden = $('fault').hidden = $('menu').hidden = true; };
  document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; if (performance.now() < ready && b.closest('#fault, #dlg')) return; sound.start(); act[b.dataset.do](b.dataset.v, b); });
  document.addEventListener('change', e => { const k = e.target.dataset.set; if (!k) return; D.set[k] = e.target.checked; save(); if (k === 'sound') sound.set(D.set.sound); if (k === 'manual' && G.sim && G.mode === 'pause') toast('', 'Styrningen ändras nästa gång du startar en bana'); });
  const star = (n, label = true) => `<span class="stars"${label ? ` role="img" aria-label="${n} av 3 stjärnor"` : ' aria-hidden="true"'}>${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`, lesson = id => `<a href="../#theory/${id}" target="_blank" rel="noopener">Läs lektionen om det här</a>`;
  const settings = () => `<div class="set">${[['tips', 'Handledare', 'Tips inför varje korsning. Aldrig på uppkörningen.'], ['manual', 'Styr själv', 'Annars följer bilen vägen, och du sköter fart, blinkers och blick.'], ['sound', 'Ljud', 'Motor, blinkers och signaler.'], ...(sound.voice ? [['voice', 'Röst', 'Vägvisningen läses upp.']] : []), ['out', 'Se bilen bakifrån', 'Annars sitter du på förarplatsen.']].map(([k, t, s]) => `<label><input type="checkbox" data-set="${k}"${D.set[k] ? ' checked' : ''}><span>${t}<span>${s}</span></span></label>`).join('')}</div>`;
  const controls = () => touch ? '<ul class="learn"><li>Gas och broms finns nere till höger.</li><li>Pilarna är blinkers. Ögonen vrider på huvudet.</li><li>Håll in ett öga för att titta över axeln.</li><li>Du kan också dra med fingret över vägen för att se dig om.</li><li>På motorvägen byter du körfält med &lt; och &gt;.</li></ul>'
    : `<dl class="keys">${[['<kbd>↑</kbd> <kbd>↓</kbd>', 'Gasa och bromsa'], ['<kbd>Mellanslag</kbd>', 'Bromsa hårt'], ['<kbd>Q</kbd> <kbd>E</kbd>', 'Blinka vänster och höger'], ['<kbd>A</kbd> <kbd>D</kbd>', 'Titta åt vänster och höger. Håll in för att titta över axeln.'], ['<kbd>←</kbd> <kbd>→</kbd>', D.set.manual ? 'Styra' : 'Byta körfält på motorvägen. Annars följer bilen vägen själv.'], ['<kbd>F</kbd>', 'Helljus och halvljus'], ['<kbd>V</kbd>', 'Byta kamera'], ['<kbd>P</kbd>', 'Pausa']].map(([k, t]) => `<dt>${k}</dt><dd>${t}</dd>`).join('')}</dl>`;

  function menu() {
    const was = G.level && G.level.id; G.mode = G.mode === 'load' ? 'load' : 'menu'; G.sim = G.level = G.over = null; sound.quiet(); clear(); shut(); $('hud').hidden = true; body.classList.remove('play'); $('toasts').innerHTML = ''; full(false);
    const miss = [...new Set(L.flatMap(l => (D.levels[l.id] || {}).miss || []))].slice(0, 5), next = L.findIndex(l => !(D.levels[l.id] || {}).stars), broken = G.mode === 'load';
    $('menu').firstChild.innerHTML = `<header><a href="../#practise">← Din väg till körkort</a><h1 id="menu-h" tabindex="-1">Körspelet</h1><p>Nio banor, från lugna gator till uppkörning. Du sitter bakom ratten, och de andra i trafiken följer reglerna. Gör du ett allvarligt misstag får du se det ovanifrån, med regeln som gäller.</p></header>
      <ol class="levels">${L.map((l, i) => { const d = D.levels[l.id]; return `<li><button type="button" class="level${l.exam ? ' exam' : ''}" data-do="brief" data-v="${l.id}"${broken ? ' disabled' : ''}><span class="nr" aria-hidden="true">${i + 1}</span><h2>${esc(l.title)}</h2><p>${esc(l.about)}</p>${d ? `<span>${star(d.stars)} ${l.exam ? `<span class="small">${d.stars ? 'Godkänd' : 'Senast: underkänd'}</span>` : ''}</span>` : `<span class="small muted">${i === next ? 'Börja här' : 'Inte körd än'}</span>`}</button></li>`; }).join('')}</ol>
      <div class="two">${miss.length ? `<section class="panel"><h2>Från dina senaste körningar</h2><ul class="list">${miss.map(id => `<li><span>${esc(RULES[id].t)}</span><span class="small">${lesson(RULES[id].l)}</span></li>`).join('')}</ul></section>` : ''}<section class="panel"><h2>Så kör du</h2>${controls()}</section><section class="panel"><h2>Inställningar</h2>${settings()}</section></div>
      <p class="small" style="color:#dfe6ea;max-width:70ch">I spelet övar du regler, blick och planering. Bilen är enklare än en riktig, så spelet ersätter inte övningskörning. Resultaten sparas bara i den här webbläsaren.</p>`;
    $('menu').hidden = false; if (V && !broken) backdrop(); if (was) $('menu').querySelector(`.level[data-v="${was}"]`)?.focus();
  }
  /* A still picture behind the menu */
  function backdrop() { const S = new Sim(W, L[0], { seed: 1 }); S.me.s = 118; S.me.place(); size(); V.sky('klart'); G.still = S; for (let i = 0; i < 2; i++) V.frame(S, { mode: 'out', yaw: .5, pitch: .05, dt: 0 }); }

  act.menu = () => menu(); act.brief = id => {
    const l = L.find(q => q.id === id); G.mode = 'brief'; G.level = null; shut(); open('dlg', `<div class="panel sheet"><p class="small muted">Bana ${L.indexOf(l) + 1} av ${L.length}</p><h1 id="dlg-h">${esc(l.title)}</h1><p>${esc(l.about)}</p><div class="stack" style="gap:8px"><h3>${l.exam ? 'Tänk på' : 'Det här övar du'}</h3><ul class="learn">${l.learn.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>${l.exam ? '<p class="small">Du blir underkänd för ett allvarligt misstag eller fem mindre. Det är spelets egen gräns. På det riktiga körprovet bedömer förarprövaren hela körningen, och provet börjar med en säkerhetskontroll av bilen.</p>' : ''}${D.levels[id] ? '' : `<div class="stack" style="gap:8px"><h3>Så kör du</h3>${controls()}</div>`}<div class="row"><button type="button" class="btn primary" data-do="go" data-v="${id}">Kör</button><button type="button" class="btn" data-do="menu">Alla banor</button></div></div>`);
  };
  act.go = id => {
    const l = G.level = L.find(q => q.id === id); G.run = (D.levels[id] || {}).runs | 0; G.sim = new Sim(W, l, { seed: G.run % 60 + 1, manual: D.set.manual }); G.over = null; G.hold = G.end = 0; G.faults = []; for (const k in hud) delete hud[k]; clear(); shut(); $('toasts').innerHTML = ''; $('tip').hidden = true; body.classList.add('play'); body.classList.toggle('touch', touch); $('hud').hidden = false; pads(); $('wait').hidden = true; V.view.lag = null; V.sky(l.sky || (l.night ? 'natt' : 'klart'), l.ice ? 1 : 0); size(); sound.set(D.set.sound); G.mode = 'drive'; document.activeElement?.blur?.(); if (touch) full(true);
    if (l.exam) { toast('', 'Förarprövaren', 'Hej! Jag säger till i god tid vart du ska köra. Säger jag ingenting kör du rakt fram.', 9000); }
  };
  act.again = () => act.go(G.level.id); act.next = () => act.brief(L[L.indexOf(G.level) + 1].id);

  function pause() { if (G.mode !== 'drive') return; G.mode = 'pause'; clear(); sound.quiet(); open('dlg', `<div class="panel sheet"><h1 id="dlg-h">Paus</h1><div class="row"><button type="button" class="btn primary" data-do="resume">Fortsätt</button><button type="button" class="btn" data-do="again">Börja om banan</button><button type="button" class="btn" data-do="menu">Alla banor</button></div><h2>Så kör du</h2>${controls()}<h2>Inställningar</h2>${settings()}</div>`); }
  function resume() { shut(); G.mode = 'drive'; last = 0; document.activeElement?.blur?.(); } act.resume = resume; $('pause').addEventListener('click', () => { sound.start(); pause(); });

  /* ---- Mistakes ---- */
  const WHO = { car: 'Bilen', van: 'Skåpbilen', bus: 'Bussen', truck: 'Lastbilen', tractor: 'Traktorn', bike: 'Cyklisten', walker: 'Den gående', animal: 'Älgen', train: 'Tåget' };
  function fault(f, o) {
    const S = G.sim, P = S.me, R = RULES[f.id]; if (!R) return; G.faults.push(f); if (S.exam) return; if (!f.hard) { toast('bad', R.t + (f.info ? `: ${f.info}` : ''), R.w, 8000); sound.bad(); return; }
    G.mode = 'fault'; clear(); sound.quiet(); sound.bad(); const near = o && o.x != null && hypot(o.x - P.x, o.z - P.z) < 90 ? o : null, d = near ? hypot(near.x - P.x, near.z - P.z) : 0, lane = -P.lane * 3.75, /* outside it: the arrow shows where the lane is */ marks = [V.band(P.path, P.s - 13, P.s + 17, abs(P.off - lane) > 1.9 ? lane : P.off, '#2f8fe0')]; if (near && near.path && near.path.at) { const slow = near.kind === 'walker' || near.kind === 'animal'; marks.push(V.band(near.path, near.s - (slow ? 5 : 12), near.s + (slow ? 7 : 15), near.off || 0, '#f08a24', slow ? .28 : .45)); }
    const up = innerHeight > innerWidth, c = near || P, ahead = near ? 0 : 6, size = clamp(d * 1.25 + 20, 30, 95) * (up ? 1.25 : 1), cover = up ? 0 : min(.54, 500 / innerWidth), aside = cover * (cover > .45 ? .5 : .3) * .93 * size * innerWidth / innerHeight; // leaves room for the text on the right
    G.over = { x: (P.x + c.x) / 2 + cos(P.h) * ahead - sin(P.h) * aside, z: (P.z + c.z) / 2 + sin(P.h) * ahead + cos(P.h) * aside, h: P.h, size, f: 0, to: 1, marks }; $('hud').hidden = true;
    const who = near && WHO[near.type || near.kind], crash = /^krock|^av-vagen$/.test(f.id); open('fault', `<div class="panel sheet"><h2 id="fault-h">${esc(R.t)}</h2>${f.info ? `<p><strong>${esc(f.info)}</strong></p>` : ''}<p>${esc(R.w)}</p>${who ? `<p class="legend"><span><i style="background:#45bdf0"></i>Du</span><span><i style="background:#ffc93c"></i>${who}</span></p>` : ''}<p class="small">${lesson(R.l)}</p><div class="row"><button type="button" class="btn primary" data-do="retry">Försök igen</button>${crash ? '' : '<button type="button" class="btn" data-do="carry">Kör vidare</button>'}<button type="button" class="btn" data-do="menu">Avsluta</button></div></div>`);
  }
  const back = text => { shut(); $('hud').hidden = false; G.mode = 'drive'; G.hold = 1.15; $('wait').hidden = false; $('wait').firstChild.textContent = text; for (const k of ['tip', 'todo', 'nav']) delete hud[k]; if (G.over) { G.over.to = 0; G.over.f = min(G.over.f, 1); } document.activeElement?.blur?.(); };
  act.retry = () => { G.sim.rewind(); G.sim.ev.length = 0; if (G.over) { V.drop(G.over.marks); G.over = null; } back('Ett försök till'); }; act.carry = () => back('Kör vidare');

  function events(S) {
    for (const e of S.ev.splice(0)) {
      if (e.t === 'fault') { fault(e.f, e.o); if (S.exam && /^krock/.test(e.f.id) && !S.over) { S.over = 'krock'; G.end = 1.5; } } else if (e.t === 'horn') sound.horn(); else if (e.t === 'crash') sound.crash(); else if (e.t === 'good') { if (!S.exam && e.x.praise && PRAISE[e.x.kind]) { toast('good', PRAISE[e.x.kind], '', 3200); sound.good(); } }
      else if (e.t === 'tip') { if (!S.exam && D.set.tips) toast('', { go: 'Det är fritt', faster: 'Öka farten', high: 'Slå på helljuset' }[e.id], { go: 'Du kan köra.', faster: `Gränsen är ${S.limit}. Kör inte onödigt långsamt när det är fritt.`, high: touch ? 'Vägen är mörk och du möter ingen.' : 'Vägen är mörk och du möter ingen. Tryck på F.' }[e.id], 4500); }
      else if (e.t === 'note' && e.id === 'omkord') { toast('good', 'Du har kört om lastbilen', '', 3200); sound.good(); } else if (G.mode !== 'drive') continue; else if (e.t === 'missed') redo('En bit tillbaka'); else if (e.t === 'lost') { toast('', e.road ? 'Du kom utanför vägen' : 'Det blev fel väg', 'Vi spolar tillbaka en bit.', 5000); redo('En bit tillbaka'); } else if (e.t === 'finish') G.end = .01;
    }
  }
  const redo = text => { if (G.mode !== 'drive') return; G.sim.rewind(); G.sim.ev.length = 0; back(text); };

  /* ---- The result ---- */
  function result() {
    const S = G.sim, l = G.level, F = G.faults, hard = F.filter(f => f.hard).length, small = F.length - hard, fail = l.exam && (hard > 0 || small > 4), stars = fail ? 0 : hard ? 1 : small === 0 ? 3 : small <= 2 ? 2 : 1, old = D.levels[l.id] || { stars: 0, runs: 0 }, group = new Map(); for (const f of F) { const g = group.get(f.id); if (g) { g.n++; if (f.info) g.info = f.info; } else group.set(f.id, { id: f.id, n: 1, info: f.info, hard: f.hard }); }
    D.levels[l.id] = { stars: l.exam ? (fail && !old.stars ? 0 : max(stars, old.stars)) : max(stars, old.stars), runs: old.runs + 1, miss: [...group.keys()] }; save(); G.mode = 'result'; sound.quiet(); clear(); if (stars === 3) sound.win(); else if (!fail) sound.good(); $('hud').hidden = true; const good = [...new Set(S.goods)], i = L.indexOf(l), list = [...group.values()].sort((a, b) => b.hard - a.hard || b.n - a.n), n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
    const head = l.exam ? `<h1 id="dlg-h" class="verdict ${fail ? 'no' : 'yes'}">${fail ? 'Underkänd' : 'Godkänd'}</h1>` : `<h1 id="dlg-h">${esc(l.title)}</h1>`, sum = S.over === 'krock' ? 'Förarprövaren avbröt provet efter kollisionen.' : !F.length ? 'Inga misstag. Bra kört!' : `${[hard ? n(hard, 'allvarligt misstag', 'allvarliga misstag') : '', small ? n(small, 'mindre misstag', 'mindre misstag') : ''].filter(Boolean).join(' och ')}.${hard ? '' : small < 3 ? ' Bra kört!' : ''}`;
    open('dlg', `<div class="panel sheet">${head}<p>${fail ? '' : star(stars) + ' '}${sum}</p>${stars === 2 && !l.exam ? '<p class="small">Tre stjärnor får du för en körning helt utan misstag.</p>' : ''}${list.length ? `<ul class="list">${list.map(g => { const R = RULES[g.id]; return `<li><span><strong>${esc(R.t)}</strong> ${g.n > 1 ? `<span class="small">${g.n} gånger</span> ` : ''}<span class="tag${g.hard ? ' hard' : ''}">${g.hard ? 'Allvarligt' : 'Mindre'}</span></span><span class="small">${g.info ? esc(g.info) + '. ' : ''}${esc(R.w)}</span><span class="small">${lesson(R.l)}</span></li>`; }).join('')}</ul>` : ''}${good.length ? `<p class="small"><strong>Det här gick bra:</strong> ${esc(good.join(', '))}.</p>` : ''}${l.exam ? '<p class="small">Gränsen är spelets egen. På det riktiga körprovet bedömer förarprövaren hela körningen.</p>' : ''}<div class="row">${i + 1 < L.length ? `<button type="button" class="btn${stars > 1 ? ' primary' : ''}" data-do="next">Nästa bana</button>` : ''}<button type="button" class="btn${stars > 1 && i + 1 < L.length ? '' : ' primary'}" data-do="again">Kör igen</button><button type="button" class="btn" data-do="menu">Alla banor</button></div></div>`);
  }

  /* ---- The loop ---- */
  const SPOTS = { side: { mid: [.3, .77], left: [-.83, -.12], right: [.83, -.12] }, touch: { mid: [.26, .77], left: [-.06, .77], right: [.575, .77] }, tall: { mid: [0, .5], left: [-.72, -.1], right: [.72, -.1] } };
  const size = () => { const c = $('road'), k = min(devicePixelRatio || 1, touch ? 1.75 : 2); V.resize(c.clientWidth * k, c.clientHeight * k); }; let last = 0, slow = 0, frames = 0, rest = 0;
  const cut = { ms: 0, from: 1, vain: 0, off: false };
  function pace(dt) { // fewer pixels if the computer cannot keep up
    slow += dt; if (++frames < 45) return; const ms = slow / frames * 1000; slow = frames = 0;
    if (ms < 25) { cut.ms = cut.vain = 0; if (ms < 17.4 && V.scale < 1 && ++rest > 12) { rest = 0; V.scale = min(1, V.scale * 1.1); size(); } return; }
    if (cut.off || V.scale <= .45) return; if (cut.ms && ms > cut.ms * .9) cut.vain++; else cut.vain = 0; if (!cut.ms) cut.from = V.scale;
    if (cut.vain > 1) { cut.off = true; V.scale = cut.from; } else { cut.ms = ms; V.scale = max(.45, V.scale * .82); } size(); // no gain twice in a row: the browser itself holds back, for example to save the battery
  }
  function loop(now) {
    requestAnimationFrame(loop); if (!V) return; const real = last ? (now - last) / 1000 : 1 / 60, dt = min(real, .1); last = now; const S = G.sim, busy = G.mode === 'drive' || G.mode === 'fault'; if (!S || !busy) return;
    if (G.mode === 'drive') {
      if (G.hold > 0) { G.hold -= dt; if (G.hold <= 0) $('wait').hidden = true; } else { const n = ceil(dt / (1 / 60) - .02) || 1, inp = input(dt); body.classList.toggle('looking', !!inp.look || inp.yaw != null); for (let i = 0; i < n && G.mode === 'drive' && !S.over && G.hold <= 0; i++) { S.step(dt / n, inp); if (S.ev.length) events(S); } if (G.end && (G.end -= dt) <= 0) { G.end = 0; result(); return; } } if (G.mode === 'drive') { show(S); sound.drive(S.me, G.level.ice); }
    }
    const o = G.over; if (o) { o.f = clamp(o.f + (o.to ? dt / 1 : -dt / .7), 0, 1); if (!o.to && !o.f) { V.drop(o.marks); G.over = null; } } if (G.mode === 'fault' && o && o.f >= 1 && (G.fade = (G.fade + 1) % 12)) return; if (G.mode === 'drive' && real < .2) pace(real);
    V.frame(S, { mode: D.set.out ? 'out' : 'in', dt: G.mode === 'drive' ? dt : 1 / 60, over: G.over, spots: innerHeight > innerWidth ? SPOTS.tall : touch ? SPOTS.touch : SPOTS.side });
  }
  addEventListener('resize', () => { if (!V) return; size(); if (G.mode === 'menu' || G.mode === 'brief') { if (G.still) V.frame(G.still, { mode: 'out', yaw: .5, pitch: .05, dt: 0 }); } else if (G.sim) V.frame(G.sim, { mode: D.set.out ? 'out' : 'in', dt: 0, over: G.over }); });
  $('road').addEventListener('webglcontextlost', e => { e.preventDefault(); V = null; if (performance.now() > 15000) location.reload(); else { menu(); note('Grafiken slutade svara. Stäng andra flikar och ladda om sidan.'); } });

  /* Start: the list is shown at once, the world is built right after */
  body.classList.toggle('touch', touch); $('bl').innerHTML = ICON.bl; $('br').innerHTML = ICON.br; $('beam').innerHTML = ICON.hi; sound.set(D.set.sound); menu(); const note = t => { const p = document.createElement('p'); p.className = 'panel'; p.id = 'note'; p.textContent = t; $('note')?.remove(); if (t) $('menu').querySelector('header').after(p); }; note('Bygger upp staden …');
  setTimeout(async () => { try { W = KS.build(KS.MAP); KS.dress(W); const v = new KS.View($('road')); await v.load(W); V = v; G.mode = 'menu'; menu(); KS.game = { G, D, V, W, act }; requestAnimationFrame(loop); } catch (e) { console.error(e); note(/webgl2/.test(e.message) ? 'Spelet behöver WebGL 2, och det är inte på i den här webbläsaren. Prova en nyare webbläsare eller slå på maskinvaruacceleration i inställningarna.' : 'Spelet kunde inte starta. Ladda om sidan, eller prova en annan webbläsare.'); } }, 30);
})();

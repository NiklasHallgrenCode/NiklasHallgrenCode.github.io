/* All sound is made here: engine, road, indicator, horn. Nothing is downloaded. Also the voice, if the browser has a Swedish one. */
(() => {
  const KS = window.KS, { clamp } = KS; let C = null, out, eng, road, noise, on = true, voice = null;
  const tone = (f, at, len, vol, type = 'sine', to = f) => { if (!C || !on) return; const o = C.createOscillator(), g = C.createGain(), t = C.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.setTargetAtTime(0, t + len * .6, len * .2); o.connect(g).connect(out); o.start(t); o.stop(t + len * 1.6); };
  const hiss = (at, len, vol, f, type = 'lowpass') => { if (!C || !on) return; const s = C.createBufferSource(), q = C.createBiquadFilter(), g = C.createGain(), t = C.currentTime + at; s.buffer = noise; s.loop = true; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(q).connect(g).connect(out); s.start(t); s.stop(t + len); };
  const find = () => { try { voice = speechSynthesis.getVoices().find(v => /^sv/i.test(v.lang)) || null; } catch { voice = null; } };
  if ('speechSynthesis' in window) { find(); speechSynthesis.addEventListener?.('voiceschanged', find); }

  KS.sound = {
    get voice() { return !!voice; },
    /* Browsers only allow sound after a click or a key */
    start() {
      if (C) { if (C.state === 'suspended') C.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; C = new A(); out = C.createGain(); out.gain.value = on ? .8 : 0; out.connect(C.destination);
      noise = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const f = C.createBiquadFilter(), g = C.createGain(), a = C.createOscillator(), b = C.createOscillator(), h = C.createGain(); a.type = 'sawtooth'; b.type = 'triangle'; h.gain.value = .55; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0; a.connect(f); b.connect(h).connect(f); f.connect(g).connect(out); a.start(); b.start(); eng = { a, b, f, g };
      const s = C.createBufferSource(), q = C.createBiquadFilter(), w = C.createGain(); s.buffer = noise; s.loop = true; q.type = 'bandpass'; q.frequency.value = 300; q.Q.value = .5; w.gain.value = 0; s.connect(q).connect(w).connect(out); s.start(); road = { q, w };
    },
    set(v) { on = v; if (C) out.gain.setTargetAtTime(v ? .8 : 0, C.currentTime, .04); },
    /* Follows your car, once per picture. P null: silence. */
    drive(P, ice) {
      if (!C) return; const t = C.currentTime, v = P ? Math.abs(P.v) : 0, w = P ? P.rev : 0, run = P && P.on, f = clamp(w, 12, 700) / Math.PI; // four cylinders: two bangs for each turn of the engine
      eng.a.frequency.setTargetAtTime(f, t, .04); eng.b.frequency.setTargetAtTime(f / 2, t, .04); eng.f.frequency.setTargetAtTime(150 + (P ? P.gas : 0) * 300 + w * .8, t, .06); eng.g.gain.setTargetAtTime(run ? .05 + P.gas * .06 : w > 5 ? .03 : 0, t, run ? .09 : .05);
      road.q.frequency.setTargetAtTime(220 + v * 17, t, .1); road.w.gain.setTargetAtTime(P ? Math.min(.2, v * v * .00028 + v * .0016) * (ice ? .7 : 1) + (P.slip ? .16 : 0) : 0, t, .1);
    },
    tick(up) { tone(up ? 1500 : 1150, 0, .018, .16, 'square'); }, horn() { for (const f of [392, 494]) tone(f, 0, .55, .11, 'square'); }, crash() { hiss(0, .7, .8, 900); tone(90, 0, .3, .5, 'sine', 40); },
    /* The gearbox: starting the engine, an engine that dies, the lever, a gear that does not go in, the parking brake */
    starter() { for (let i = 0; i < 6; i++) { tone(118 + i * 5, i * .11, .07, .14, 'sawtooth', 92 + i * 5); hiss(i * .11, .06, .05, 900); } }, stall() { for (let i = 0; i < 3; i++) tone(62 - i * 9, i * .09, .08, .32, 'triangle', 34); }, lever() { hiss(0, .035, .16, 1500, 'bandpass'); tone(210, .012, .03, .1, 'triangle', 120); }, grind() { hiss(0, .32, .22, 2300, 'bandpass'); tone(150, 0, .26, .06, 'sawtooth', 132); }, ratchet(on) { for (let i = 0; i < (on ? 4 : 1); i++) hiss(i * .045, .02, .22, 2600, 'bandpass'); },
    good() { tone(660, 0, .12, .12); tone(990, .1, .2, .12); }, bad() { tone(330, 0, .16, .15, 'triangle'); tone(247, .15, .26, .15, 'triangle'); }, bell() { tone(1050, 0, .22, .07, 'triangle'); }, win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .28, .12)); },
    say(text, cut = true) { if (!voice) return; try { if (cut) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = 1.05; speechSynthesis.speak(u); } catch { /* no voice */ } },
    quiet() { try { speechSynthesis.cancel(); } catch { /* no voice */ } this.drive(null); }
  };
})();

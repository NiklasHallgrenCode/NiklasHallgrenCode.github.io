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
      if (!C) return; const t = C.currentTime, v = P ? P.v : 0, top = [0, 4.5, 9, 14.5, 21, 45]; let k = 1; while (k < 5 && v > top[k]) k++; const r = clamp((v - top[k - 1]) / (top[k] - top[k - 1]), 0, 1), rpm = v < .3 ? 820 : 1150 + r * 1250 + (P ? P.gas * 260 : 0), f = rpm / 60 * 2;
      eng.a.frequency.setTargetAtTime(f, t, .07); eng.b.frequency.setTargetAtTime(f / 2, t, .07); eng.f.frequency.setTargetAtTime(170 + (P ? P.gas : 0) * 330 + v * 5, t, .08); eng.g.gain.setTargetAtTime(P ? .05 + P.gas * .06 : 0, t, .09);
      road.q.frequency.setTargetAtTime(220 + v * 17, t, .1); road.w.gain.setTargetAtTime(P ? Math.min(.2, v * v * .00028 + v * .0016) * (ice ? .7 : 1) + (P.slip ? .16 : 0) : 0, t, .1);
    },
    tick(up) { tone(up ? 1500 : 1150, 0, .018, .16, 'square'); }, horn() { for (const f of [392, 494]) tone(f, 0, .55, .11, 'square'); }, crash() { hiss(0, .7, .8, 900); tone(90, 0, .3, .5, 'sine', 40); },
    good() { tone(660, 0, .12, .12); tone(990, .1, .2, .12); }, bad() { tone(330, 0, .16, .15, 'triangle'); tone(247, .15, .26, .15, 'triangle'); }, bell() { tone(1050, 0, .22, .07, 'triangle'); }, win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .28, .12)); },
    say(text, cut = true) { if (!voice) return; try { if (cut) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = 1.05; speechSynthesis.speak(u); } catch { /* no voice */ } },
    quiet() { try { speechSynthesis.cancel(); } catch { /* no voice */ } this.drive(null); }
  };
})();

// Tiny Heroes, Big Loot: sound effects made with Web Audio (no sound files).
// Sounds only start after a first tap (browsers require it); TinyHeroesSFX.unlock() is called on every click.
(function () {
  let ctx = null, master = null, on = true;
  function ensure() {
    if (!on) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
        ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => { });
    } catch (e) { return null; }
    return ctx;
  }
  const now = () => ctx.currentTime;
  // one note with a quick attack and exponential decay
  function tone(f, at, dur, o) {
    o = o || {}; const c = ensure(); if (!c) return;
    const t0 = now() + (at || 0), osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = f * 0.03; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    const v = o.vol == null ? 0.25 : o.vol;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + (o.atk || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let out = g;
    if (o.lp) { const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; g.connect(f2); out = f2; }
    osc.connect(g); out.connect(master); osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  // filtered noise burst (whoosh, rattle, thud)
  let nbuf = null;
  function noise(at, dur, o) {
    o = o || {}; const c = ensure(); if (!c) return;
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = now() + (at || 0), src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = nbuf; src.loop = true;
    f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t0); f.Q.value = o.q || 1;
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    const v = o.vol == null ? 0.2 : o.vol;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + (o.atk || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.05);
  }
  const N = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, C6: 1047, E6: 1319, G6: 1568 };
  const S = {
    click() { tone(660, 0, 0.06, { type: 'triangle', vol: 0.06 }); },
    door() { // creaky hinge then a whoosh of air
      tone(95, 0, 0.55, { type: 'sawtooth', to: 150, vol: 0.05, lp: 700, vib: 13 });
      noise(0, 0.5, { f: 500, to: 1400, q: 6, vol: 0.08 });
      noise(0.35, 0.35, { type: 'highpass', f: 800, to: 3000, vol: 0.1 });
    },
    flip() { noise(0, 0.14, { f: 2500, to: 6000, q: 1.5, vol: 0.18 }); tone(880, 0.06, 0.12, { type: 'triangle', vol: 0.05 }); },
    reveal() { [N.C5, N.E5, N.G5].forEach((f, i) => tone(f, i * 0.05, 0.35, { type: 'triangle', vol: 0.07 })); },
    dice() { // rattle while tumbling, thuds on each bounce (matches the 1.6 s animation)
      for (let i = 0; i < 14; i++) noise(0.05 + i * 0.075 + Math.random() * 0.03, 0.035, { f: 2800 + Math.random() * 1500, q: 4, vol: 0.12 });
      [0.67, 1.15, 1.49].forEach((t, i) => { tone(150, t, 0.12, { to: 60, vol: 0.28 - i * 0.07 }); noise(t, 0.06, { f: 900, q: 1, vol: 0.12 - i * 0.03 }); });
    },
    escape() { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, i * 0.09, 0.28, { type: 'triangle', vol: 0.16 })); },
    caught() { [392, 370, 349, 294].forEach((f, i) => tone(f, i * 0.32, i === 3 ? 0.9 : 0.3, { type: 'sawtooth', vol: 0.09, lp: 900, vib: i === 3 ? 6 : 0, to: i === 3 ? 260 : null })); },
    levelUp() { // fanfare, held chord, sparkles
      [N.G4, N.C5, N.E5].forEach((f, i) => tone(f, i * 0.12, 0.2, { type: 'square', vol: 0.06, lp: 2500 }));
      [N.C5, N.E5, N.G5, N.C6].forEach(f => tone(f, 0.38, 0.9, { type: 'triangle', vol: 0.09 }));
      tone(N.G5, 0.38, 0.9, { type: 'square', vol: 0.03, lp: 2000 });
      for (let i = 0; i < 6; i++) tone(2000 + Math.random() * 2000, 0.5 + i * 0.07, 0.15, { type: 'sine', vol: 0.04 });
    },
    coins(n) { for (let i = 0; i < Math.min(n || 1, 6); i++) { tone(2400, i * 0.12, 0.18, { type: 'triangle', vol: 0.08 }); tone(3200, i * 0.12 + 0.04, 0.22, { type: 'triangle', vol: 0.06 }); } },
    levelSmall() { tone(N.E5, 0, 0.12, { type: 'triangle', vol: 0.1 }); tone(N.A5, 0.1, 0.25, { type: 'triangle', vol: 0.1 }); },
    levelDown() { [600, 450, 300].forEach((f, i) => tone(f, i * 0.11, 0.14, { type: 'square', vol: 0.05, lp: 1500 })); },
    curse() { tone(330, 0, 0.8, { type: 'sine', to: 170, vol: 0.12, vib: 7 }); tone(495, 0.05, 0.7, { type: 'sine', to: 250, vol: 0.06, vib: 9 }); noise(0, 0.6, { f: 400, to: 200, q: 3, vol: 0.05 }); },
    equip() { tone(1300, 0, 0.12, { type: 'square', vol: 0.05, lp: 4000 }); tone(1950, 0.03, 0.2, { type: 'triangle', vol: 0.07 }); },
    power() { tone(300, 0, 0.3, { type: 'triangle', to: 900, vol: 0.1 }); tone(N.E6, 0.25, 0.2, { type: 'sine', vol: 0.05 }); },
    growl() { tone(90, 0, 0.5, { type: 'sawtooth', to: 70, vol: 0.12, lp: 500, vib: 18 }); noise(0, 0.4, { f: 300, q: 2, vol: 0.06 }); },
    fight() { tone(130, 0, 0.18, { to: 50, vol: 0.32 }); noise(0, 0.08, { f: 1500, q: 0.8, vol: 0.12 }); tone(130, 0.16, 0.18, { to: 50, vol: 0.22 }); },
    deal() { noise(0, 0.11, { f: 1800, to: 4200, q: 1.2, vol: 0.09 }); tone(1400, 0.07, 0.05, { type: 'triangle', vol: 0.03 }); },
    whoosh() { noise(0, 0.4, { type: 'highpass', f: 400, to: 4000, vol: 0.12 }); },
    gameWin() { const m = [N.C5, N.C5, N.C5, N.C5, N.A4, N.B4, N.C5, N.B4, N.C5]; const d = [0.12, 0.12, 0.12, 0.35, 0.35, 0.35, 0.22, 0.12, 0.8]; let t = 0; m.forEach((f, i) => { tone(f, t, d[i] + 0.05, { type: 'square', vol: 0.06, lp: 2500 }); tone(f / 2, t, d[i] + 0.05, { type: 'triangle', vol: 0.06 }); t += d[i]; }); this.coins(4); }
  };
  window.TinyHeroesSFX = {
    play(name, arg) { try { if (on && S[name]) S[name](arg); } catch (e) { console.warn('sfx', name, e); } },
    unlock() { ensure(); },
    set(v) { on = !!v; if (!on && ctx) { try { ctx.suspend(); } catch (e) { } } else ensure(); },
    get on() { return on; }
  };
})();

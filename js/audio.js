/* Звук: всё синтезируется Web Audio API — никаких файлов.
   Патефон (музыкальная шкатулка + треск пластинки), куранты, звуки бумаги,
   стекла, печатной машинки, салюта и телевизора. */
(function () {
  'use strict';

  let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
  const state = { sfx: false, music: false };
  let musicTimer = null, crackleNode = null, mp3 = null, nextNoteTime = 0, noteIndex = 0;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.55; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }

  const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

  /* ---------- Музыкальная шкатулка ---------- */
  function boxNote(midi, t, dur, vel, bus) {
    const f = hz(midi);
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(vel, t + 0.004);
    out.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.6, dur * 2.6));
    out.connect(bus);
    [[1, 1], [2.0, 0.28], [3.01, 0.12], [5.4, 0.05]].forEach(([m, a]) => {
      const o = ctx.createOscillator();
      o.type = 'sine'; o.frequency.value = f * m;
      const g = ctx.createGain(); g.gain.value = a;
      o.connect(g).connect(out);
      o.start(t); o.stop(t + Math.max(0.7, dur * 2.8));
    });
  }

  // «В лесу родилась ёлочка» (Л. Бекман, 1905). [midi, восьмые]
  const G4 = 67, C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79, A5 = 81;
  const MELODY = [
    [G4,1],[E5,1],[E5,1],[D5,1],[E5,1],[C5,1],[G4,1],[G4,1],
    [G4,1],[E5,1],[E5,1],[F5,1],[D5,1],[G5,3],
    [G5,1],[A5,1],[A5,1],[F5,1],[F5,1],[E5,1],[D5,1],[C5,1],
    [G4,1],[E5,1],[E5,1],[D5,1],[E5,1],[C5,3]
  ];
  // Бас по тактам (2/4 → 4 восьмые на такт)
  const BASS = [48, 48, 48, 55, 53, 55, 55, 48];
  const EIGHTH = 0.27;

  function scheduleMusic() {
    while (nextNoteTime < ctx.currentTime + 0.4) {
      const [m, len] = MELODY[noteIndex % MELODY.length];
      if (m) boxNote(m, nextNoteTime, EIGHTH * len, 0.22, musicBus);
      const beatsSoFar = MELODY.slice(0, noteIndex % MELODY.length).reduce((s, n) => s + n[1], 0);
      if (len && beatsSoFar % 4 === 0) {
        const bar = Math.floor(beatsSoFar / 4) % BASS.length;
        boxNote(BASS[bar], nextNoteTime, EIGHTH * 3, 0.12, musicBus);
        boxNote(BASS[bar] + 12 + (bar % 2 ? 4 : 7), nextNoteTime + EIGHTH * 2, EIGHTH, 0.06, musicBus);
      }
      nextNoteTime += EIGHTH * len;
      noteIndex++;
      if (noteIndex % MELODY.length === 0) nextNoteTime += EIGHTH * 2; // вздох между куплетами
    }
  }

  function startCrackle() {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 2400; hp.Q.value = 0.6;
    const g = ctx.createGain(); g.gain.value = 0.018;
    src.connect(hp).connect(g).connect(musicBus);
    src.start();
    // редкие щелчки пластинки
    const pops = setInterval(() => {
      if (!state.music) return;
      if (Math.random() < 0.55) click(ctx.currentTime + Math.random() * 0.3, 0.05 + Math.random() * 0.08, musicBus, 3000);
    }, 380);
    crackleNode = { stop() { try { src.stop(); } catch (e) {} clearInterval(pops); } };
  }

  function click(t, vol, bus, freq) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = freq || 2000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
    s.connect(f).connect(g).connect(bus || sfxBus);
    s.start(t, Math.random()); s.stop(t + 0.02);
  }

  function startMusic(src) {
    if (!ensure()) return false;
    state.music = true;
    if (src) {
      if (!mp3) { mp3 = new Audio(src); mp3.loop = true; mp3.volume = 0.6; }
      mp3.play().catch(() => {});
    } else {
      nextNoteTime = ctx.currentTime + 0.6; noteIndex = 0;
      clearInterval(musicTimer);
      musicTimer = setInterval(scheduleMusic, 120);
    }
    startCrackle();
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    musicBus.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 0.8);
    return true;
  }

  function stopMusic() {
    state.music = false;
    clearInterval(musicTimer); musicTimer = null;
    if (mp3) mp3.pause();
    if (crackleNode) { crackleNode.stop(); crackleNode = null; }
  }

  function duck(on) { // приглушить музыку на время курантов
    if (!ctx) return;
    const v = on ? 0.12 : 0.55;
    musicBus.gain.setTargetAtTime(v, ctx.currentTime, 0.3);
    if (mp3) mp3.volume = on ? 0.15 : 0.6;
  }

  /* ---------- Эффекты ---------- */
  const can = () => state.sfx && ensure();

  function bell(t, base, vol, len) {
    const parts = [[0.5, 0.5], [1, 1], [1.19, 0.45], [1.56, 0.3], [2, 0.38], [2.51, 0.18], [2.66, 0.2], [3.01, 0.12], [4.1, 0.06]];
    const out = ctx.createGain(); out.connect(sfxBus);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    out.gain.exponentialRampToValueAtTime(0.0001, t + len);
    parts.forEach(([m, a]) => {
      const o = ctx.createOscillator(); o.frequency.value = base * m;
      const g = ctx.createGain();
      g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len / (0.6 + m * 0.4));
      o.connect(g).connect(out); o.start(t); o.stop(t + len);
    });
  }

  const sfx = {
    rip() {
      if (!can()) return;
      const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9;
      f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(3200, t + 0.35);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
      for (let i = 0; i < 14; i++) g.gain.setValueAtTime(0.15 + Math.random() * 0.35, t + i * 0.024);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      s.connect(f).connect(g).connect(sfxBus); s.start(t, Math.random()); s.stop(t + 0.45);
    },
    paper() {
      if (!can()) return;
      const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      s.connect(f).connect(g).connect(sfxBus); s.start(t); s.stop(t + 0.5);
    },
    key() {
      if (!can()) return;
      const t = ctx.currentTime;
      click(t, 0.35, sfxBus, 1200);
      const o = ctx.createOscillator(); o.frequency.value = 160 + Math.random() * 40;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 0.06);
    },
    ding() { if (can()) bell(ctx.currentTime, 1760, 0.12, 1.2); },
    glass() {
      if (!can()) return;
      const t = ctx.currentTime, b = 2200 + Math.random() * 900;
      [1, 2.32, 4.25].forEach((m, i) => {
        const o = ctx.createOscillator(); o.frequency.value = b * m;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.09 / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9 - i * 0.2);
        o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 1);
      });
    },
    sparkle() {
      if (!can()) return;
      [0, 0.08, 0.16, 0.26, 0.38].forEach((d, i) => boxNote([84, 88, 91, 96, 100][i], ctx.currentTime + d, 0.3, 0.12, sfxBus));
    },
    chime(i) { if (can()) bell(ctx.currentTime, i === 'quarter' ? 392 : 98, i === 'quarter' ? 0.25 : 0.55, i === 'quarter' ? 2.5 : 4.5); },
    quarters() {
      if (!can()) return 0;
      const t = ctx.currentTime, notes = [523, 659, 587, 392, 523, 587, 659, 523];
      notes.forEach((f, i) => bell(t + i * 0.55, f / 2, 0.18, 2.4));
      return notes.length * 0.55 + 0.8;
    },
    boom() {
      if (!can()) return;
      const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(120, t + 0.8);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      s.connect(f).connect(g).connect(sfxBus); s.start(t, Math.random()); s.stop(t + 1.3);
      for (let i = 0; i < 10; i++) click(t + 0.35 + Math.random() * 0.8, 0.12, sfxBus, 4000);
    },
    tvOn() {
      if (!can()) return;
      const t = ctx.currentTime, o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(15600, t);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.02, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 1.7);
      click(t, 0.5, sfxBus, 300);
    },
    static(dur) {
      if (!can()) return;
      const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.09, t); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      s.connect(g).connect(sfxBus); s.start(t); s.stop(t + dur);
    },
    knob() { if (can()) { click(ctx.currentTime, 0.4, sfxBus, 500); click(ctx.currentTime + 0.05, 0.25, sfxBus, 900); } }
  };

  window.SND = {
    state,
    unlock: ensure,
    setSfx(on) { state.sfx = on; if (on) ensure(); },
    startMusic, stopMusic, duck,
    pause(hidden) { if (!ctx) return; if (hidden) { ctx.suspend(); if (mp3) mp3.pause(); } else { ctx.resume(); if (mp3 && state.music) mp3.play().catch(() => {}); } },
    sfx
  };
})();

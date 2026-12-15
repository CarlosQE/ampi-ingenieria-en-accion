// Arranque: canvas, bucle de tiempo fijo, audio 8 bits y flujo de pantallas.
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const VW = 320, VH = 180;

  function fit() {
    const w = window.innerWidth, h = window.innerHeight;
    let s = Math.min(w / VW, h / VH);
    if (s >= 2) s = Math.floor(s);
    canvas.style.width = Math.round(VW * s) + 'px';
    canvas.style.height = Math.round(VH * s) + 'px';
    document.documentElement.style.setProperty('--scale', s);
  }
  window.addEventListener('resize', fit);
  fit();

  // ---------- Audio ----------
  let ac = null;
  G.muted = false;
  try { G.muted = localStorage.getItem('insein-ampi-mute') === '1'; } catch { /* nada */ }
  function audio() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  G.ac = () => ac;
  window.addEventListener('pointerdown', audio, { once: false });
  window.addEventListener('keydown', audio, { once: false });
  function tone(f0, f1, dur, type = 'square', vol = 0.06, delay = 0) {
    const a = audio();
    if (!a || G.muted) return;
    const t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.05, hp = 800) {
    const a = audio();
    if (!a || G.muted) return;
    const n = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, n, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = hp;
    s.buffer = buf; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(a.destination);
    s.start();
  }
  const SFX = {
    jump: () => tone(300, 620, 0.12, 'square', 0.04),
    blip: () => tone(1320, 1320, 0.018, 'square', 0.018),
    fail: () => [392, 330, 262, 196].forEach((f, k) => tone(f, f * 0.98, 0.22, 'triangle', 0.08, k * 0.2)),
    pick: () => { tone(660, 660, 0.07, 'square', 0.05); tone(990, 990, 0.1, 'square', 0.05, 0.07); },
    hurt: () => tone(320, 90, 0.3, 'sawtooth', 0.07),
    shock: () => { noise(0.35, 0.08, 1500); tone(110, 60, 0.35, 'sawtooth', 0.06); },
    click: () => tone(800, 800, 0.03, 'square', 0.03),
    open: () => tone(520, 780, 0.08, 'triangle', 0.05),
    measure: () => { tone(1200, 1200, 0.05, 'square', 0.04); tone(1600, 1600, 0.06, 'square', 0.04, 0.06); },
    ok: () => { tone(700, 700, 0.07, 'square', 0.05); tone(1050, 1050, 0.12, 'square', 0.05, 0.08); },
    buzz: () => tone(140, 130, 0.3, 'sawtooth', 0.06),
    breaker: () => { noise(0.05, 0.12, 2000); tone(200, 120, 0.06, 'square', 0.05); },
    lock: () => { tone(900, 900, 0.04, 'square', 0.05); tone(600, 600, 0.06, 'square', 0.05, 0.05); },
    spray: () => noise(0.13, 0.025, 2500),
    motor: () => tone(80, 90, 0.2, 'sawtooth', 0.03),
    door: () => noise(0.12, 0.06, 300),
    clonk: () => { tone(400, 200, 0.08, 'square', 0.06); noise(0.06, 0.05, 3000); },
    clink: () => tone(1800, 1400, 0.05, 'triangle', 0.03),
    alarm: () => { for (let k = 0; k < 6; k++) tone(k % 2 ? 660 : 880, k % 2 ? 660 : 880, 0.18, 'square', 0.04, k * 0.2); },
    win: () => [523, 659, 784, 1047].forEach((f, k) => tone(f, f, 0.14, 'square', 0.05, k * 0.12)),
  };
  G.sfx = n => { try { SFX[n] && SFX[n](); } catch { /* audio no disponible */ } };
  G.toggleMute = () => {
    G.muted = !G.muted;
    try { localStorage.setItem('insein-ampi-mute', G.muted ? '1' : '0'); } catch { /* nada */ }
    if (G.music) G.music.refresh();
    G.ui.toast(G.muted ? 'Sonido desactivado (M)' : 'Sonido activado (M)', 'info');
  };

  // ---------- Flujo ----------
  G.state = 'title';
  G.startLevel = function (i, quick = false) {
    G.ui.hideScreen();
    G.E.load(G.LEVELS[i]);
    G.state = 'play';
    G.music.play(['l1', 'l2', 'l3'][i]);
    if (!quick) G.ui.briefing(i);
  };
  G.toTitle = function () {
    G.state = 'title';
    G.music.play('title');
    G.ui.title();
  };

  // Alarma sonora periódica en el juego
  let alarmT = 0;

  let last = performance.now(), acc = 0;
  const STEP = 1 / 60;
  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    if (G.state === 'play' && !G.ui.blocking()) {
      acc += dt;
      let n = 0;
      while (acc >= STEP && n < 5) { G.E.update(STEP); acc -= STEP; n++; }
      const L = G.E.get();
      if (L && L.alarm && !L.done) { alarmT -= dt; if (alarmT <= 0) { alarmT = 2.4; G.sfx('alarm'); } }
    } else { acc = 0; if (G.E.get()) G.E.flush(); }
    G.E.render(ctx);
    requestAnimationFrame(frame);
  }

  // Fondo animado del menú: nivel 1 de demostración sin jugador activo.
  G.E.load(G.LEVELS[0]);
  G.ui.touch();
  G.toTitle();
  requestAnimationFrame(frame);
})();

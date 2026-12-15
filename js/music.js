// Secuenciador chiptune estilo NES: pulso 25 %, pulso 12,5 % (arpegio), triangular (bajo) y ruido (batería).
// Todas las melodías son composiciones originales para este juego. Los temas de nivel toman la
// forma (tempo, modo menor, bajo saltarín u ostinato, energía) de la música de Toby Fox en
// Undertale, como homenaje, sin reproducir sus melodías.
(function () {
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(n, tr = 0) {
    const m = /^([A-G])(#|b)?(\d)$/.exec(n);
    if (!m) return 0;
    const midi = (+m[3] + 1) * 12 + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + tr;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  const toks = s => s.trim().split(/\s+/);

  // ---------- Temas ----------
  // Cada compás tiene 16 semicorcheas. '.' prolonga la nota anterior y '-' es silencio.
  // Bajo: R = fundamental, O = octava, F = quinta.
  const TRACKS = {
    // Menú: tranquilo, en Do mayor.
    title: {
      bpm: 108, arpVol: 0.022,
      bass: 'R . . . O . . . F . . . O . . .',
      drums: 'k - - - h - - - s - - - h - - h',
      sections: {
        A: [
          ['C2', 'C4 E4 G4', 'E5 . G5 . C6 . . . B5 . G5 . E5 . . .'],
          ['A1', 'A3 C4 E4', 'C5 . E5 . A5 . . . G5 . E5 . C5 . . .'],
          ['F1', 'F3 A3 C4', 'A4 . C5 . F5 . . . E5 . D5 . C5 . . .'],
          ['G1', 'G3 B3 D4', 'B4 . D5 . G5 . . . A5 . B5 . D6 . . .'],
        ],
      },
      order: ['A'],
    },
    // Nivel 1, «Danza del circuito»: rápido y saltarín, en Mi menor, con bajo en octavas.
    l1: {
      bpm: 150, arpVol: 0.02,
      bass: 'R . O . R . O . R . O . R . O .',
      drums: 'k - h - s - h k k - h - s - h h',
      sections: {
        A: [
          ['E2', 'E4 G4 B4', 'E5 - G5 - B5 . A5 G5 F#5 - E5 - D5 . E5 -'],
          ['C2', 'C4 E4 G4', 'C5 - E5 - G5 . F#5 E5 D5 - C5 - B4 . C5 -'],
          ['D2', 'D4 F#4 A4', 'D5 - F#5 - A5 . G5 F#5 E5 - D5 - C#5 . D5 -'],
          ['B1', 'B3 D#4 F#4 A4', 'D#5 . F#5 . B5 . . . A5 . F#5 . D#5 . B4 .'],
        ],
        B: [
          ['A1', 'A3 C4 E4', 'A4 - C5 - E5 - A5 . G5 . E5 . C5 - E5 -'],
          ['E2', 'E4 G4 B4', 'B4 - E5 - G5 - B5 . A5 . G5 . E5 - G5 -'],
          ['C2', 'C4 E4 G4', 'C5 - E5 - G5 - C6 . B5 . G5 . E5 - G5 -'],
          ['B1', 'B3 D#4 F#4', 'F#5 . . . D#5 . . . B4 . . . F#5 . D#5 .'],
        ],
      },
      order: ['A', 'A', 'B', 'A'],
    },
    // Nivel 2, «Alarma en la oficina»: tenso, en La menor, con un motivo que recuerda una sirena.
    l2: {
      bpm: 128, arpVol: 0.018,
      bass: 'R R - R O - R R - R O - R - O -',
      drums: 'k - h - s - h - k - h k s - h -',
      sections: {
        A: [
          ['A1', 'A3 C4 E4', 'A5 . . - E5 - A5 - C6 . B5 . A5 - E5 -'],
          ['F1', 'F3 A3 C4', 'F5 . . - C5 - F5 - A5 . G5 . F5 - C5 -'],
          ['G1', 'G3 B3 D4', 'G5 . . - D5 - G5 - B5 . A5 . G5 - D5 -'],
          ['E2', 'E3 G#3 B3', 'G#5 . . . B5 . . . E6 . D6 . B5 . G#5 .'],
        ],
        B: [
          ['A1', 'A3 C4 E4', 'C6 - B5 - A5 - E5 - C6 - B5 - A5 - G5 -'],
          ['F1', 'F3 A3 C4', 'A5 - G5 - F5 - C5 - A5 - G5 - F5 - E5 -'],
          ['D2', 'D4 F4 A4', 'D5 - F5 - A5 - D6 . . . C6 . A5 . F5 -'],
          ['E2', 'E3 G#3 B3', 'E5 . . . G#5 . . . B5 . . . E6 . . -'],
        ],
      },
      order: ['A', 'B'],
    },
    // Nivel 3, «Bomba al máximo»: tema de jefe final en Re menor, con bajo ostinato en semicorcheas.
    l3: {
      bpm: 160, arpVol: 0.02,
      bass: 'R R O R R F R O R R O R F R O R',
      drums: 'k h s h k k s h k h s h k k s s',
      sections: {
        A: [
          ['D2', 'D4 F4 A4', 'D5 - F5 - A5 - D6 . . - C6 - A5 - F5 -'],
          ['D2', 'D4 F4 A4', 'E5 - F5 - G5 . A5 . - F5 - D5 . E5 - D5'],
          ['C2', 'C4 E4 G4', 'C5 - E5 - G5 - C6 . . - Bb5 - G5 - E5 -'],
          ['C2', 'C4 E4 G4', 'F5 - E5 - D5 . C5 . - E5 - G5 . . - -'],
          ['Bb1', 'Bb3 D4 F4', 'Bb4 - D5 - F5 - Bb5 . . - A5 - F5 - D5 -'],
          ['Bb1', 'Bb3 D4 F4', 'C5 - D5 - F5 . G5 . - F5 - D5 . C5 - Bb4'],
          ['A1', 'A3 C#4 E4', 'A4 - C#5 - E5 - A5 . . - G5 - E5 - C#5 -'],
          ['A1', 'A3 C#4 E4', 'E5 . F5 . G5 . A5 . C#6 . . . A5 . . .'],
        ],
      },
      order: ['A', 'A+12'],
    },
    // Final e informe, «Misión cumplida»: himno luminoso en Sol mayor que sube por etapas,
    // en homenaje a la forma esperanzadora de «Hopes and Dreams».
    fin: {
      bpm: 116, arpVol: 0.022,
      bass: 'R . . . O . . . R . O . F . O .',
      drums: 'k - h - s - h - k - h - s - h h',
      sections: {
        A: [
          ['G1', 'G3 B3 D4', 'D5 . . . G5 . . . B5 . A5 . G5 . . .'],
          ['D2', 'D4 F#4 A4', 'F#5 . . . A5 . . . D6 . C6 . A5 . . .'],
          ['E2', 'E4 G4 B4', 'G5 . . . B5 . . . E6 . D6 . B5 . G5 .'],
          ['C2', 'C4 E4 G4', 'E5 . . . G5 . . . C6 . . . B5 . A5 .'],
          ['G1', 'G3 B3 D4', 'B5 . . . D6 . . . G6 . . . F#6 . D6 .'],
          ['D2', 'D4 F#4 A4', 'A5 . . . F#5 . . . D5 . E5 . F#5 . A5 .'],
          ['C2', 'C4 E4 G4', 'G5 . E5 . C5 . E5 . G5 . A5 . B5 . C6 .'],
          ['D2', 'D4 F#4 A4', 'D6 . . . . . . . A5 . . . F#5 . . .'],
        ],
      },
      order: ['A'],
    },
  };

  // Compila un tema a eventos por semicorchea.
  function compile(tr) {
    const ev = [];
    let step = 0;
    for (const o of tr.order) {
      const [name, t] = o.split('+');
      const shift = +(t || 0);
      for (const [root, chord, lead] of tr.sections[name]) {
        const add = (i, e) => { (ev[step + i] = ev[step + i] || []).push(e); };
        const lt = toks(lead);
        lt.forEach((n, i) => {
          if (n === '.' || n === '-') return;
          let d = 1;
          while (lt[i + d] === '.') d++;
          add(i, { ch: 'lead', f: freq(n, shift), d });
        });
        const bt = toks(tr.bass);
        bt.forEach((n, i) => {
          if (n === '.' || n === '-') return;
          let d = 1;
          while (bt[i + d] === '.') d++;
          add(i, { ch: 'bass', f: freq(root, n === 'O' ? 12 : n === 'F' ? 7 : 0), d });
        });
        const cn = toks(chord);
        for (let i = 0; i < 16; i++) add(i, { ch: 'arp', f: freq(cn[i % cn.length], 12), d: 1 });
        toks(tr.drums).forEach((n, i) => { if (n !== '-') add(i, { ch: n }); });
        step += 16;
      }
    }
    return { ev, len: step, stepDur: 60 / tr.bpm / 4, arpVol: tr.arpVol };
  }
  const COMPILED = {};
  for (const k in TRACKS) COMPILED[k] = compile(TRACKS[k]);

  // ---------- Síntesis ----------
  let ac = null, master = null, pulse25 = null, pulse12 = null, noiseBuf = null;
  function setup(a) {
    if (ac === a) return;
    ac = a;
    master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);
    const wave = duty => {
      const n = 32, re = new Float32Array(n), im = new Float32Array(n);
      for (let i = 1; i < n; i++) im[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty);
      return ac.createPeriodicWave(re, im);
    };
    pulse25 = wave(0.25);
    pulse12 = wave(0.125);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(type, f, t, dur, vol, sustain = 0.6) {
    const o = ac.createOscillator(), g = ac.createGain();
    if (type === 'tri') o.type = 'triangle'; else o.setPeriodicWave(type === 'p12' ? pulse12 : pulse25);
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.linearRampToValueAtTime(vol * sustain, t + Math.min(0.08, dur * 0.5));
    g.gain.setValueAtTime(vol * sustain, t + dur * 0.85);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.01);
  }
  function noise(t, dur, vol, hp) {
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noiseBuf;
    f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.01);
  }
  function kick(t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.11);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.14);
  }
  function playStep(c, i, t) {
    const list = c.ev[i];
    if (!list) return;
    for (const e of list) {
      if (e.ch === 'lead') tone('p25', e.f, t, e.d * c.stepDur * 0.95, 0.075);
      else if (e.ch === 'bass') tone('tri', e.f, t, e.d * c.stepDur * 0.9, 0.17, 0.9);
      else if (e.ch === 'arp') tone('p12', e.f, t, c.stepDur * 0.7, c.arpVol, 0.5);
      else if (e.ch === 'k') kick(t);
      else if (e.ch === 's') noise(t, 0.09, 0.11, 1800);
      else if (e.ch === 'h') noise(t, 0.025, 0.045, 7000);
    }
  }

  // ---------- Reproducción ----------
  let want = null, cur = null, step = 0, next = 0, vol = 0.55, duckV = 1, enabled = true;
  try { enabled = localStorage.getItem('insein-ampi-music') !== '0'; } catch { /* nada */ }
  function level() { return G.muted || !enabled ? 0 : vol * duckV; }
  function applyVol(fast) { if (master) master.gain.setTargetAtTime(level(), ac.currentTime, fast ? 0.02 : 0.25); }
  function tick() {
    const a = G.ac && G.ac();
    if (!a || a.state !== 'running') return;
    setup(a);
    if (want !== cur) {
      cur = want; step = 0; next = ac.currentTime + 0.08;
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setValueAtTime(0, ac.currentTime);
      applyVol(false);
    }
    if (!cur) return;
    const c = COMPILED[cur];
    if (next < ac.currentTime - 0.5) next = ac.currentTime + 0.05; // tras una pausa larga de la pestaña
    while (next < ac.currentTime + 0.3) {
      playStep(c, step, next);
      next += c.stepDur;
      step = (step + 1) % c.len;
    }
  }
  setInterval(tick, 40);

  G.music = {
    play(name) { want = name; },
    stop() { want = null; if (ac && master) master.gain.setTargetAtTime(0, ac.currentTime, 0.15); setTimeout(() => { if (!want) cur = null; }, 500); },
    duck(on) { duckV = on ? 0.35 : 1; applyVol(true); },
    refresh() { applyVol(true); },
    get enabled() { return enabled; },
    get state() { return { want, cur, step, gain: master ? master.gain.value : null, events: cur ? COMPILED[cur].len : 0 }; },
    toggle() {
      enabled = !enabled;
      try { localStorage.setItem('insein-ampi-music', enabled ? '1' : '0'); } catch { /* nada */ }
      applyVol(true);
      return enabled;
    },
  };
})();

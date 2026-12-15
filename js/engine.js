// Motor del juego: entrada, física, fuego, humo, electricidad, interacción y render.
(function () {
  const T = 16, VW = 320, VH = 180;
  const P = G.PAL;
  const E = (G.E = {});
  const GRAV = 900, MAXFALL = 320, MAXV = 78, CROUCHV = 34, JUMPV = 285, CLIMBV = 62;
  const EPP_IDS = ['casco', 'lentes', 'guantes', 'ropa', 'careta'];
  const EPP_NAMES = { casco: 'casco', lentes: 'lentes de seguridad', guantes: 'guantes dieléctricos', ropa: 'ropa resistente al arco', careta: 'careta para arco' };
  const AGENT = { ext_agua: 'agua', ext_co2: 'co2', ext_pqs: 'pqs' };
  const EFF = { agua: { A: 1, B: 0, C: 0 }, co2: { A: 0.3, B: 1, C: 1 }, pqs: { A: 0.85, B: 1, C: 1 } };
  let L = null;

  // Íconos extra
  const X = G.spr.extra, F = G.spr.fromText;
  X.alarma = () => F(['............', '.kkkkkkkkkk.', '.krrrrrrrrk.', '.krwwwwwwrk.', '.krwkkkkwrk.', '.krwkrrkwrk.', '.krwkkkkwrk.', '.krwwwwwwrk.', '.krrrrrrrrk.', '.krrkkkkrrk.', '.kkkkkkkkkk.', '............']);
  X.puerta = () => F(['..kkkkkkkk..', '..kmmmmmmk..', '..kmMMMMmk..', '..kmMmmMmk..', '..kmMMMMmk..', '..kmmmmmyk..', '..kmmmmmyk..', '..kmMMMMmk..', '..kmMmmMmk..', '..kmMMMMmk..', '..kmmmmmmk..', '..kkkkkkkk..']);
  X.regleta = () => F(['............', '............', '............', '...........r', 'kkkkkkkkkkrr', 'kwwwwwwwwwkr', 'kwkwkwkwkwk.', 'kwwwwwwwwwk.', 'kkkkkkkkkkk.', '............', '............', '............']);
  X.bomba = () => F(['............', '....kkkk....', '...krrrrk...', '..krrwwrrk..', '.kkrwkkwrkk.', 'kSkrwkkwrkSk', 'kSkrrwwrrkSk', '.kkkrrrrkkk.', '...kkkkkk...', '..kSSSSSSk..', '.kkkkkkkkkk.', '............']);
  X.rociador = () => F(['....kkkk....', '....kSSk....', '...kSSSSk...', '....kSSk....', '....krrk....', '....krrk....', '..kkkSSkkk..', '.kSSSSSSSSk.', '..kkkkkkkk..', '..b..b..b...', '.b..b..b..b.', '............']);

  // ---------------- Entrada ----------------
  const IN = { down: {}, prev: {} };
  const KM = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up',
    Space: 'jump', ArrowDown: 'down', KeyS: 'down', KeyE: 'act', Enter: 'act', KeyF: 'use', KeyQ: 'cycle',
    Digit1: 's1', Digit2: 's2', Digit3: 's3', Digit4: 's4', Digit5: 's5', Digit6: 's6',
    Escape: 'esc', KeyP: 'esc', KeyB: 'book', KeyO: 'orders', KeyM: 'mute',
  };
  window.addEventListener('keydown', e => {
    if (G.ui && G.ui.onKey(e)) return;
    const k = KM[e.code];
    if (k) { IN.down[k] = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', e => { const k = KM[e.code]; if (k) IN.down[k] = false; });
  window.addEventListener('blur', () => { IN.down = {}; });
  const held = k => !!IN.down[k];
  const pressed = k => !!IN.down[k] && !IN.prev[k];
  E.IN = IN;
  E.flush = () => { IN.prev = Object.assign({}, IN.down); };

  // ---------------- Utilidades ----------------
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const tileAt = (tx, ty) => (tx < 0 || ty < 0 || tx >= L.W || ty >= L.H ? '#' : L.tiles[ty * L.W + tx]);
  function solidAt(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= L.W || ty >= L.H) return true;
    const i = ty * L.W + tx, c = L.tiles[i];
    return c === '#' || c === 'c' || L.block[i] === 1;
  }
  function platAt(tx, ty) {
    const c = tileAt(tx, ty);
    if (c === '=') return true;
    return c === 'H' && tileAt(tx, ty - 1) !== 'H' && !solidAt(tx, ty - 1);
  }
  const airOpen = (tx, ty) => !solidAt(tx, ty);
  const idx = (tx, ty) => ty * L.W + tx;

  // ---------------- API para niveles ----------------
  const api = {
    T,
    ent(type, o) {
      const e = Object.assign({ type, x: (o.tx || 0) * T, y: (o.ty || 0) * T, w: (o.tw || 1) * T, h: (o.th || 1) * T }, o);
      if (o.px !== undefined) e.x = o.px;
      if (o.py !== undefined) e.y = o.py;
      L.ents.push(e);
      if (TYPES[type] && TYPES[type].init) TYPES[type].init(e);
      return e;
    },
    crate(tx, ty, mat) { const c = { x: tx * T, y: ty * T, w: 16, h: 16, vy: 0, mat, hp: 1, burning: 0, electrified: false }; L.crates.push(c); return c; },
    breaker(id, label, circuit, on = true) { L.breakers[id] = { id, label, circuit, on, locked: false, offT: 0 }; },
    circuit(id, o) { L.circuits[id] = Object.assign({ id, wires: [] }, o); },
    energized: cid => energized(cid),
    card: id => showCard(id),
    toast: (t, kind) => G.ui.toast(t, kind),
    float: (x, y, t, c) => addFloat(x, y, t, c),
    say: (e, t, dur) => say(e, t, dur),
    hurt: (k, n) => hurt(k, n),
    sfx: n => G.sfx(n),
    ignite: (tx, ty, f, cls) => ignite(idx(tx, ty), f, cls),
    fireAt: (tx, ty) => L.fire[idx(tx, ty)],
    has: id => hasItem(id),
    takeItem: id => takeItem(id),
    giveItem: id => giveItem(id),
    shake: s => { L.shake = Math.max(L.shake, s); },
    flash: () => { L.whiteFlash = 1; },
    finish: () => finish(),
    burning: (x0, x1) => countFire(x0, x1),
    measure: cid => measure(cid),
    get L() { return L; },
  };
  E.api = api;

  function hook(name, ...a) { const h = L.def.on && L.def.on[name]; if (h) return h(L, api, ...a); }

  // ---------------- Construcción de nivel ----------------
  E.load = function (def) {
    const W = def.w, H = def.h, N = W * H;
    L = {
      def, W, H, N, t: 0, tiles: new Array(N).fill('.'), block: new Uint8Array(N), burnt: new Uint8Array(N),
      fire: new Float32Array(N), fuel: new Float32Array(N), fcls: new Array(N).fill('A'), fsrc: new Array(N).fill(null),
      smoke: new Float32Array(N), smoke2: new Float32Array(N), vent: new Uint8Array(N),
      ents: [], crates: [], parts: [], floats: [], sprays: [], drops: [], bubbles: [],
      flags: {}, incidents: [], seen: new Set(), cam: { x: 0, y: 0 }, shake: 0, whiteFlash: 0,
      breakers: {}, circuits: {}, wflash: {}, meter: null, smokeAcc: 0, done: false, failed: false,
    };
    for (const [ch, x0, y0, x1, y1] of def.map) {
      for (let y = y0; y <= (y1 ?? y0); y++) for (let x = x0; x <= (x1 ?? x0); x++) L.tiles[y * W + x] = ch;
    }
    for (let i = 0; i < N; i++) {
      const c = L.tiles[i];
      if (c === 'c' || c === 'p' || c === 'q') L.fuel[i] = 1;
      if (c === 'o') { L.fuel[i] = 999; L.fcls[i] = 'B'; }
    }
    L.p = {
      x: def.start[0] * T + 3, y: def.start[1] * T + T - 18, w: 10, h: 18, vx: 0, vy: 0, onGround: false, facing: 1,
      crouch: false, hearts: 3, air: 1, heat: 0, inv: 0, eq: {}, items: [], sel: 0, onLadder: false, coyote: 0,
      jbuf: 0, drop: 0, anim: 0, measureT: 0, hurtT: 0, sprayT: 0, shockT: 0,
    };
    def.setup(L, api);
    const p = L.p;
    L.cam.x = clamp(p.x - VW / 2, 0, W * T - VW);
    L.cam.y = clamp(p.y - VH / 2, 0, H * T - VH);
    return L;
  };
  E.get = () => L;

  // ---------------- Inventario ----------------
  function hasItem(id) { return EPP_IDS.includes(id) ? !!L.p.eq[id] : L.p.items.some(it => it.id === id); }
  function takeItem(id) { const i = L.p.items.findIndex(it => it.id === id); if (i >= 0) { L.p.items.splice(i, 1); L.p.sel = clamp(L.p.sel, 0, Math.max(0, L.p.items.length - 1)); } }
  function giveItem(id) { L.p.items.push({ id, charge: AGENT[id] ? 1 : undefined }); }
  function collect(e) {
    e.dead = true;
    const id = e.item;
    if (EPP_IDS.includes(id)) L.p.eq[id] = true;
    else { giveItem(id); L.p.sel = L.p.items.length - 1; }
    G.sfx('pick');
    addFloat(e.x + 8, e.y - 4, '+ ' + G.C.CARDS[id].t.split('(')[0].trim(), '#a8dc7a');
    L.flags['got_' + id] = true;
    L.p.pickT = 0.9; L.p.pickItem = id;
    showCard(id);
    hook('pickup', id);
  }
  E.missingEPP = list => list.filter(id => !L.p.eq[id]).map(id => EPP_NAMES[id]);

  // ---------------- Fichas ----------------
  function showCard(id) {
    if (!G.C.CARDS[id]) return;
    const first = !L.seen.has(id);
    L.seen.add(id);
    if (G.save.hasCard(id)) {
      if (first) G.ui.toast('Ficha: ' + G.C.CARDS[id].t + ' · [B] Bitácora', 'card');
    } else {
      G.save.addCard(id);
      G.ui.card(id);
    }
  }

  // ---------------- Electricidad ----------------
  function energized(cid) {
    const c = L.circuits[cid];
    if (!c) return false;
    const b = L.breakers[c.breaker];
    if (b && !b.on) return false;
    if (c.up && !energized(c.up)) return false;
    return !c.cond || c.cond(L);
  }
  function amps(cid) { const c = L.circuits[cid]; return energized(cid) && c.amps ? c.amps(L) : 0; }
  function measure(cid) {
    const c = L.circuits[cid];
    const a = amps(cid);
    const txt = a.toFixed(1).replace('.', ',') + ' A';
    L.meter = { text: txt, t: 3, color: a > 0 ? '#2b3a1e' : '#2b3a1e' };
    L.p.measureT = 0.7;
    L.wflash[cid] = 2.2;
    G.sfx('measure');
    addFloat(L.p.x + 5, L.p.y - 14, 'CABLE ' + c.name.toUpperCase() + ': ' + txt, c.color);
    L.flags.measured = (L.flags.measured || 0) + 1;
    L.flags['m_' + cid] = true;
    showCard('pinza');
    if (a === 0) showCard('corriente_cero');
    hook('measure', cid, a);
    return a;
  }
  E.measure = measure;
  function verify(cid, label) {
    const en = energized(cid);
    G.sfx(en ? 'buzz' : 'ok');
    addFloat(L.p.x + 5, L.p.y - 14, en ? '⚡ 220 V ¡HAY TENSIÓN!' : '0 V ✓ SIN TENSIÓN', en ? '#ff5a4e' : '#a8dc7a');
    L.meter = { text: en ? '220 V' : '0 V', t: 3, color: en ? '#8f2424' : '#2b3a1e' };
    showCard('detector');
    if (!en) showCard('verificacion');
    hook('verify', cid, en, label);
    return en;
  }
  E.verify = verify;
  function nearestWire() {
    const p = L.p, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    let best = null, bd = 15;
    for (const cid in L.circuits) {
      const c = L.circuits[cid];
      for (const poly of c.wires) {
        for (let i = 0; i < poly.length - 1; i++) {
          const ax = poly[i][0] * T, ay = poly[i][1] * T, bx = poly[i + 1][0] * T, by = poly[i + 1][1] * T;
          const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
          const tt = clamp(((cx - ax) * dx + (cy - ay) * dy) / l2, 0, 1);
          const d = Math.hypot(cx - (ax + tt * dx), cy - (ay + tt * dy));
          if (d < bd) { bd = d; best = cid; }
        }
      }
    }
    return best;
  }

  // ---------------- Daño ----------------
  const HURT_CARD = { choque: 'choque', caida: 'caida_objetos', humo: 'humo', calor: 'calor', arco: 'arco', ascensor: 'ascensor', agua_c: 'agua_c', aceite: 'aceite_agua', metal: 'metal' };
  const HURT_TXT = { choque: '¡Choque eléctrico!', caida: '¡Golpe en la cabeza!', fuego: '¡Quemadura!', humo: '¡Te intoxicaste con humo!', calor: '¡Calor extremo!', arco: '¡ARCO ELÉCTRICO!', ascensor: '¡Atrapado en el ascensor!', agua_c: '¡El agua conduce!', aceite: '¡Llamarada de aceite!', metal: '¡Caja energizada!' };
  function hurt(kind, n = 1, knock = true) {
    const p = L.p;
    if (p.inv > 0 || L.done || L.failed) return false;
    p.hearts -= n;
    p.inv = 1.6;
    p.hurtT = 0.6;
    if (knock) { p.vy = -170; p.vx = -p.facing * 120; }
    L.shake = 0.35;
    L.incidents.push({ kind, t: L.t });
    L.flags['hurt_' + kind] = (L.flags['hurt_' + kind] || 0) + 1;
    G.sfx(kind === 'choque' || kind === 'arco' || kind === 'agua_c' || kind === 'metal' ? 'shock' : 'hurt');
    addFloat(p.x + 5, p.y - 8, HURT_TXT[kind] || '¡Ay!', '#ff5a4e');
    if (p.hearts <= 0) { p.hearts = 0; L.failed = true; setTimeout(() => G.ui.fail(L), 700); return true; }
    if (HURT_CARD[kind]) showCard(HURT_CARD[kind]);
    hook('hurt', kind);
    return true;
  }

  function finish() {
    if (L.done || L.failed) return;
    L.done = true;
    G.sfx('win');
    const rep = L.def.evaluate(L, api);
    setTimeout(() => G.ui.report(L, rep), 400);
  }

  // ---------------- Textos flotantes y globos ----------------
  function addFloat(x, y, text, color = '#fff') { L.floats.push({ x, y, text, color, t: 0 }); }
  function say(e, text, dur = 3) { L.bubbles = L.bubbles.filter(b => b.e !== e); L.bubbles.push({ e, text, t: dur + text.length / 40, t0: dur + text.length / 40 }); }

  // ---------------- Fuego ----------------
  function ignite(i, f = 0.2, cls) {
    if (L.fuel[i] <= 0) return;
    if (L.fire[i] < f) L.fire[i] = f;
    if (cls) L.fcls[i] = cls;
  }
  function countFire(x0 = 0, x1 = 1e9) {
    let n = 0;
    for (let i = 0; i < L.N; i++) { const x = i % L.W; if (x >= x0 && x <= x1 && L.fire[i] > 0.15) n++; }
    for (const c of L.crates) if (c.burning > 0 && c.x / T >= x0 && c.x / T <= x1) n++;
    return n;
  }
  E.countFire = countFire;
  const NB = [[0, -1, 1.8], [-1, 0, 1], [1, 0, 1], [0, 1, 0.5], [-1, -1, 1.2], [1, -1, 1.2]];
  function updateFire(dt) {
    const W = L.W, fire = L.fire, fuel = L.fuel;
    const rate = L.def.spread || 0.11;
    for (let i = 0; i < L.N; i++) {
      let f = fire[i];
      if (f <= 0) continue;
      const x = i % W, y = (i / W) | 0;
      // fuente eléctrica
      if (L.fcls[i] === 'C' && L.fsrc[i] && !energized(L.fsrc[i])) {
        L.fcls[i] = 'A';
        hook('fireDeenergized', i);
      }
      if (fuel[i] > 0) {
        f = Math.min(1, f + (L.fcls[i] === 'B' ? 0.3 : 0.1) * dt);
        if (fuel[i] < 900) fuel[i] -= 0.022 * f * dt;
      } else f -= 0.3 * dt;
      if (f <= 0) {
        f = 0;
        if (fuel[i] <= 0 && (L.tiles[i] === 'c' || L.tiles[i] === 'p' || L.tiles[i] === 'q')) { L.tiles[i] = '.'; L.burnt[i] = 1; }
      }
      fire[i] = f;
      if (f > 0.3) {
        for (const [dx, dy, w] of NB) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= L.H) continue;
          const j = ny * W + nx;
          if (fuel[j] > 0 && fire[j] === 0 && Math.random() < rate * f * w * dt * (L.fcls[i] === 'B' && L.fcls[j] === 'B' ? 3 : 1)) {
            fire[j] = 0.15;
            if (L.fcls[j] !== 'B') L.fcls[j] = 'A';
          }
        }
        // cajas de madera cercanas
        for (const c of L.crates) {
          if (c.mat !== 'wood' || c.burning > 0) continue;
          const ccx = Math.floor((c.x + 8) / T), ccy = Math.floor((c.y + 8) / T);
          if (Math.abs(ccx - x) <= 1 && Math.abs(ccy - y) <= 1 && Math.random() < 0.5 * dt) { c.burning = 0.3; hook('crateFire', c); }
        }
      }
      L.smoke[i] += (L.def.smokeRate || 3) * f * dt;
    }
    // cajas ardiendo
    for (const c of L.crates) {
      if (c.burning <= 0) continue;
      c.burning = Math.min(1, c.burning + 0.08 * dt);
      c.hp -= 0.035 * dt;
      const ci = idx(Math.floor((c.x + 8) / T), Math.floor((c.y + 8) / T));
      L.smoke[ci] += 1.4 * c.burning * dt;
      if (c.hp <= 0) { c.dead = true; for (let k = 0; k < 10; k++) part(c.x + 8, c.y + 8, '#3d3630', 1); }
    }
    L.crates = L.crates.filter(c => !c.dead);
  }

  function applyAgent(i, agent) {
    if (L.fire[i] <= 0) return;
    const cls = L.fcls[i];
    L.flags['agent_' + agent] = true;
    L.flags['agent_' + agent + '_' + cls] = true;
    if (agent === 'agua' && cls === 'C') {
      if (L.p.shockT <= 0) { L.p.shockT = 1.5; hurt('agua_c'); }
      return;
    }
    if (agent === 'agua' && cls === 'B') {
      L.fire[i] = Math.min(1, L.fire[i] + 0.05);
      if (Math.random() < 0.25) {
        const x = i % L.W, y = (i / L.W) | 0;
        const dir = Math.random() < 0.5 ? -1 : 1;
        for (const [nx, ny] of [[x + dir, y], [x, y - 1], [x + dir, y - 1]]) {
          if (nx < 0 || nx >= L.W || ny < 0 || !airOpen(nx, ny)) continue;
          const j = idx(nx, ny);
          L.fuel[j] = Math.max(L.fuel[j], 0.5); L.fcls[j] = 'B'; L.fire[j] = Math.max(L.fire[j], 0.7);
          break;
        }
        const p = L.p, px = (p.x + p.w / 2) / T;
        if (Math.abs(px - x) < 2.6 && L.p.shockT <= 0) { L.p.shockT = 3; hurt('aceite'); }
        if (!L.flags.oilFlare) { L.flags.oilFlare = true; showCard('aceite_agua'); }
      }
      return;
    }
    let eff = EFF[agent][cls];
    if (L.def.developed && L.def.developed(L, i)) eff *= 0.22;
    L.fire[i] -= eff * 0.055;
    if (L.fire[i] <= 0) {
      L.fire[i] = 0;
      L.flags['ext_' + agent] = true;
      hook('extinguished', i, agent, cls);
    }
  }

  // ---------------- Humo ----------------
  function updateSmoke(dt) {
    const W = L.W, H = L.H, s = L.smoke, n = L.smoke2;
    n.set(s);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const d = s[i];
      if (d < 0.003) continue;
      if (!airOpen(x, y)) { n[i] = 0; continue; }
      if (y > 0 && airOpen(x, y - 1)) {
        const j = i - W, room = Math.max(0, 1 - n[j]);
        const m = Math.min(d * 0.55, room);
        n[i] -= m; n[j] += m;
      }
      // la capa de humo bajo el techo se engrosa hacia abajo
      if (d > 0.75 && y < H - 1 && airOpen(x, y + 1)) {
        const j = i + W, m = (d - s[j]) * 0.05;
        if (m > 0) { n[i] -= m; n[j] += m; }
      }
      for (const nx of [x - 1, x + 1]) {
        if (nx < 0 || nx >= W || !airOpen(nx, y)) continue;
        const j = i + (nx - x), diff = s[i] - s[j];
        if (diff > 0) { const m = diff * 0.2; n[i] -= m; n[j] += m; }
      }
    }
    for (let i = 0; i < L.N; i++) {
      if (n[i] > 1) {
        const y = (i / W) | 0, x = i % W;
        if (y < H - 1 && airOpen(x, y + 1)) { const m = n[i] - 1; n[i] = 1; n[i + W] += m; }
        else n[i] = 1;
      }
      n[i] *= L.vent[i] ? 0.8 : 0.9992;
      if (n[i] < 0.002) n[i] = 0;
    }
    L.smoke = n; L.smoke2 = s;
  }
  function smokeAt(px, py) {
    const tx = Math.floor(px / T), ty = Math.floor(py / T);
    if (tx < 0 || ty < 0 || tx >= L.W || ty >= L.H) return 0;
    return L.smoke[ty * L.W + tx];
  }
  E.smokeAt = smokeAt;

  // ---------------- Partículas ----------------
  function part(x, y, color, kind = 0, vx, vy) {
    L.parts.push({ x, y, vx: vx ?? (Math.random() - 0.5) * 80, vy: vy ?? -Math.random() * 90, life: 0.5 + Math.random() * 0.5, color, kind });
  }
  api.part = part;
  function sparks(x, y, n = 4) { for (let k = 0; k < n; k++) part(x, y, Math.random() < 0.5 ? '#ffe680' : '#ffffff', 2); }
  api.sparks = sparks;

  // ---------------- Física ----------------
  function moveX(b, dx) {
    if (!dx) return false;
    b.x += dx;
    const y0 = Math.floor(b.y / T), y1 = Math.floor((b.y + b.h - 0.001) / T);
    if (dx > 0) {
      const tx = Math.floor((b.x + b.w - 0.001) / T);
      for (let ty = y0; ty <= y1; ty++) if (solidAt(tx, ty)) { b.x = tx * T - b.w; return true; }
    } else {
      const tx = Math.floor(b.x / T);
      for (let ty = y0; ty <= y1; ty++) if (solidAt(tx, ty)) { b.x = (tx + 1) * T; return true; }
    }
    return false;
  }
  function moveY(b, dy, plat) {
    if (!dy) return 0;
    const prevB = b.y + b.h;
    b.y += dy;
    const x0 = Math.floor(b.x / T), x1 = Math.floor((b.x + b.w - 0.001) / T);
    if (dy > 0) {
      const ty = Math.floor((b.y + b.h - 0.001) / T);
      for (let tx = x0; tx <= x1; tx++) {
        if (solidAt(tx, ty) || (plat && platAt(tx, ty) && prevB <= ty * T + 0.5)) { b.y = ty * T - b.h; return 1; }
      }
    } else {
      const ty = Math.floor(b.y / T);
      for (let tx = x0; tx <= x1; tx++) if (solidAt(tx, ty)) { b.y = (ty + 1) * T; return -1; }
    }
    return 0;
  }
  function crateMoveX(c, dx, depth = 0) {
    const ox = c.x;
    moveX(c, dx);
    for (const o of L.crates) {
      if (o === c || !ov(c, o)) continue;
      if (depth < 3) {
        const need = dx > 0 ? c.x + c.w - o.x : c.x - (o.x + o.w);
        crateMoveX(o, need, depth + 1);
      }
      if (ov(c, o)) c.x = dx > 0 ? o.x - c.w : o.x + o.w;
    }
    return c.x - ox;
  }
  function chainHasMetal(c, dir, depth = 0) {
    if (c.mat === 'metal') return true;
    if (depth > 3) return false;
    for (const o of L.crates) {
      if (o === c || Math.abs(o.y - c.y) > 8) continue;
      if (dir > 0 ? Math.abs(o.x - (c.x + c.w)) < 2 : Math.abs(o.x + o.w - c.x) < 2) return chainHasMetal(o, dir, depth + 1);
    }
    return false;
  }
  function updateCrates(dt) {
    for (const c of L.crates) {
      c.vy = Math.min(c.vy + GRAV * dt, MAXFALL);
      const prevB = c.y + c.h;
      if (moveY(c, c.vy * dt, true)) c.vy = 0;
      for (const o of L.crates) {
        if (o !== c && ov(c, o) && prevB <= o.y + 2) { c.y = o.y - c.h; c.vy = 0; }
      }
      c.electrified = false;
    }
    hook('crates');
  }
  function ladderAt(p) {
    const cx = Math.floor((p.x + p.w / 2) / T);
    const y0 = Math.floor(p.y / T), y1 = Math.floor((p.y + p.h - 1) / T);
    for (let ty = y0; ty <= y1; ty++) if (tileAt(cx, ty) === 'H') return true;
    return false;
  }

  function updatePlayer(dt) {
    const p = L.p;
    const dir = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
    if (dir) p.facing = dir;
    p.inv = Math.max(0, p.inv - dt);
    p.hurtT = Math.max(0, p.hurtT - dt);
    p.measureT = Math.max(0, p.measureT - dt);
    p.shockT = Math.max(0, p.shockT - dt);
    p.drop = Math.max(0, p.drop - dt);
    p.jbuf = pressed('jump') || (pressed('up') && !ladderAt(p)) ? 0.12 : Math.max(0, p.jbuf - dt);

    // escaleras
    const cx = Math.floor((p.x + p.w / 2) / T);
    const ladderBelow = tileAt(cx, Math.floor((p.y + p.h + 1) / T)) === 'H';
    if (!p.onLadder && ((held('up') && ladderAt(p)) || (held('down') && ladderBelow && !p.crouch))) {
      p.onLadder = true; p.vx = 0;
      p.x = clamp(p.x, cx * T + 1, cx * T + T - p.w - 1);
    }
    if (p.onLadder) {
      if (!ladderAt(p) && !(held('down') && ladderBelow)) p.onLadder = false;
    }

    // agacharse
    const wantCrouch = held('down') && p.onGround && !p.onLadder;
    if (wantCrouch && !p.crouch) { p.crouch = true; p.y += 6; p.h = 12; }
    else if (!wantCrouch && p.crouch) {
      const free = !solidAt(Math.floor(p.x / T), Math.floor((p.y - 6) / T)) && !solidAt(Math.floor((p.x + p.w - 1) / T), Math.floor((p.y - 6) / T));
      if (free) { p.crouch = false; p.y -= 6; p.h = 18; }
    }

    if (p.onLadder) {
      p.vx = dir * 30;
      p.vy = ((held('down') ? 1 : 0) - (held('up') ? 1 : 0)) * CLIMBV;
      if (pressed('jump')) { p.onLadder = false; p.vy = -200; }
    } else {
      const maxv = p.crouch ? CROUCHV : MAXV;
      const target = dir * maxv;
      const acc = p.onGround ? 900 : 600;
      if (p.hurtT > 0.3) { /* empuje */ }
      else if (p.vx < target) p.vx = Math.min(target, p.vx + acc * dt);
      else if (p.vx > target) p.vx = Math.max(target, p.vx - acc * dt);
      p.coyote = p.onGround ? 0.1 : Math.max(0, p.coyote - dt);
      if (p.jbuf > 0 && p.coyote > 0) {
        if (held('down') && standingOnPlatform(p)) { p.drop = 0.25; p.jbuf = 0; p.coyote = 0; }
        else if (!p.crouch) { p.vy = -JUMPV; G.sfx('jump'); p.jbuf = 0; p.coyote = 0; }
      }
      if (p.vy < 0 && !held('jump') && !held('up')) p.vy += GRAV * 1.2 * dt;
      p.vy = Math.min(p.vy + GRAV * dt, MAXFALL);
    }

    // X
    const dx = p.vx * dt;
    moveX(p, dx);
    for (const c of L.crates) {
      if (!ov(p, c)) continue;
      if (p.y + p.h <= c.y + 3) continue;
      if (c.electrified) touchElectrified(c);
      if (c.burning > 0.2) hurt('fuego');
      const lim = (chainHasMetal(c, dx > 0 ? 1 : -1) ? 26 : 46) * dt;
      if (dx > 0) {
        if (p.onGround && dir > 0) crateMoveX(c, Math.min(p.x + p.w - c.x, lim));
        if (ov(p, c)) p.x = c.x - p.w;
      } else if (dx < 0) {
        if (p.onGround && dir < 0) crateMoveX(c, -Math.min(c.x + c.w - p.x, lim));
        if (ov(p, c)) p.x = c.x + c.w;
      }
      if (dir) { L.flags['pushed_' + c.mat] = true; p.pushT = 0.15; }
    }

    // Y
    const prevB = p.y + p.h;
    const wasAir = !p.onGround, fallV = p.vy;
    const plat = p.drop <= 0 && !(p.onLadder && held('down'));
    const r = moveY(p, p.vy * dt, plat);
    p.onGround = false;
    p.standOn = null;
    if (r === 1) { p.vy = 0; p.onGround = true; }
    else if (r === -1) p.vy = Math.max(0, p.vy);
    for (const c of L.crates) {
      if (!ov(p, c)) continue;
      if (p.vy >= 0 && prevB <= c.y + 2) { p.y = c.y - p.h; p.vy = 0; p.onGround = true; p.standOn = c; }
      else if (p.vy < 0) { p.y = c.y + c.h; p.vy = 0; }
    }
    if (p.standOn) {
      if (p.standOn.electrified) touchElectrified(p.standOn);
      if (p.standOn.burning > 0.2) hurt('fuego');
    }
    if (p.onLadder) p.onGround = false;
    p.x = clamp(p.x, 0, L.W * T - p.w);
    if (p.y > L.H * T) { p.y = 0; }

    // animación
    p.anim += dt * (Math.abs(p.vx) > 5 ? 10 : 2);
    p.pickT = Math.max(0, (p.pickT || 0) - dt);
    p.pushT = Math.max(0, (p.pushT || 0) - dt);
    p.landT = Math.max(0, (p.landT || 0) - dt);
    if (wasAir && p.onGround && fallV > 140) {
      p.landT = 0.12;
      for (let k = 0; k < 5; k++) part(p.x + p.w / 2 + (k - 2) * 3, p.y + p.h - 1, '#8796a5', 1, (k - 2) * 18, -10 - Math.random() * 15);
    }
    p.dustT = (p.dustT || 0) - dt;
    if (p.onGround && Math.abs(p.vx) > 50 && p.dustT <= 0) { p.dustT = 0.22; part(p.x + p.w / 2 - p.facing * 5, p.y + p.h - 1, '#6b7c82', 1, -p.facing * 15, -8); }
  }
  function standingOnPlatform(p) {
    const ty = Math.floor((p.y + p.h + 1) / T);
    return platAt(Math.floor(p.x / T), ty) || platAt(Math.floor((p.x + p.w - 1) / T), ty);
  }
  function touchElectrified(c) {
    if (L.p.shockT > 0) return;
    L.p.shockT = 1.6;
    sparks(c.x + 8, c.y + 4, 8);
    hurt('metal');
    L.flags.touchedElectrified = true;
  }

  // ---------------- Peligros sobre el jugador ----------------
  function updateHazards(dt) {
    const p = L.p;
    // humo
    const head = smokeAt(p.x + p.w / 2, p.y + 3);
    L.inSmoke = head > 0.32;
    if (L.inSmoke) {
      p.air -= (0.2 + 0.5 * (head - 0.32)) * dt;
      L.flags.smokeTime = (L.flags.smokeTime || 0) + dt;
      if (!L.flags.smokeHint) { L.flags.smokeHint = true; G.ui.toast('¡Humo! Agáchate con ↓ / S: el aire limpio está abajo.', 'warn'); }
      if (p.air <= 0) { p.air = 0.55; hurt('humo', 1, false); }
    } else p.air = Math.min(1, p.air + 0.32 * dt);
    // fuego
    const x0 = Math.floor(p.x / T), x1 = Math.floor((p.x + p.w - 1) / T);
    const y0 = Math.floor(p.y / T), y1 = Math.floor((p.y + p.h - 1) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (tx < 0 || ty < 0 || tx >= L.W || ty >= L.H) continue;
      const f = L.fire[idx(tx, ty)];
      if (f > 0.33) {
        // la llama ocupa la parte baja de la celda según su intensidad
        const top = ty * T + T - f * T;
        if (p.y + p.h > top) hurt('fuego');
      }
    }
    // calor sobre el fuego
    let hot = false;
    const ccx = Math.floor((p.x + p.w / 2) / T), feet = Math.floor((p.y + p.h) / T);
    for (let dy = 1; dy <= 8 && !hot; dy++) for (let dx = -1; dx <= 1; dx++) {
      const tx = ccx + dx, ty = feet + dy;
      if (tx >= 0 && ty >= 0 && tx < L.W && ty < L.H && L.fire[idx(tx, ty)] > 0.45 && dy > 1) { hot = true; break; }
    }
    if (hot) {
      p.heat += dt;
      if (p.heat > 1.3) { p.heat = 0; hurt('calor', 1, false); L.flags.overFire = true; }
    } else p.heat = Math.max(0, p.heat - dt * 0.5);
    // objetos que caen
    for (const d of L.drops) {
      d.vy = Math.min(d.vy + GRAV * dt, MAXFALL);
      d.y += d.vy * dt;
      d.rot += dt * 12;
      if (ov({ x: d.x, y: d.y, w: 6, h: 6 }, p)) {
        d.dead = true;
        if (p.eq.casco) { addFloat(p.x + 5, p.y - 8, '¡CLONK! El casco te protegió', '#ffc72c'); G.sfx('clonk'); L.flags.helmetSaves = (L.flags.helmetSaves || 0) + 1; sparks(d.x, d.y, 3); }
        else hurt('caida', 1, false);
      } else if (solidAt(Math.floor((d.x + 3) / T), Math.floor((d.y + 6) / T))) { d.dead = true; G.sfx('clink'); sparks(d.x + 3, d.y + 5, 2); }
    }
    L.drops = L.drops.filter(d => !d.dead);
  }

  // ---------------- Extintores ----------------
  function updateUse(dt) {
    const p = L.p;
    const it = p.items[p.sel];
    p.spraying = false;
    if (!it) return;
    if (AGENT[it.id]) {
      if (held('use') && it.charge > 0) {
        p.spraying = true;
        it.charge = Math.max(0, it.charge - 0.08 * dt);
        const agent = AGENT[it.id];
        const nx = p.x + p.w / 2 + p.facing * 8, ny = p.y + (p.crouch ? 6 : 10);
        for (let k = 0; k < 3; k++) {
          const a = (Math.random() - 0.5) * 0.5 + (p.crouch ? 0.05 : 0.12);
          const sp = 150 + Math.random() * 40;
          L.sprays.push({ x: nx, y: ny, vx: Math.cos(a) * sp * p.facing, vy: Math.sin(a) * sp, life: 0.5, agent });
        }
        p.sprayT += dt;
        if (p.sprayT > 0.12) { p.sprayT = 0; G.sfx('spray'); }
        if (it.charge <= 0) G.ui.toast('El extintor se vació.', 'warn');
        L.flags['used_' + it.id] = true;
      } else if (pressed('use') && it.charge <= 0) G.ui.toast('Este extintor está vacío.', 'warn');
    } else if (pressed('use')) {
      if (it.id === 'detector') {
        const t = nearbyVerifiable();
        if (t) verify(t.cid, t.label); else G.ui.toast('Acércate a un conductor o equipo para verificar tensión.', 'info');
      } else if (it.id === 'candado') G.ui.toast('El candado se coloca desde el tablero: acércate y pulsa E.', 'info');
      else G.ui.toast('Acércate al lugar donde se instala y pulsa E.', 'info');
    }
  }
  function nearbyVerifiable() {
    const p = L.p, pr = { x: p.x - 8, y: p.y - 8, w: p.w + 16, h: p.h + 16 };
    for (const e of L.ents) if (!e.dead && e.verify && ov(pr, e)) return { cid: e.verify, label: e.label };
    const w = nearestWire();
    return w ? { cid: w, label: 'cable' } : null;
  }
  function updateSprays(dt) {
    for (const s of L.sprays) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; s.life -= dt;
      const tx = Math.floor(s.x / T), ty = Math.floor(s.y / T);
      const hard = solidAt(tx, ty) && tileAt(tx, ty) !== 'c';
      if (s.life <= 0 || hard) { s.dead = true; continue; }
      const i = idx(tx, ty);
      if (L.fire[i] > 0) { applyAgent(i, s.agent); if (Math.random() < 0.5) s.dead = true; }
      else if (ty + 1 < L.H && L.fire[i + L.W] > 0.5) { applyAgent(i + L.W, s.agent); s.dead = Math.random() < 0.5; }
      for (const c of L.crates) {
        if (c.burning > 0 && ov({ x: s.x, y: s.y, w: 1, h: 1 }, c)) {
          c.burning -= EFF[s.agent].A * 0.05;
          if (c.burning <= 0) { c.burning = 0; }
          s.dead = true;
        }
      }
      hook('spray', s);
    }
    L.sprays = L.sprays.filter(s => !s.dead);
  }

  // ---------------- Interacción ----------------
  function nearbyGroups() {
    const p = L.p, pr = { x: p.x - 6, y: p.y - 6, w: p.w + 12, h: p.h + 12 };
    const groups = [];
    for (const e of L.ents) {
      if (e.dead) continue;
      const ty = TYPES[e.type];
      const actsFn = e.actions || (ty && ty.actions);
      if (!actsFn || !ov(pr, e)) continue;
      const acts = actsFn(e, L, api);
      if (acts && acts.length) groups.push({ e, label: e.label || ty.label || e.type, acts });
    }
    const w = nearestWire();
    if (w) {
      const c = L.circuits[w];
      groups.push({ e: null, label: 'Cable ' + c.name, acts: [{ label: 'Medir corriente del cable ' + c.name + ' (pinza)', run: () => measure(w) }] });
    }
    return groups;
  }
  function interact() {
    const gs = nearbyGroups();
    if (!gs.length) return;
    if (gs.length === 1 && gs[0].acts.length === 1) { gs[0].acts[0].run(); G.sfx('click'); return; }
    G.ui.menu(gs.length === 1 ? gs[0].label : '¿Qué quieres hacer?', gs);
  }

  // ---------------- Tipos de entidad ----------------
  const TYPES = (E.TYPES = {});
  TYPES.pickup = {
    init(e) { e.w = 12; e.h = 12; e.x += 2; e.y += 4; e.bob = Math.random() * 6; },
    touch(e) { collect(e); },
    draw(ctx, e) {
      const yy = Math.round(e.y + Math.sin(L.t * 3 + e.bob) * 1.5);
      ctx.fillStyle = 'rgba(120,190,68,0.25)';
      ctx.fillRect(e.x - 1, yy - 1, 14, 14);
      ctx.drawImage(G.spr.get(e.item), e.x, yy);
      if ((L.t * 2 + e.bob) % 2 < 0.25) { ctx.fillStyle = '#fff'; ctx.fillRect(e.x + 10, yy, 1, 1); }
    },
  };
  TYPES.panel = {
    label: 'Tablero',
    actions(e) {
      const miss = E.missingEPP(e.needs || []);
      if (miss.length) return [{ label: 'Abrir el tablero', run: () => { showCard('epp_tablero'); G.ui.toast('Para operar el tablero te falta: ' + miss.join(', ') + '.', 'warn'); hook('panelDenied', e); } }];
      const acts = [];
      for (const id of e.breakers) {
        const b = L.breakers[id];
        acts.push({ head: id + ' «' + b.label + '» · ' + (b.on ? 'ENCENDIDO' : 'APAGADO') + (b.locked ? ' · BLOQUEADO' : '') });
        acts.push({ label: 'Medir (pinza)', run: () => measure(b.circuit) });
        if (b.locked) {
          acts.push({ label: 'Retirar candado', run: () => { b.locked = false; giveItem('candado'); G.sfx('click'); addFloat(e.x + 16, e.y - 6, 'Candado retirado', '#ffc72c'); hook('unlock', b); } });
        } else {
          acts.push({ label: b.on ? 'Apagar' : 'Encender', run: () => toggleBreaker(e, b) });
          if (!b.on && hasItem('candado')) acts.push({ label: 'Colocar candado y tarjeta', run: () => { b.locked = true; takeItem('candado'); G.sfx('lock'); addFloat(e.x + 16, e.y - 6, id + ' BLOQUEADO', '#ffc72c'); L.flags['locked_' + id] = true; hook('lock', b); } });
          else if (b.on && hasItem('candado')) acts.push({ label: 'Colocar candado', note: 'primero apágalo', run: () => G.ui.toast('El candado se coloca con el interruptor apagado.', 'info') });
        }
      }
      return acts;
    },
    draw(ctx, e) {
      const x = e.x + 1, y = e.y;
      ctx.fillStyle = P.k; ctx.fillRect(x, y, e.w - 2, e.h);
      ctx.fillStyle = '#4b5763'; ctx.fillRect(x + 1, y + 1, e.w - 4, e.h - 2);
      ctx.fillStyle = '#3a4652'; ctx.fillRect(x + 3, y + 7, e.w - 8, e.h - 10);
      ctx.fillStyle = P.y; ctx.fillRect(x + e.w / 2 - 4, y + 2, 5, 4);
      ctx.fillStyle = P.k; ctx.fillRect(x + e.w / 2 - 2, y + 3, 1, 2);
      e.breakers.forEach((id, i) => {
        const b = L.breakers[id];
        const c = L.circuits[b.circuit];
        const bx = x + 5 + i * 8, by = y + 9;
        ctx.fillStyle = '#1c262c'; ctx.fillRect(bx, by, 6, 14);
        ctx.fillStyle = b.on ? '#78be44' : '#d64545';
        ctx.fillRect(bx + 1, b.on ? by + 1 : by + 7, 4, 6);
        ctx.fillStyle = c ? c.color : '#fff'; ctx.fillRect(bx + 1, by + 15, 4, 2);
        if (b.locked) { ctx.fillStyle = P.r; ctx.fillRect(bx + 1, by + 9, 4, 4); ctx.fillStyle = P.y; ctx.fillRect(bx + 3, by + 13, 3, 5); }
      });
    },
  };
  function toggleBreaker(e, b) {
    b.on = !b.on;
    b.offT = 0;
    G.sfx('breaker');
    sparks(e.x + 16, e.y + 14, 2);
    addFloat(e.x + 16, e.y - 6, b.id + (b.on ? ' ENCENDIDO' : ' APAGADO'), b.on ? '#a8dc7a' : '#ff5a4e');
    hook('breaker', b);
  }
  E.toggleBreaker = toggleBreaker;
  TYPES.lamp = {
    draw(ctx, e) {
      const on = energized(e.circuit);
      ctx.fillStyle = '#3a4652'; ctx.fillRect(e.x + 7, e.y, 2, 6);
      ctx.fillStyle = P.k; ctx.fillRect(e.x + 1, e.y + 6, 14, 4);
      ctx.fillStyle = on ? '#fff7c2' : '#55626f'; ctx.fillRect(e.x + 2, e.y + 7, 12, 2);
      if (on) {
        ctx.fillStyle = 'rgba(255,247,194,0.06)';
        ctx.beginPath(); ctx.moveTo(e.x + 2, e.y + 9); ctx.lineTo(e.x + 14, e.y + 9); ctx.lineTo(e.x + 30, e.y + 90); ctx.lineTo(e.x - 14, e.y + 90); ctx.fill();
      }
    },
  };
  TYPES.emlight = {
    draw(ctx, e) {
      const on = L.dark > 0;
      ctx.fillStyle = P.k; ctx.fillRect(e.x + 2, e.y + 2, 12, 6);
      ctx.fillStyle = '#e9eef3'; ctx.fillRect(e.x + 3, e.y + 3, 10, 4);
      ctx.fillStyle = on ? '#fff3a0' : '#9aa5ad'; ctx.fillRect(e.x + 3, e.y + 7, 3, 2); ctx.fillRect(e.x + 10, e.y + 7, 3, 2);
      ctx.fillStyle = on && (L.t % 1 < 0.5) ? '#78be44' : '#4e8a2a'; ctx.fillRect(e.x + 7, e.y + 4, 2, 2);
    },
  };
  const SIGN_COL = { warn: ['#ffc72c', '#141b1f'], exit: ['#2f9e44', '#ffffff'], info: ['#e9eef3', '#2b343d'], danger: ['#d64545', '#ffffff'], green: ['#78be44', '#141b1f'] };
  TYPES.sign = {
    draw(ctx, e) {
      const lines = e.text.split('|');
      const [bg, fg] = SIGN_COL[e.kind || 'info'];
      const w = Math.max(...lines.map(l => G.font.width(l))) + 6, h = lines.length * 9 + 4;
      const x = Math.round(e.x + 8 - w / 2), y = e.y;
      ctx.fillStyle = P.k; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
      lines.forEach((l, i) => G.font.draw(ctx, l, x + w / 2, y + 3 + i * 9, fg, { align: 'center' }));
      e.lw = w; e.lh = h;
    },
  };
  TYPES.puddle = {
    // e.x0,e.x1 en tiles; e.ty fila del agua; e.circuit; e.outlet [tx,ty]
    init(e) {
      e.hx = e.x0 * T; e.hy = e.ty * T; e.hw = (e.x1 - e.x0 + 1) * T;
      e.x = e.outlet[0] * T; e.y = (e.ty - 1) * T; e.w = (e.x1 + 1) * T - e.x; e.h = 2 * T;
      e.verify = e.circuit; e.label = 'Extensión dañada';
    },
    actions(e) {
      const acts = [{ label: 'Medir corriente de la extensión (pinza)', run: () => measure(e.circuit) }];
      if (hasItem('detector')) acts.push({ label: 'Verificar ausencia de tensión (verificador)', run: () => verify(e.circuit, 'charco') });
      else acts.push({ label: 'Verificar ausencia de tensión', note: 'necesitas un verificador', run: () => G.ui.toast('Necesitas un verificador de tensión.', 'info') });
      return acts;
    },
    update(e, dt) {
      const live = energized(e.circuit);
      if (live && Math.random() < 3 * dt) sparks(e.hx + (e.spark || 24), e.hy + 6, 3);
      const p = L.p;
      if (live && p.x + p.w > e.hx + 4 && p.x < e.hx + e.hw - 4 && p.y + p.h > e.hy + 3) {
        if (p.shockT <= 0) { p.shockT = 1.5; hurt('choque'); p.vx = -170; p.vy = -230; L.flags.shockedPuddle = true; }
      }
    },
    draw(ctx, e) {
      const [ox, oy] = e.outlet;
      const live = energized(e.circuit);
      ctx.fillStyle = '#e9eef3'; ctx.fillRect(ox * T + 4, oy * T + 3, 7, 9);
      ctx.fillStyle = P.k; ctx.fillRect(ox * T + 6, oy * T + 6, 1, 2); ctx.fillRect(ox * T + 9, oy * T + 6, 1, 2);
      ctx.strokeStyle = '#141b1f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ox * T + 8, oy * T + 9);
      ctx.bezierCurveTo(ox * T + 16, oy * T + 26, e.hx + 6, e.hy + 2, e.hx + (e.spark || 24), e.hy + 8); ctx.stroke();
      ctx.strokeStyle = '#ff8c1a'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#c8d3da'; ctx.fillRect(e.hx + (e.spark || 24) - 1, e.hy + 6, 4, 3);
      if (live) { ctx.fillStyle = 'rgba(255,230,128,' + (0.15 + 0.15 * Math.sin(L.t * 20)) + ')'; ctx.fillRect(e.hx, e.hy + 4, e.hw, 12); }
    },
  };
  TYPES.door = {
    // kind: 'roll' (portón motorizado) | 'swing' (puerta cortafuego)
    init(e) { e.open = e.open ?? 0; e.target = e.open; e.h = (e.th || 2) * T; },
    update(e, dt) {
      if (e.open < e.target) { e.open = Math.min(e.target, e.open + dt / (e.kind === 'roll' ? 1.8 : 0.25)); if (e.kind === 'roll' && L.t % 0.2 < dt) G.sfx('motor'); }
      if (e.open > e.target) e.open = Math.max(e.target, e.open - dt / 0.25);
      const blk = e.open < 0.85 ? 1 : 0;
      const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T);
      for (let k = 0; k < (e.th || 2); k++) L.block[idx(tx, ty + k)] = blk;
    },
    actions(e) {
      if (e.kind !== 'swing') return null;
      const p = L.p;
      if (e.open > 0.5) return [{ label: 'Cerrar la puerta', run: () => { if (ov(p, e)) { G.ui.toast('Sal del marco para cerrar la puerta.', 'info'); return; } e.target = 0; G.sfx('door'); hook('door', e, false); } }];
      return [{ label: 'Abrir la puerta', run: () => { e.target = 1; G.sfx('door'); hook('door', e, true); } }];
    },
    draw(ctx, e) {
      if (e.kind === 'roll') {
        ctx.fillStyle = '#2b343d'; ctx.fillRect(e.x, e.y - 4, T, 4);
        const h = Math.round(e.h * (1 - e.open));
        for (let yy = 0; yy < h; yy += 3) { ctx.fillStyle = yy % 6 ? '#8796a5' : '#6b7c82'; ctx.fillRect(e.x + 1, e.y + yy, T - 2, 3); }
        ctx.fillStyle = P.y; if (h > 4) ctx.fillRect(e.x + 1, e.y + h - 2, T - 2, 2);
        ctx.fillStyle = P.k; ctx.fillRect(e.x, e.y, 1, e.h); ctx.fillRect(e.x + T - 1, e.y, 1, e.h);
      } else {
        ctx.fillStyle = '#3a4652'; ctx.fillRect(e.x + 2, e.y - 2, 12, 2);
        if (e.open < 0.5) {
          ctx.fillStyle = P.k; ctx.fillRect(e.x + 4, e.y, 8, e.h);
          ctx.fillStyle = '#b5482f'; ctx.fillRect(e.x + 5, e.y + 1, 6, e.h - 2);
          ctx.fillStyle = '#d9d9d9'; ctx.fillRect(e.x + 6, e.y + 4, 4, 6);
          ctx.fillStyle = P.y; ctx.fillRect(e.x + 9, e.y + 16, 2, 2);
        } else {
          ctx.fillStyle = P.k; ctx.fillRect(e.x + 1, e.y, 4, e.h);
          ctx.fillStyle = '#b5482f'; ctx.fillRect(e.x + 2, e.y + 1, 2, e.h - 2);
        }
      }
    },
  };
  TYPES.decor = {
    draw(ctx, e) { DECOR[e.kind] && DECOR[e.kind](ctx, e); },
  };
  TYPES.exit = { touch() { finish(); } };
  TYPES.npc = {
    init(e) { e.w = 12; e.h = 19; e.y += T - 19 + (e.th ? (e.th - 1) * T : 0); e.facing = e.facing || 1; e.path = e.path || []; e.speed = e.speed || 55; e.anim = 0; },
    update(e, dt) {
      if (e.path.length) {
        const [tx, ty] = e.path[0];
        const gx = tx, gy = ty;
        const dx = gx - e.x, dy = gy - e.y, d = Math.hypot(dx, dy);
        const st = e.speed * dt;
        if (d <= st) { e.x = gx; e.y = gy; e.path.shift(); if (!e.path.length && e.onArrive) { const f = e.onArrive; e.onArrive = null; f(e); } }
        else { e.x += dx / d * st; e.y += dy / d * st; if (Math.abs(dx) > 0.5) e.facing = Math.sign(dx); }
        e.anim += dt * 8;
      }
    },
    draw(ctx, e) {
      if (e.hidden) return;
      const name = e.sprite || 'npc';
      const walking = e.path.length > 0;
      const talking = L.bubbles.some(b => b.e === e);
      const img = walking ? G.spr.npcFrame(name, Math.floor(e.anim) % 2 ? 'A' : 'B') : G.spr.get(name);
      const yo = walking ? (Math.floor(e.anim) % 2 ? -1 : 0) : (Math.floor(L.t * (talking ? 6 : 1.5) + e.x) % 2 ? -1 : 0);
      ctx.save();
      ctx.translate(Math.round(e.x) + (e.facing < 0 ? 12 : 0), Math.round(e.y) + yo);
      if (e.facing < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0);
      if (talking && Math.floor(L.t * 8) % 2) { ctx.fillStyle = '#141b1f'; ctx.fillRect(5, 6, 2, 1); }
      ctx.restore();
    },
  };
  TYPES.alarm = {
    label: 'Pulsador de alarma',
    actions(e) { return e.on ? null : [{ label: 'Activar la alarma de incendio', run: () => { e.on = true; L.alarm = true; G.sfx('alarm'); L.flags.alarm = true; L.flags.alarmT = L.t; showCard('alarma'); hook('alarm'); } }]; },
    draw(ctx, e) {
      const x = e.x + 4, y = e.y + 2;
      ctx.drawImage(G.spr.get('alarma'), x - 2, y);
      if (L.alarm && L.t % 0.6 < 0.3) { ctx.fillStyle = 'rgba(255,60,60,0.35)'; ctx.fillRect(x - 6, y - 4, 20, 20); }
    },
  };
  TYPES.elevator = {
    label: 'Ascensor',
    actions(e) { return [{ label: 'Usar el ascensor para bajar', run: () => { L.flags.elevator = true; L.shake = 0.8; G.sfx('motor'); setTimeout(() => { if (L === E.get()) { hurt('ascensor', 1, false); } }, 400); hook('elevator'); } }]; },
    draw(ctx, e) {
      ctx.fillStyle = P.k; ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.fillStyle = '#9aa5ad'; ctx.fillRect(e.x + 1, e.y + 1, e.w / 2 - 1, e.h - 1); ctx.fillRect(e.x + e.w / 2 + 1, e.y + 1, e.w / 2 - 2, e.h - 1);
      ctx.fillStyle = '#c8d3da'; ctx.fillRect(e.x + 3, e.y + 3, 3, e.h - 6);
      ctx.fillStyle = '#2b343d'; ctx.fillRect(e.x + e.w / 2 - 4, e.y - 8, 8, 6);
      ctx.fillStyle = P.r; ctx.fillRect(e.x + e.w / 2 - 2, e.y - 6, 4, 2);
    },
  };
  TYPES.fallzone = {
    update(e, dt) {
      const p = L.p;
      if (Math.abs(p.x - (e.x + e.w / 2)) > 9 * T) return;
      e.acc = (e.acc || 0) + dt;
      if (e.acc > (e.period || 0.8)) {
        e.acc = 0;
        const aim = Math.random() < 0.65 ? p.x + p.w / 2 + p.vx * 0.42 + (Math.random() - 0.5) * 14 : e.x + Math.random() * e.w;
        L.drops.push({ x: clamp(aim - 3, e.x, e.x + e.w - 6), y: e.y + 4, vy: 0, rot: 0 });
      }
    },
    draw(ctx, e) {
      ctx.fillStyle = '#5e3f22'; ctx.fillRect(e.x, e.y, e.w, 3);
      ctx.fillStyle = '#3d2a16'; for (let x = e.x + 4; x < e.x + e.w; x += 24) ctx.fillRect(x, e.y + 3, 2, 3);
      ctx.fillStyle = '#8a9ba1'; for (let x = e.x + 8; x < e.x + e.w; x += 13) ctx.fillRect(x, e.y - 3, 4, 3);
    },
  };

  // Decoración simple
  const DECOR = {
    desk(ctx, e) {
      ctx.fillStyle = P.k; ctx.fillRect(e.x, e.y + 6, e.w, 3);
      ctx.fillStyle = '#9a6a3a'; ctx.fillRect(e.x + 1, e.y + 6, e.w - 2, 2);
      ctx.fillStyle = '#6e4826'; ctx.fillRect(e.x + 2, e.y + 9, 2, 7); ctx.fillRect(e.x + e.w - 4, e.y + 9, 2, 7);
    },
    pc(ctx, e) {
      ctx.fillStyle = P.k; ctx.fillRect(e.x + 3, e.y - 4, 11, 9);
      ctx.fillStyle = '#4a90c0'; ctx.fillRect(e.x + 4, e.y - 3, 9, 6);
      ctx.fillStyle = '#3a4652'; ctx.fillRect(e.x + 7, e.y + 5, 3, 1);
    },
    locker(ctx, e) {
      ctx.fillStyle = P.k; ctx.fillRect(e.x, e.y, e.w, e.h);
      for (let i = 0; i < e.w / 8; i++) {
        ctx.fillStyle = '#6b7c82'; ctx.fillRect(e.x + 1 + i * 8, e.y + 1, 6, e.h - 2);
        ctx.fillStyle = '#434f54'; ctx.fillRect(e.x + 2 + i * 8, e.y + 4, 4, 1); ctx.fillRect(e.x + 2 + i * 8, e.y + 6, 4, 1);
        ctx.fillStyle = P.y; ctx.fillRect(e.x + 5 + i * 8, e.y + 14, 1, 2);
      }
    },
    table(ctx, e) {
      ctx.fillStyle = '#5e3f22'; ctx.fillRect(e.x + 1, e.y + 4, 2, e.h - 4); ctx.fillRect(e.x + e.w - 3, e.y + 4, 2, e.h - 4);
    },
    pipe(ctx, e) {
      ctx.fillStyle = P.k; ctx.fillRect(e.x, e.y + 5, e.w, 4);
      ctx.fillStyle = '#c0392b'; ctx.fillRect(e.x, e.y + 6, e.w, 2);
    },
    barrel(ctx, e) {
      ctx.fillStyle = P.k; ctx.fillRect(e.x + 2, e.y + 1, 12, 15);
      ctx.fillStyle = '#2c6e8f'; ctx.fillRect(e.x + 3, e.y + 2, 10, 13);
      ctx.fillStyle = '#1d4d66'; ctx.fillRect(e.x + 3, e.y + 5, 10, 1); ctx.fillRect(e.x + 3, e.y + 11, 10, 1);
      ctx.fillStyle = P.y; ctx.fillRect(e.x + 6, e.y + 7, 4, 3);
    },
    cabinet(ctx, e) {
      ctx.fillStyle = P.k; ctx.fillRect(e.x + 1, e.y, e.w - 2, e.h);
      ctx.fillStyle = '#c0392b'; ctx.fillRect(e.x + 2, e.y + 1, e.w - 4, e.h - 2);
      ctx.fillStyle = '#e9eef3'; ctx.fillRect(e.x + 4, e.y + 3, e.w - 8, e.h - 8);
    },
    motor(ctx, e) {
      const run = e.running && e.running(L);
      ctx.fillStyle = P.k; ctx.fillRect(e.x, e.y + 6, e.w, e.h - 6);
      ctx.fillStyle = '#c0392b'; ctx.fillRect(e.x + 1, e.y + 7, e.w - 2, e.h - 8);
      ctx.fillStyle = '#8f2424'; for (let i = 3; i < e.w - 3; i += 4) ctx.fillRect(e.x + i, e.y + 8, 2, e.h - 10);
      ctx.fillStyle = '#434f54'; ctx.fillRect(e.x - 2, e.y + e.h - 3, e.w + 4, 3);
      if (run) { ctx.fillStyle = L.t % 0.2 < 0.1 ? '#ffe680' : '#78be44'; ctx.fillRect(e.x + e.w - 6, e.y + 3, 4, 3); }
    },
  };
  E.DECOR = DECOR;

  // ---------------- Bucle ----------------
  E.update = function (dt) {
    if (!L || L.done || L.failed) { E.flush(); return; }
    L.t += dt;
    const p = L.p;

    if (pressed('esc')) { E.flush(); G.ui.pause(); return; }
    if (pressed('book')) { E.flush(); G.ui.book(); return; }
    if (pressed('orders')) { E.flush(); G.ui.briefing(L.def.idx, true); return; }
    if (pressed('mute')) G.toggleMute();
    for (let k = 1; k <= 6; k++) if (pressed('s' + k) && p.items[k - 1]) p.sel = k - 1;
    if (pressed('cycle') && p.items.length) p.sel = (p.sel + 1) % p.items.length;

    updatePlayer(dt);
    updateCrates(dt);
    for (const e of L.ents) {
      if (e.dead) continue;
      const ty = TYPES[e.type];
      if (ty && ty.update) ty.update(e, dt);
      if (e.update) e.update(e, dt, L, api);
      if (ty && ty.touch && ov(p, e)) ty.touch(e);
    }
    L.ents = L.ents.filter(e => !e.dead);
    updateFire(dt);
    L.smokeAcc += dt;
    while (L.smokeAcc >= 0.05) { updateSmoke(0.05); L.smokeAcc -= 0.05; }
    updateHazards(dt);
    updateUse(dt);
    updateSprays(dt);
    for (const b of Object.values(L.breakers)) b.offT = b.on ? 0 : b.offT + dt;
    L.dark = L.def.darkness ? L.def.darkness(L) : 0;
    hook('update', dt);

    if (pressed('act')) interact();

    for (const k in L.wflash) L.wflash[k] = Math.max(0, L.wflash[k] - dt);
    if (L.meter) { L.meter.t -= dt; if (L.meter.t <= 0) L.meter = null; }
    for (const f of L.floats) { f.t += dt; f.y -= 14 * dt; }
    L.floats = L.floats.filter(f => f.t < 2.4);
    for (const b of L.bubbles) b.t -= dt;
    L.bubbles = L.bubbles.filter(b => b.t > 0);
    for (const q of L.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.kind === 1 ? -20 : 260) * dt; q.life -= dt; }
    L.parts = L.parts.filter(q => q.life > 0);
    if (L.parts.length > 400) L.parts.splice(0, L.parts.length - 400);
    L.shake = Math.max(0, L.shake - dt);
    L.whiteFlash = Math.max(0, L.whiteFlash - dt * 2);

    // cámara
    const tx = clamp(p.x + p.w / 2 - VW / 2 + p.facing * 18, 0, L.W * T - VW);
    const ty2 = clamp(p.y + p.h / 2 - VH / 2 - 8, 0, L.H * T - VH);
    L.cam.x += (tx - L.cam.x) * Math.min(1, dt * 5);
    L.cam.y += (ty2 - L.cam.y) * Math.min(1, dt * 5);
    E.flush();
  };

  // ---------------- Render ----------------
  const dark = document.createElement('canvas');
  dark.width = VW; dark.height = VH;
  const dctx = dark.getContext('2d');

  E.render = function (ctx) {
    if (!L) { ctx.fillStyle = '#0d1013'; ctx.fillRect(0, 0, VW, VH); return; }
    const p = L.p;
    let cx = Math.round(L.cam.x), cy = Math.round(L.cam.y);
    if (L.shake > 0) { cx += Math.round((Math.random() - 0.5) * 4); cy += Math.round((Math.random() - 0.5) * 4); }
    ctx.save();
    ctx.translate(-cx, -cy);
    const tx0 = Math.max(0, Math.floor(cx / T)), tx1 = Math.min(L.W - 1, Math.floor((cx + VW) / T));
    const ty0 = Math.max(0, Math.floor(cy / T)), ty1 = Math.min(L.H - 1, Math.floor((cy + VH) / T));
    const bg = G.tiles[L.def.bg || 'bg'];
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) ctx.drawImage(bg, tx * T, ty * T);
    if (L.def.drawBack) L.def.drawBack(ctx, L, api);

    // decoración de fondo y cables
    drawWires(ctx);
    for (const e of L.ents) if (e.z === 'back' && TYPES[e.type] && TYPES[e.type].draw) TYPES[e.type].draw(ctx, e);

    // tiles
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const i = ty * L.W + tx, c = L.tiles[i];
      const x = tx * T, y = ty * T;
      if (L.burnt[i]) ctx.drawImage(G.tiles.burnt, x, y);
      if (c === '#') ctx.drawImage(solidAt(tx, ty - 1) || ty === 0 ? G.tiles.solid : G.tiles.top, x, y);
      else if (c === '=') ctx.drawImage(G.tiles.plat, x, y);
      else if (c === 'H') ctx.drawImage(G.tiles.ladder, x, y);
      else if (c === 'c') ctx.drawImage(G.tiles.box, x, y);
      else if (c === 'p') ctx.drawImage(G.tiles.paper, x, y);
      else if (c === 'q') ctx.drawImage(G.tiles.pallet, x, y);
      else if (c === 'w') {
        ctx.fillStyle = '#1f5f9e'; ctx.fillRect(x, y + 5, T, 11);
        ctx.fillStyle = '#3d8bfd'; ctx.fillRect(x, y + 5, T, 2);
        ctx.fillStyle = '#a9dcff'; ctx.fillRect(x + ((Math.floor(L.t * 4) + tx * 5) % 14), y + 5, 2, 1);
      } else if (c === 'o') {
        ctx.fillStyle = '#1a1610'; ctx.fillRect(x, y + 6, T, 10);
        ctx.fillStyle = '#4a3f2a'; ctx.fillRect(x, y + 6, T, 1);
        ctx.fillStyle = '#7a5aa8'; ctx.fillRect(x + ((tx * 7) % 12), y + 8, 3, 1);
      }
    }

    for (const e of L.ents) if (e.z !== 'back' && e.z !== 'front' && TYPES[e.type] && TYPES[e.type].draw) TYPES[e.type].draw(ctx, e);
    for (const c of L.crates) {
      ctx.drawImage(G.spr.get('crate_' + c.mat), Math.round(c.x), Math.round(c.y));
      if (c.electrified) {
        ctx.fillStyle = 'rgba(255,230,128,' + (0.3 + 0.3 * Math.sin(L.t * 30)) + ')';
        ctx.fillRect(Math.round(c.x), Math.round(c.y), 16, 16);
        if (Math.random() < 0.3) sparks(c.x + Math.random() * 16, c.y + Math.random() * 16, 1);
      }
      if (c.burning > 0) ctx.drawImage(G.flames[Math.min(3, Math.floor(c.burning * 4))][Math.floor(L.t * 10) % 3], Math.round(c.x), Math.round(c.y) - 8);
    }

    // jugador
    const blink = p.inv > 0 && Math.floor(L.t * 15) % 2 === 0;
    if (!blink) {
      const rt = L.done ? performance.now() / 1000 : L.t;
      let legs = 'idle';
      if (!p.onGround && !p.onLadder) legs = p.vy < 0 ? 'jump' : 'fall';
      else if (Math.abs(p.vx) > 5) legs = ['w1', 'w2', 'w3', 'w2'][Math.floor(p.anim) % 4];
      else if (p.onLadder && Math.abs(p.vy) > 1) legs = Math.floor(p.y / 5) % 2 ? 'w1' : 'w3';
      const mood = p.hurtT > 0 ? 'hurt' : p.measureT > 0 ? 'measure' : L.inSmoke ? 'cough' : (L.done || p.pickT > 0) ? 'happy' : 'normal';
      const jaw = p.measureT > 0.35 ? 'open' : p.measureT > 0 ? 'closed' : (L.done && Math.floor(rt * 4) % 2 ? 'open' : 'idle');
      let arm = 'down';
      if (p.onLadder) arm = Math.floor(p.y / 6) % 2 ? 'climbA' : 'climbB';
      else if (p.spraying || p.pushT > 0) arm = 'fwd';
      else if (p.pickT > 0 || L.done) arm = 'up';
      else if (p.hurtT > 0.3) arm = Math.floor(rt * 20) % 2 ? 'climbA' : 'climbB';
      let bob = 0;
      if (p.onGround && !p.crouch) bob = Math.abs(p.vx) > 5 ? (Math.floor(p.anim) % 2) : (Math.floor(rt * 1.6) % 2);
      if (L.done) bob = Math.floor(rt * 6) % 2;
      let squash = 1;
      if (p.landT > 0) squash = 0.8;
      else if (!p.onGround && !p.onLadder && p.vy < -170) squash = 1.12;
      let jx = 0, jy = 0;
      if (p.spraying) jx = -p.facing * (Math.floor(rt * 30) % 2);
      if (p.hurtT > 0.3) { jx = Math.round((Math.random() - 0.5) * 2); }
      if (L.done) jy = -Math.abs(Math.round(Math.sin(rt * 7) * 3));
      G.spr.drawPlayer(ctx, Math.round(p.x) - 2 + jx, Math.round(p.y) - 2 + jy, { facing: p.facing, crouch: p.crouch, legs, jaw, mood, t: rt, eq: p.eq, flash: p.hurtT > 0.45, bob, arm, squash, zap: p.measureT > 0 && p.measureT <= 0.35 });
      if (p.pickT > 0 && p.pickItem) {
        const k = 1 - p.pickT / 0.9;
        const iy = Math.round(p.y) - 16 - Math.round(Math.min(1, k * 4) * 4);
        ctx.drawImage(G.spr.get(p.pickItem), Math.round(p.x) - 1, iy);
        if (Math.floor(rt * 12) % 2) { ctx.fillStyle = '#ffe680'; ctx.fillRect(Math.round(p.x) - 3, iy + 2, 1, 1); ctx.fillRect(Math.round(p.x) + 12, iy + 8, 1, 1); ctx.fillRect(Math.round(p.x) + 5, iy - 2, 1, 1); }
      }
      const it = p.items[p.sel];
      if (it && (AGENT[it.id] || it.id === 'detector')) {
        const hx = p.facing > 0 ? Math.round(p.x) + p.w - 2 : Math.round(p.x) - 6;
        const hy = Math.round(p.y) + (p.crouch ? 4 : 9);
        ctx.save();
        if (p.facing < 0) { ctx.translate(hx + 8, hy); ctx.scale(-1, 1); ctx.drawImage(G.spr.get(it.id), 0, 0, 12, 12, 0, 0, 8, 8); }
        else ctx.drawImage(G.spr.get(it.id), 0, 0, 12, 12, hx, hy, 8, 8);
        ctx.restore();
      }
    }

    // objetos que caen
    ctx.fillStyle = '#8a9ba1';
    for (const d of L.drops) { ctx.drawImage(G.spr.get('wrench'), Math.round(d.x), Math.round(d.y)); }

    // fuego
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const f = L.fire[ty * L.W + tx];
      if (f <= 0.02) continue;
      const sz = Math.min(3, Math.floor(f * 4));
      const fr = (Math.floor(L.t * 10) + tx) % 3;
      ctx.drawImage(G.flames[sz][fr], tx * T, ty * T);
      if (f > 0.6 && ty > 0 && !solidAt(tx, ty - 1)) ctx.drawImage(G.flames[Math.max(0, sz - 2)][(fr + 1) % 3], tx * T, (ty - 1) * T + 6);
      if (Math.random() < f * 0.08) part(tx * T + Math.random() * 16, ty * T + 4, '#ffb066', 1, (Math.random() - 0.5) * 20, -30);
    }
    // chorros de extintor
    for (const s of L.sprays) {
      ctx.fillStyle = s.agent === 'agua' ? '#7fc8ff' : s.agent === 'co2' ? '#f4f6f7' : '#fff2b0';
      const sz = s.agent === 'agua' ? 1 : 2;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), sz, sz);
    }
    for (const q of L.parts) { ctx.fillStyle = q.color; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.kind === 1 ? 2 : 1, q.kind === 1 ? 2 : 1); }
    for (const e of L.ents) if (e.z === 'front' && TYPES[e.type] && TYPES[e.type].draw) TYPES[e.type].draw(ctx, e);

    // humo
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const d = L.smoke[ty * L.W + tx];
      if (d < 0.06) continue;
      ctx.drawImage(G.smokeTiles[Math.min(6, Math.ceil(d * 6))], tx * T, ty * T);
    }
    ctx.restore();

    // oscuridad
    if (L.dark > 0) {
      dctx.globalCompositeOperation = 'source-over';
      dctx.clearRect(0, 0, VW, VH);
      dctx.fillStyle = 'rgba(4,7,12,' + L.dark + ')';
      dctx.fillRect(0, 0, VW, VH);
      dctx.globalCompositeOperation = 'destination-out';
      const light = (x, y, r) => {
        const g = dctx.createRadialGradient(x - cx, y - cy, 0, x - cx, y - cy, r);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        dctx.fillStyle = g; dctx.fillRect(x - cx - r, y - cy - r, r * 2, r * 2);
      };
      light(p.x + p.w / 2, p.y + 10, 38);
      for (const e of L.ents) {
        if (e.type === 'emlight') light(e.x + 8, e.y + 20, 64);
        if (e.type === 'sign' && e.kind === 'exit') light(e.x + 8, e.y + 6, 26);
        if (e.type === 'lamp' && energized(e.circuit)) light(e.x + 8, e.y + 30, 70);
        if (e.glow && e.glow(L)) light(e.x + 8, e.y + 8, 30);
        if (e.type === 'puddle' && energized(e.circuit) && Math.random() < 0.6) light(e.hx + (e.spark || 24), e.hy + 8, 16 + Math.random() * 10);
        if (e.type === 'alarm' && L.alarm && L.t % 0.6 < 0.3) light(e.x + 8, e.y + 8, 40);
      }
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        const f = L.fire[ty * L.W + tx];
        if (f > 0.3) light(tx * T + 8, ty * T + 8, 22 + f * 16);
      }
      ctx.drawImage(dark, 0, 0);
    }
    if (L.whiteFlash > 0) { ctx.fillStyle = 'rgba(255,255,240,' + L.whiteFlash + ')'; ctx.fillRect(0, 0, VW, VH); }

    // textos en mundo
    ctx.save();
    ctx.translate(-cx, -cy);
    for (const b of L.bubbles) drawBubble(ctx, b);
    for (const f of L.floats) {
      const a = f.t > 1.8 ? 1 - (f.t - 1.8) / 0.6 : 1;
      ctx.globalAlpha = Math.max(0, a);
      G.font.draw(ctx, f.text, f.x, f.y, f.color, { align: 'center', shadow: '#000' });
      ctx.globalAlpha = 1;
    }
    // indicador de interacción
    if (!L.done) {
      const gs = nearbyGroups();
      if (gs.length) {
        const g0 = gs[0];
        const txt = '[E] ' + (gs.length > 1 ? 'Opciones' : g0.label);
        const ex = g0.e ? g0.e.x + g0.e.w / 2 : p.x + p.w / 2, ey = g0.e ? g0.e.y - 10 : p.y - 22;
        const w = G.font.width(txt) + 6;
        ctx.fillStyle = 'rgba(13,16,19,0.85)'; ctx.fillRect(Math.round(ex - w / 2), Math.round(ey - 2), w, 11);
        G.font.draw(ctx, txt, ex, ey, '#a8dc7a', { align: 'center' });
      }
    }
    if (L.meter) {
      const mx = Math.round(p.x + p.w / 2 - 22), my = Math.round(p.y - 34);
      ctx.fillStyle = P.k; ctx.fillRect(mx, my, 44, 14);
      ctx.fillStyle = '#9fbf6f'; ctx.fillRect(mx + 1, my + 1, 42, 12);
      ctx.fillStyle = '#cfe8a8'; ctx.fillRect(mx + 2, my + 2, 40, 10);
      G.font.draw(ctx, L.meter.text, mx + 22, my + 4, L.meter.color, { align: 'center' });
    }
    ctx.restore();
    if (G.state === 'play') drawHUD(ctx);
  };

  function drawWires(ctx) {
    for (const cid in L.circuits) {
      const c = L.circuits[cid];
      const fl = L.wflash[cid] > 0;
      const live = energized(cid);
      for (const poly of c.wires) {
        ctx.beginPath();
        poly.forEach(([x, y], i) => (i ? ctx.lineTo(x * T, y * T) : ctx.moveTo(x * T, y * T)));
        ctx.lineWidth = 4; ctx.strokeStyle = '#0d1013'; ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = fl && Math.floor(L.t * 8) % 2 ? '#ffffff' : c.color;
        ctx.globalAlpha = live || fl ? 1 : 0.55;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  function drawBubble(ctx, b) {
    const lines = G.font.wrap(b.text, 24);
    const w = Math.max(...lines.map(l => G.font.width(l))) + 8, h = lines.length * 9 + 6;
    const x = Math.round(b.e.x + 6 - w / 2), y = Math.round(b.e.y - h - 8);
    ctx.fillStyle = P.k; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#f4f6f7'; ctx.fillRect(x, y, w, h);
    ctx.fillRect(Math.round(b.e.x + 4), y + h, 4, 3);
    let n = Math.floor((b.t0 - b.t) * 40);
    lines.forEach((l, i) => { if (n > 0) G.font.draw(ctx, l.slice(0, n), x + 4, y + 4 + i * 9, '#141b1f'); n -= l.length; });
    const now = performance.now();
    if (n < 0 && !G.ui.blocking() && now - (drawBubble.last || 0) > 70) { drawBubble.last = now; G.sfx('blip'); }
  }

  function drawHUD(ctx) {
    const p = L.p;
    ctx.fillStyle = 'rgba(13,16,19,0.7)'; ctx.fillRect(0, 0, VW, 13);
    for (let i = 0; i < 3; i++) ctx.drawImage(G.spr.get(i < p.hearts ? 'heart' : 'heartE'), 4 + i * 9, 3);
    if (p.air < 0.999) {
      G.font.draw(ctx, 'AIRE', 34, 4, p.air < 0.35 ? '#ff5a4e' : '#a9dcff');
      ctx.fillStyle = P.k; ctx.fillRect(58, 4, 32, 6);
      ctx.fillStyle = p.air < 0.35 ? '#ff5a4e' : '#4a90c0'; ctx.fillRect(59, 5, Math.round(30 * p.air), 4);
    }
    const s = Math.floor(L.t), tm = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    G.font.draw(ctx, tm, 112, 4, '#8796a5', { align: 'center' });
    const obj = L.def.objective ? L.def.objective(L) : '';
    G.font.draw(ctx, obj, VW - 4, 4, '#ffc72c', { align: 'right' });
    // EPP
    const epp = L.def.epp || [];
    ctx.fillStyle = 'rgba(13,16,19,0.7)'; ctx.fillRect(0, VH - 18, 6 + epp.length * 14, 18);
    epp.forEach((id, i) => {
      ctx.globalAlpha = p.eq[id] ? 1 : 0.22;
      ctx.drawImage(G.spr.get(id), 3 + i * 14, VH - 15);
      ctx.globalAlpha = 1;
    });
    // herramientas
    const n = Math.max(p.items.length, p.items.length ? 1 : 6);
    const bx = Math.round(VW / 2 - n * 9);
    ctx.fillStyle = 'rgba(13,16,19,0.7)'; ctx.fillRect(bx - 3, VH - 20, n * 18 + 4, 20);
    if (!p.items.length) G.font.draw(ctx, 'SIN HERRAMIENTAS', VW / 2, VH - 13, '#55626f', { align: 'center' });
    p.items.forEach((it, i) => {
      const x = bx + i * 18, y = VH - 18;
      ctx.fillStyle = i === p.sel ? '#78be44' : '#3a4652'; ctx.fillRect(x - 1, y - 1, 18, 18);
      ctx.fillStyle = '#1c262c'; ctx.fillRect(x, y, 16, 16);
      ctx.drawImage(G.spr.get(it.id), x + 2, y + 1);
      G.font.draw(ctx, String(i + 1), x + 1, y + 1, '#8796a5');
      if (it.charge !== undefined) { ctx.fillStyle = '#d64545'; ctx.fillRect(x + 1, y + 14, 14, 1); ctx.fillStyle = '#a8dc7a'; ctx.fillRect(x + 1, y + 14, Math.round(14 * it.charge), 1); }
    });
    const it = p.items[p.sel];
    if (it) G.font.draw(ctx, AGENT[it.id] ? '[F] DESCARGAR' : it.id === 'detector' ? '[F] VERIFICAR' : '', bx + n * 18 + 4, VH - 12, '#8796a5');
    if (G.muted) G.font.draw(ctx, 'SIN SONIDO', VW - 4, VH - 12, '#55626f', { align: 'right' });
  }
})();

// Definición de los 3 niveles: mapa, entidades, guion y evaluación.
(function () {
  const T = 16;
  const P = G.PAL;
  const D = G.E.DECOR;
  const font = G.font;

  // ---------- Decoración específica ----------
  D.button = (ctx, e) => {
    const on = G.E.api.energized(e.circuit);
    ctx.fillStyle = P.k; ctx.fillRect(e.x + 3, e.y + 2, 10, 12);
    ctx.fillStyle = '#8a9ba1'; ctx.fillRect(e.x + 4, e.y + 3, 8, 10);
    ctx.fillStyle = on ? '#78be44' : '#5a1a1a'; ctx.fillRect(e.x + 6, e.y + 5, 4, 2);
    ctx.fillStyle = P.y; ctx.fillRect(e.x + 6, e.y + 9, 4, 3);
  };
  D.sidedoor = (ctx, e) => {
    ctx.fillStyle = P.k; ctx.fillRect(e.x + 2, e.y, 13, e.h);
    ctx.fillStyle = '#5e3f22'; ctx.fillRect(e.x + 3, e.y + 1, 11, e.h - 1);
    ctx.fillStyle = '#6e4826'; ctx.fillRect(e.x + 5, e.y + 4, 7, 8); ctx.fillRect(e.x + 5, e.y + 16, 7, 10);
    ctx.fillStyle = P.y; ctx.fillRect(e.x + 12, e.y + 16, 1, 2);
  };
  D.exitdoor = (ctx, e) => {
    ctx.fillStyle = P.k; ctx.fillRect(e.x + 1, e.y, e.w - 2, e.h);
    ctx.fillStyle = '#2f9e44'; ctx.fillRect(e.x + 2, e.y + 1, e.w - 4, e.h - 1);
    ctx.fillStyle = '#e9eef3'; ctx.fillRect(e.x + 4, e.y + 12, e.w - 8, 2);
  };
  D.deskreg = (ctx, e) => {
    D.desk(ctx, e);
    ctx.drawImage(G.spr.get('regleta'), e.x + 18, e.y - 2);
    ctx.fillStyle = P.k; ctx.fillRect(e.x + 2, e.y - 4, 12, 10);
    ctx.fillStyle = '#2b343d'; ctx.fillRect(e.x + 3, e.y - 3, 10, 7);
    ctx.fillStyle = '#d64545'; ctx.fillRect(e.x + 30, e.y + 1, 6, 4);
    ctx.fillStyle = '#141b1f'; ctx.fillRect(e.x + 14, e.y + 4, 6, 1); ctx.fillRect(e.x + 28, e.y + 4, 3, 1);
  };
  D.arcline = (ctx, e) => {
    for (let y = 0; y < e.h; y += 4) { ctx.fillStyle = (y / 4) % 2 ? '#ffffff' : '#d64545'; ctx.fillRect(e.x + 14, e.y + y, 2, 4); }
    ctx.fillStyle = 'rgba(214,69,69,0.25)'; ctx.fillRect(e.x + 16, e.y + e.h - 2, 16, 2);
  };
  D.bus = (ctx, e) => {
    const live = G.E.api.energized('q1') || G.E.api.energized('q2');
    for (let x = e.x; x < e.x + e.w; x += 16) {
      ctx.fillStyle = P.k; ctx.fillRect(x, e.y, 16, e.h);
      ctx.fillStyle = '#3a4652'; ctx.fillRect(x + 1, e.y + 1, 14, e.h - 2);
      ctx.fillStyle = '#6b7c82'; ctx.fillRect(x + 1, e.y + 1, 2, e.h - 2);
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = live && (Math.floor(G.E.get().t * 6) + k + x) % 5 === 0 ? '#ffe680' : '#d9823b';
        ctx.fillRect(x + 4, e.y + 5 + k * 8, 10, 3);
      }
    }
    if (live) font.draw(ctx, '⚡', e.x + e.w / 2, e.y - 9, '#ffc72c', { align: 'center' });
  };
  D.link = (ctx, e) => {
    const L = G.E.get();
    ctx.fillStyle = P.k; ctx.fillRect(e.x + 1, e.y, 14, e.h);
    ctx.fillStyle = '#2b343d'; ctx.fillRect(e.x + 2, e.y + 1, 12, e.h - 2);
    ctx.fillStyle = '#d9823b'; ctx.fillRect(e.x + 6, e.y + 3, 4, 7); ctx.fillRect(e.x + 6, e.y + e.h - 10, 4, 7);
    if (L.link === 'cobre') { ctx.fillStyle = '#e8a060'; ctx.fillRect(e.x + 5, e.y + 9, 6, e.h - 18); }
    else if (L.link === 'madera') { ctx.fillStyle = '#9a6a3a'; ctx.fillRect(e.x + 5, e.y + 9, 6, e.h - 18); }
    else if (L.t % 1 < 0.5) { ctx.fillStyle = '#ffc72c'; ctx.fillRect(e.x + 7, e.y + 14, 2, 4); }
  };
  D.pumpctrl = (ctx, e) => {
    const L = G.E.get();
    ctx.fillStyle = P.k; ctx.fillRect(e.x + 1, e.y, 14, e.h);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(e.x + 2, e.y + 1, 12, e.h - 2);
    ctx.fillStyle = '#1c262c'; ctx.fillRect(e.x + 4, e.y + 4, 8, 5);
    ctx.fillStyle = G.E.api.energized('bomba') ? '#78be44' : '#5a1a1a'; ctx.fillRect(e.x + 5, e.y + 5, 2, 3);
    ctx.fillStyle = L.pump ? '#ffe680' : '#5a4a1a'; ctx.fillRect(e.x + 9, e.y + 5, 2, 3);
    ctx.fillStyle = '#e9eef3'; ctx.fillRect(e.x + 5, e.y + 14, 6, 6);
  };
  D.vent = (ctx, e) => {
    ctx.fillStyle = P.k; ctx.fillRect(e.x + 1, e.y + 10, 14, 6);
    ctx.fillStyle = '#8a9ba1'; ctx.fillRect(e.x + 2, e.y + 11, 12, 4);
    ctx.fillStyle = '#434f54';
    const a = Math.floor(G.E.get().t * 12) % 3;
    for (let k = 0; k < 3; k++) ctx.fillRect(e.x + 3 + k * 4, e.y + 12, a === k ? 3 : 1, 2);
  };
  D.sprinklerPipe = (ctx, e) => {
    ctx.fillStyle = P.k; ctx.fillRect(e.x, e.y + 3, e.w, 4);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(e.x, e.y + 4, e.w, 2);
  };

  // Rociador
  function sprinkler(api, tx) {
    return api.ent('decor', {
      tx, ty: 1, kind: 'none', z: 'front',
      update(e, dt, L) {
        const cx = tx;
        if (!e.open) {
          for (let dx = -1; dx <= 1 && !e.open; dx++) for (let y = 2; y < L.H - 1; y++) {
            const x = cx + dx;
            if (x >= 0 && x < L.W && L.fire[y * L.W + x] > 0.5) { e.open = true; break; }
          }
        }
        if (!e.open) return;
        if (!L.pump && !L.flags.sinPresion && L.p.x > 38 * T) { L.flags.sinPresion = true; api.card('sin_presion'); }
        if (L.pump) {
          for (let dx = -2; dx <= 2; dx++) for (let y = 2; y < L.H - 1; y++) {
            const i = y * L.W + cx + dx;
            if (L.fire[i] > 0) { L.fire[i] = Math.max(0, L.fire[i] - 0.5 * dt); if (L.fire[i] === 0) L.flags.sprinklerKills = (L.flags.sprinklerKills || 0) + 1; }
          }
          for (const c of L.crates) if (c.burning > 0 && Math.abs(c.x / T - cx) < 3) c.burning = Math.max(0, c.burning - 0.5 * dt);
          for (let k = 0; k < 3; k++) api.part(cx * T + 8, T + 10, '#7fc8ff', 0, (Math.random() - 0.5) * 120, 20 + Math.random() * 40);
          if (!L.flags.sprinklerCard) { L.flags.sprinklerCard = true; api.card('rociadores'); }
        } else if (Math.random() < 3 * dt) api.part(cx * T + 8, T + 10, '#7fc8ff', 0, 0, 10);
      },
      draw(ctx, e) {
        ctx.drawImage(G.spr.get('rociador'), e.x + 2, e.y + 2);
        if (e.open) { ctx.fillStyle = '#ffffff'; ctx.fillRect(e.x + 7, e.y + 7, 2, 2); }
      },
    });
  }
  // Las entidades decor con draw propio
  const baseDecorDraw = G.E.TYPES.decor.draw;
  G.E.TYPES.decor.draw = (ctx, e) => { if (e.draw) e.draw(ctx, e); else baseDecorDraw(ctx, e); };

  // NPC que vuelve a energizar interruptores apagados (lección de LOTO).
  function reenergizer(L, api, o) {
    const st = { state: 'idle', visits: 0, t: 0 };
    const npc = o.npc;
    function arrive() {
      const b = st.target;
      npc.facing = 1;
      if (b.locked) {
        api.say(npc, 'Tiene candado y tarjeta: «NO OPERAR». No lo toco.', 3.5);
        L.flags.npcRespected = true;
        api.card('loto_ok');
      } else if (!b.on) {
        api.say(npc, '¿Quién bajó el ' + b.id + '? Lo vuelvo a subir...', 3.5);
        b.on = true;
        api.sfx('breaker');
        L.flags.npcReenergized = (L.flags.npcReenergized || 0) + 1;
        L.flags['npcOn_' + b.circuit] = true;
        api.card('loto_npc');
        if (o.onReenergize) o.onReenergize(b);
      } else api.say(npc, 'Ya está encendido. Sigo con lo mío.', 2);
      st.state = 'wait'; st.t = 3;
    }
    return function (dt) {
      for (const id of o.breakers) if (L.breakers[id].on) L.breakers[id].visited = false;
      if (st.state === 'idle' && st.visits < 3) {
        for (const id of o.breakers) {
          const b = L.breakers[id];
          if (!b.on && b.offT >= o.delay && !b.visited) {
            b.visited = true; st.target = b; st.state = 'go'; st.visits++;
            npc.hidden = false;
            npc.path = [[o.panelX, npc.y]];
            npc.onArrive = arrive;
            api.say(npc, o.call || '¿Por qué está apagado esto?', 2.2);
            break;
          }
        }
      } else if (st.state === 'wait') {
        st.t -= dt;
        if (st.t <= 0) {
          st.state = 'return';
          npc.path = [[o.homeX, npc.y]];
          npc.onArrive = () => { if (o.hide) npc.hidden = true; npc.facing = o.homeFacing || 1; st.state = 'idle'; };
        }
      }
    };
  }

  // =====================================================================
  // NIVEL 1: EL TALLER
  // =====================================================================
  const L1 = {
    idx: 0, w: 56, h: 14, bg: 'bg', start: [2, 11], epp: ['casco', 'lentes', 'guantes'],
    map: [
      ['#', 0, 0, 55, 0], ['#', 0, 0, 0, 13], ['#', 55, 0, 55, 13], ['#', 0, 12, 55, 13], ['w', 28, 12, 34, 12],
      ['#', 26, 6, 36, 8], ['=', 24, 7, 25, 7], ['=', 22, 9, 23, 9], ['=', 8, 10, 9, 10], ['=', 9, 8, 10, 8],
      ['=', 15, 10, 16, 10], ['#', 52, 1, 52, 9],
    ],
    setup(L, api) {
      api.breaker('B1', 'TOMAS TALLER', 'luces');
      api.breaker('B2', 'ILUMINACIÓN', 'tomas');
      api.breaker('B3', 'PORTÓN', 'porton');
      api.circuit('luces', { name: 'amarillo', color: '#ffc72c', breaker: 'B1', amps: () => 1.8, wires: [[[11.4, 9], [11.4, 1.35], [48, 1.35]]] });
      api.circuit('tomas', { name: 'rojo', color: '#ff5a4e', breaker: 'B2', amps: () => 0.3, wires: [[[12.2, 11], [12.2, 11.55], [25.3, 11.55]]] });
      api.circuit('porton', { name: 'azul', color: '#4aa3ff', breaker: 'B3', amps: L => (L.door.open > 0 && L.door.open < 1 ? 3.2 : 0), wires: [[[12.6, 9], [12.6, 2.2], [51.5, 2.2], [51.5, 9.6]]] });

      api.ent('decor', { kind: 'sidedoor', tx: 1, ty: 10, th: 2, z: 'back' });
      api.ent('decor', { kind: 'locker', tx: 3, ty: 10, tw: 3, th: 2, z: 'back' });
      api.ent('decor', { kind: 'table', tx: 8, ty: 10, tw: 2, th: 2, z: 'back' });
      api.ent('decor', { kind: 'table', tx: 15, ty: 10, tw: 2, th: 2, z: 'back' });
      api.ent('sign', { tx: 4, ty: 7, text: 'EPP', kind: 'green', z: 'back' });
      api.ent('sign', { px: 11 * T + 8, py: 5 * T + 4, text: 'TABLERO TG-1', kind: 'info', z: 'back' });
      api.ent('sign', { tx: 23, ty: 3, text: 'CAÍDA DE OBJETOS|USE CASCO', kind: 'warn', z: 'back' });
      api.ent('sign', { tx: 19, ty: 6, text: 'PELIGRO|220 V', kind: 'danger', z: 'back' });
      api.ent('sign', { tx: 53, ty: 8, text: 'SALIDA', kind: 'exit', z: 'back' });
      for (const x of [16, 21, 41, 47]) api.ent('lamp', { tx: x, ty: 1, circuit: 'luces', z: 'back' });
      api.ent('panel', { tx: 11, ty: 9, tw: 2, th: 2, breakers: ['B1', 'B2', 'B3'], needs: ['guantes', 'lentes'], label: 'Tablero TG-1', z: 'back' });
      api.ent('puddle', { x0: 28, x1: 34, ty: 12, circuit: 'tomas', outlet: [25, 11], spark: 40 });
      api.ent('fallzone', { tx: 28, ty: 1, tw: 7, th: 1, period: 0.5 });

      api.ent('pickup', { item: 'guantes', tx: 4, ty: 11 });
      api.ent('pickup', { item: 'lentes', tx: 6, ty: 11 });
      api.ent('pickup', { item: 'casco', tx: 8, ty: 11 });
      api.ent('pickup', { item: 'candado', tx: 10, ty: 7 });
      api.ent('pickup', { item: 'detector', tx: 16, ty: 9 });
      api.crate(19, 11, 'wood');

      L.door = api.ent('door', { kind: 'roll', tx: 52, ty: 10, th: 2, open: 0, label: 'Portón' });
      api.ent('decor', {
        kind: 'button', tx: 50, ty: 10, circuit: 'porton', label: 'Control del portón',
        actions: () => (L.door.target >= 1 ? null : [{
          label: 'Abrir el portón', run: () => {
            if (!api.energized('porton')) { api.sfx('buzz'); api.toast('El portón no tiene energía. ¿Qué interruptor lo alimenta?', 'warn'); return; }
            L.door.target = 1; api.sfx('motor');
          },
        }]),
      });
      api.ent('exit', { tx: 53, ty: 10, tw: 2, th: 2 });

      const npc = api.ent('npc', { tx: 1, ty: 11, sprite: 'npc', hidden: true, label: 'Compañero' });
      L.npcUpdate = reenergizer(L, api, { npc, breakers: ['B1', 'B2', 'B3'], delay: 7, panelX: 10 * T - 4, homeX: 1 * T + 2, hide: true, call: '¿Mmm? ¿Por qué hay algo apagado?' });
    },
    darkness: L => (G.E.api.energized('luces') ? 0 : 0.86),
    objective(L) {
      if (!L.flags.crossed) return 'ELIMINA EL PELIGRO DEL CHARCO';
      return L.door.open < 1 ? 'ABRE EL PORTÓN Y SAL' : 'SAL POR EL PORTÓN';
    },
    on: {
      breaker(L, api, b) {
        if (b.id === 'B1' && !b.on && !L.flags.trap) { L.flags.trap = true; api.card('rotulado'); }
        if (b.id === 'B3' && !b.on) api.toast('El circuito del portón quedó sin energía.', 'warn');
      },
      measure(L, api, cid, a) { if (cid === 'tomas' && a > 0) api.card('fuga'); },
      verify(L, api, cid, en) { if (cid === 'tomas') L.flags.verified = !en; },
      update(L, api, dt) {
        if (!L.flags.intro && L.t > 0.3) { L.flags.intro = true; api.card('pinza'); }
        L.npcUpdate(dt);
        if (api.energized('tomas')) L.flags.verified = false;
        const p = L.p;
        if (!L.flags.crossed && p.x > 36 * T + 4) {
          const f = L.flags;
          f.crossed = true;
          f.route = p.y > 9 * T ? 'charco' : 'arriba';
          f.crossOff = !api.energized('tomas');
          f.crossLocked = L.breakers.B2.locked;
          f.crossVerified = !!f.verified;
          if (f.route === 'arriba') api.toast('Esquivaste el charco... pero sigue energizado para el próximo que pase.', 'warn');
          else if (f.crossOff && !f.crossVerified) api.toast('Cruzaste sin verificar ausencia de tensión. Hoy tuviste suerte.', 'warn');
          else if (f.crossOff) api.toast('¡Peligro eliminado y verificado! Ahora, el portón.', 'ok');
        }
      },
    },
    evaluate(L) {
      const f = L.flags, h = L.p.hearts;
      const full = f.route === 'charco' && f.crossOff && f.crossLocked && f.crossVerified;
      let stars = 1;
      if (full && h === 3) stars = 3;
      else if (h >= 2 && ((f.route === 'charco' && f.crossOff && (f.crossLocked || f.crossVerified)) || (f.route === 'arriba' && !f.hurt_caida))) stars = 2;
      let sol;
      if (full) sol = 'Identificaste el circuito ' + (f.measured ? 'midiendo con la pinza' : 'siguiendo el cableado') + ', cortaste el interruptor correcto, lo bloqueaste con candado y tarjeta y verificaste la ausencia de tensión antes de cruzar. Es el procedimiento para crear una condición de trabajo eléctricamente segura.';
      else if (f.route === 'charco' && f.crossOff) sol = 'Cortaste la energía del circuito correcto: eliminaste el peligro en la fuente. Te faltó ' + [!f.crossLocked && 'bloquear con candado y tarjeta', !f.crossVerified && 'verificar con el verificador'].filter(Boolean).join(' y ') + '.';
      else if (f.route === 'arriba') sol = 'Rodeaste el peligro por arriba. Llegaste, pero el charco sigue energizado para el próximo que pase: esquivar no es eliminar.';
      else sol = 'Cruzaste el charco con el circuito energizado. La electricidad no da segundas oportunidades.';
      return {
        stars,
        sol,
        checks: [
          { ok: !!(f.got_guantes && f.got_lentes), t: 'Usaste el EPP adecuado para operar el tablero' },
          { ok: (f.measured || 0) > 0, t: 'Mediste con la pinza para identificar los circuitos' },
          { ok: f.route === 'charco' && f.crossOff, t: 'Eliminaste el peligro en la fuente (circuito correcto)' },
          { ok: !!f.crossLocked, t: 'Bloqueaste y etiquetaste el interruptor (LOTO)' },
          { ok: !!f.crossVerified, t: 'Verificaste la ausencia de tensión antes de cruzar' },
          { ok: !f.npcOn_tomas, t: 'Nadie reenergizó el circuito mientras trabajabas' },
          { ok: !f.hurt_choque && !f.hurt_caida, t: 'Sin choques eléctricos ni golpes' },
        ],
        others: [
          { done: full, t: 'Medir los circuitos, cortar B2 (rotulado «ILUMINACIÓN»), colocar candado y tarjeta y verificar con el verificador antes de cruzar.' },
          { done: f.route === 'arriba', t: 'Subir por la estantería usando la caja de madera como escalón, con casco por la caída de objetos. Llegas, pero el peligro queda.' },
          { done: false, t: 'En una instalación bien diseñada, un interruptor diferencial de 30 mA habría cortado la fuga por sí solo (control de ingeniería).' },
        ],
        lesson: 'jerarquia',
      };
    },
  };

  // =====================================================================
  // NIVEL 2: LAS OFICINAS
  // =====================================================================
  const REG = [28, 7];
  const L2 = {
    idx: 1, w: 60, h: 17, bg: 'bg2', start: [57, 7], epp: ['lentes', 'guantes'], spread: 0.14, smokeRate: 4,
    map: [
      ['#', 0, 0, 59, 0], ['#', 0, 0, 0, 16], ['#', 59, 0, 59, 16], ['#', 0, 15, 59, 16], ['#', 0, 8, 59, 8],
      ['H', 3, 8, 3, 14], ['H', 48, 8, 48, 14], ['#', 21, 1, 21, 4], ['#', 37, 1, 37, 4],
      ['c', 24, 7, 26, 7], ['c', 30, 7, 32, 7], ['c', 31, 6, 31, 6], ['p', 33, 3, 35, 7], ['p', 22, 4, 23, 7],
    ],
    setup(L, api) {
      api.breaker('B1', 'ILUMINACIÓN', 'luces');
      api.breaker('B2', 'TOMAS ARCHIVO', 'archivo');
      api.breaker('B3', 'TOMAS OFICINAS', 'oficinas');
      api.circuit('luces', { name: 'amarillo', color: '#ffc72c', breaker: 'B1', amps: () => 3.6, wires: [[[42.4, 6], [42.4, 1.35], [8, 1.35]], [[42.4, 1.35], [55, 1.35]]] });
      api.circuit('archivo', { name: 'rojo', color: '#ff5a4e', breaker: 'B2', amps: () => 14.8, wires: [[[43, 6], [43, 2.3], [29.6, 2.3], [29.6, 7.1]]] });
      api.circuit('oficinas', { name: 'azul', color: '#4aa3ff', breaker: 'B3', amps: () => 4.1, wires: [[[43.6, 6], [43.6, 3.1], [55.5, 3.1], [55.5, 7.2]]] });
      const ri = REG[1] * L.W + REG[0];
      L.fuel[ri] = 1.4; L.fcls[ri] = 'C'; L.fsrc[ri] = 'archivo';
      for (const x of [27, 29]) L.fuel[REG[1] * L.W + x] = 0.8; // escritorio de madera
      for (const y of [13, 14]) L.vent[y * L.W + 1] = 1;

      for (const x of [8, 28, 44, 54]) api.ent('lamp', { tx: x, ty: 1, circuit: 'luces', z: 'back' });
      for (const x of [15, 35, 52]) api.ent('lamp', { tx: x, ty: 9, circuit: 'luces', z: 'back' });
      for (const [x, y] of [[12, 2], [29, 2], [41, 2], [9, 10], [40, 10], [20, 10]]) api.ent('emlight', { tx: x, ty: y, z: 'back' });
      api.ent('decor', { kind: 'desk', tx: 6, ty: 7, tw: 3, z: 'back' });
      api.ent('decor', { kind: 'pc', tx: 7, ty: 7, z: 'back' });
      api.ent('decor', { kind: 'deskreg', tx: 27, ty: 7, tw: 3, z: 'back' });
      api.ent('decor', { kind: 'desk', tx: 52, ty: 7, tw: 3, z: 'back' });
      api.ent('decor', { kind: 'pc', tx: 53, ty: 7, z: 'back' });
      api.ent('sign', { tx: 29, ty: 3, text: 'ARCHIVO', kind: 'info', z: 'back' });
      api.ent('sign', { tx: 44, ty: 3, text: 'NO USAR EN|CASO DE INCENDIO', kind: 'danger', z: 'back' });
      api.ent('sign', { tx: 51, ty: 3, text: 'ESCALERA ↓', kind: 'exit', z: 'back' });
      api.ent('sign', { tx: 4, ty: 3, text: 'ESCALERA ↓', kind: 'exit', z: 'back' });
      api.ent('sign', { tx: 1, ty: 10, text: 'SALIDA', kind: 'exit', z: 'back' });
      api.ent('sign', { tx: 26, ty: 10, text: '← SALIDA', kind: 'exit', z: 'back' });
      api.ent('sign', { tx: 42, ty: 10, text: '← SALIDA', kind: 'exit', z: 'back' });
      api.ent('sign', { tx: 30, ty: 11, text: 'CO₂', kind: 'danger', z: 'back' });
      api.ent('decor', { kind: 'exitdoor', tx: 1, ty: 13, th: 2, z: 'back' });
      api.ent('decor', { kind: 'cabinet', tx: 30, ty: 13, th: 2, z: 'back' });

      api.ent('alarm', { tx: 40, ty: 6, z: 'back' });
      api.ent('panel', { tx: 42, ty: 6, tw: 2, th: 2, breakers: ['B1', 'B2', 'B3'], needs: ['guantes', 'lentes'], label: 'Tablero del piso 2', z: 'back' });
      api.ent('elevator', { tx: 45, ty: 6, tw: 2, th: 2, z: 'back' });
      api.ent('elevator', { tx: 45, ty: 13, tw: 2, th: 2, z: 'back', actions: () => null });
      L.doorA = api.ent('door', { kind: 'swing', tx: 21, ty: 5, th: 3, open: 1, label: 'Puerta del archivo (oeste)' });
      L.doorB = api.ent('door', { kind: 'swing', tx: 37, ty: 5, th: 3, open: 1, label: 'Puerta del archivo' });

      api.ent('pickup', { item: 'ext_agua', tx: 50, ty: 7 });
      api.ent('pickup', { item: 'lentes', tx: 55, ty: 7 });
      api.ent('pickup', { item: 'guantes', tx: 56, ty: 7 });
      api.ent('pickup', { item: 'ext_co2', tx: 31, ty: 14 });
      api.ent('exit', { tx: 1, ty: 12, tw: 1, th: 3 });

      const cw = api.ent('npc', { tx: 9, ty: 7, sprite: 'office', facing: -1, speed: 48, label: 'Compañero' });
      L.cw = cw;
      cw.update = (e, dt) => {
        const f = L.flags;
        if (f.cwGone || f.cwLeaving) return;
        const sm = G.E.smokeAt(e.x + 6, e.y + 3);
        if (L.alarm || sm > 0.4) {
          f.cwLeaving = true;
          f.cwLate = !L.alarm;
          api.say(e, L.alarm ? '¡La alarma! Salgo por la escalera.' : '¡Cof! ¡Humo! ¿Por qué nadie avisó?', 3);
          const upY = e.y, lowY = 14 * T + T - 19;
          e.path = [[3 * T + 2, upY], [3 * T + 2, lowY], [1 * T, lowY]];
          e.onArrive = () => { e.hidden = true; f.cwGone = true; };
        }
      };
      L.reg = { x: REG[0], y: REG[1], i: ri };
    },
    darkness: L => (G.E.api.energized('luces') ? 0 : 0.72),
    developed: L => !!L.flags.developed,
    objective(L) {
      if (!L.alarm) return 'DA LA ALARMA';
      if (L.flags.fireOn && !L.flags.developed && !L.flags.extinguished) return 'CONTROLA EL FUEGO O EVACÚA';
      return 'EVACÚA: SALIDA EN PLANTA BAJA';
    },
    on: {
      pickup(L, api, id) { if (id.startsWith('ext_')) api.card('clases_fuego'); },
      breaker(L, api, b) {
        if (b.id === 'B2' && !b.on) L.flags.powerCut = true;
        if (b.id === 'B1' && !b.on) api.card('emergencia_luz');
      },
      fireDeenergized(L, api) { if (!L.flags.cdone) { L.flags.cdone = true; api.card('corte_energia'); } },
      extinguished(L, api, i, agent, cls) {
        if (i === L.reg.i && cls === 'C' && api.energized('archivo') && !L.flags.reignited && !L.flags.reigniteT) L.flags.reigniteT = L.t + 5;
      },
      door(L, api, e, open) {
        if (!open && e === L.doorB && api.burning(22, 36) > 0) { L.flags.doorClosed = true; api.card('puerta'); }
      },
      update(L, api, dt) {
        const f = L.flags, p = L.p;
        if (!f.fireOn && L.t > 2.5) {
          f.fireOn = true;
          api.ignite(REG[0], REG[1], 0.35, 'C');
          api.toast('¡Huele a quemado! Algo se incendia en la sala de archivo.', 'warn');
          api.sfx('buzz');
        }
        if (f.fireOn && !f.regCard && Math.abs(p.x / T - REG[0]) < 8 && Math.abs(p.y / T - REG[1]) < 3) { f.regCard = true; api.card('regleta'); }
        if (f.reigniteT && L.t > f.reigniteT) {
          f.reigniteT = null;
          if (api.energized('archivo')) {
            f.reignited = true;
            L.fuel[L.reg.i] = Math.max(L.fuel[L.reg.i], 0.8);
            api.ignite(REG[0], REG[1], 0.45, 'C');
            api.sparks(REG[0] * T + 22, REG[1] * T + 2, 10);
            api.card('reignicion');
          }
        }
        const n = api.burning(0, 59);
        if (f.fireOn && !f.developed && api.burning(22, 36) >= 13) { f.developed = true; api.card('desarrollado'); }
        if (f.fireOn && n > 0) f.hadFire = true;
        if (f.hadFire && n === 0 && !f.extinguished) {
          f.extinguished = true;
          api.toast('¡Fuego extinguido! Ahora evacúa y reporta.', 'ok');
          api.card('triangulo');
        }
      },
    },
    evaluate(L) {
      const f = L.flags, h = L.p.hearts;
      const cwOk = (f.cwGone || f.cwLeaving) && !f.cwLate;
      const controlled = f.extinguished || f.doorClosed;
      const causeAttacked = f.powerCut || f.ext_co2;
      const errors = [f.hurt_agua_c, f.elevator, !f.alarm, !cwOk].filter(Boolean).length;
      let stars = 1;
      if (f.alarm && cwOk && !f.hurt_agua_c && !f.elevator && controlled && h >= 2) stars = 3;
      else if (f.alarm && errors <= 1) stars = 2;
      const parts = [];
      parts.push(f.alarm ? 'Diste la alarma a los ' + Math.round(f.alarmT) + ' s' : 'No diste la alarma');
      if (f.extinguished) parts.push(f.powerCut ? 'cortaste la energía y apagaste el fuego' : f.ext_co2 ? 'apagaste el fuego con CO₂' : 'apagaste el fuego');
      else if (f.doorClosed) parts.push('confinaste el fuego cerrando la puerta');
      else parts.push('el fuego quedó sin controlar');
      parts.push(f.elevator ? 'y usaste el ascensor (¡nunca en un incendio!)' : 'y evacuaste por la escalera');
      return {
        stars,
        sol: parts.join(', ') + '.' + (cwOk ? ' Tu compañero salió a tiempo.' : ' Tu compañero no se enteró a tiempo.'),
        checks: [
          { ok: !!f.alarm, t: 'Diste la alarma' + (f.alarm ? ' (' + Math.round(f.alarmT) + ' s)' : '') },
          { ok: cwOk, t: 'Tu compañero evacuó a tiempo' },
          { ok: !!controlled, t: 'Controlaste o confinaste el fuego' },
          { ok: !!causeAttacked, t: 'Atacaste la causa eléctrica (corte de energía o CO₂)' },
          { ok: !f.hurt_agua_c, t: 'No usaste agua sobre el equipo energizado' },
          { ok: !f.elevator, t: 'Evacuaste por la escalera, sin ascensor' },
          { ok: !f.hurt_humo, t: 'No te intoxicaste con humo' },
        ],
        others: [
          { done: !!(f.powerCut && f.extinguished), t: 'Alarma, cortar «TOMAS ARCHIVO» en el tablero y apagar con el extintor de agua: sin energía, ya es un fuego Clase A.' },
          { done: !!(f.ext_co2 && f.extinguished), t: 'Alarma y apagar con el extintor de CO₂ de planta baja, adecuado para fuego eléctrico (Clase C).' },
          { done: !!(f.doorClosed && !f.extinguished), t: 'Si el fuego ya está fuera de control: alarma, cerrar la puerta del archivo y evacuar agachado.' },
        ],
        lesson: 'humo',
      };
    },
  };

  // =====================================================================
  // NIVEL 3: LA PLANTA
  // =====================================================================
  const L3 = {
    idx: 2, w: 72, h: 15, bg: 'bg3', start: [1, 12], epp: ['casco', 'guantes', 'ropa', 'careta'], spread: 0.1,
    map: [
      ['#', 0, 0, 71, 0], ['#', 0, 0, 0, 14], ['#', 71, 0, 71, 14], ['#', 0, 13, 71, 14],
      ['o', 12, 13, 18, 13], ['=', 10, 6, 20, 6], ['H', 9, 6, 9, 12],
      ['#', 21, 1, 21, 10], ['#', 37, 1, 37, 10], ['#', 46, 1, 46, 10], ['=', 35, 10, 36, 10],
      ['q', 50, 12, 67, 12], ['q', 52, 11, 53, 11], ['q', 56, 10, 58, 11], ['q', 61, 11, 63, 11], ['q', 66, 11, 66, 11],
    ],
    setup(L, api) {
      api.breaker('Q1', 'ILUMINACIÓN PLANTA', 'q1');
      api.breaker('Q2', 'COMPRESOR', 'q2');
      api.breaker('Q3', '(ilegible)', 'q3');
      L.link = null;
      api.circuit('q1', { name: 'amarillo', color: '#ffc72c', breaker: 'Q1', amps: () => 18.2, wires: [[[23.5, 11], [23.5, 1.35], [68, 1.35]]] });
      api.circuit('q2', { name: 'azul', color: '#4aa3ff', breaker: 'Q2', amps: () => 31.5, wires: [[[24.5, 11], [24.5, 2.3], [44.6, 2.3], [44.6, 11.4]]] });
      api.circuit('q3', { name: 'rojo', color: '#ff5a4e', breaker: 'Q3', amps: L => (L.pump ? 38.5 : 0), wires: [[[25.5, 11], [25.5, 9.3], [28.5, 9.3], [28.5, 11]]] });
      api.circuit('bomba', { name: 'rojo de la bomba', color: '#ff5a4e', up: 'q3', cond: L => L.link === 'cobre', amps: L => (L.pump ? 38.5 : 0), wires: [[[28.8, 11], [28.8, 8.4], [41.5, 8.4], [41.5, 11.5]]] });

      for (const x of [4, 15, 29, 41, 52, 63]) api.ent('lamp', { tx: x, ty: 1, circuit: 'q1', z: 'back' });
      for (const [x, y] of [[6, 3], [30, 3], [42, 3], [60, 7]]) api.ent('emlight', { tx: x, ty: y, z: 'back' });
      api.ent('decor', { kind: 'locker', tx: 2, ty: 11, tw: 4, th: 2, z: 'back' });
      api.ent('sign', { tx: 3, ty: 8, text: 'VESTUARIO EPP', kind: 'green', z: 'back' });
      api.ent('sign', { tx: 15, ty: 9, text: 'ACEITE', kind: 'warn', z: 'back' });
      api.ent('decor', { kind: 'barrel', tx: 19, ty: 12, z: 'back' });
      api.ent('decor', { kind: 'arcline', tx: 20, ty: 11, th: 2, z: 'back' });
      api.ent('sign', { tx: 18, ty: 8, text: 'LÍMITE ARCO|EPP CAT. 2', kind: 'danger', z: 'back' });
      api.ent('sign', { tx: 29, ty: 4, text: 'SALA ELÉCTRICA', kind: 'info', z: 'back' });
      api.ent('sign', { tx: 33, ty: 7, text: 'PARTES ENERGIZADAS', kind: 'danger', z: 'back' });
      api.ent('decor', { kind: 'bus', tx: 31, ty: 11, tw: 4, th: 2, z: 'back' });
      api.ent('sign', { tx: 41, ty: 5, text: 'BOMBA C/I', kind: 'danger', z: 'back' });
      api.ent('decor', { kind: 'motor', tx: 40, ty: 11, tw: 3, th: 2, z: 'back', running: L => !!L.pump });
      api.ent('decor', { kind: 'motor', tx: 43, ty: 11, tw: 2, th: 2, z: 'back', running: () => api.energized('q2') });
      api.ent('decor', { kind: 'sprinklerPipe', tx: 47, ty: 1, tw: 23, z: 'back' });
      api.ent('sign', { tx: 69, ty: 8, text: 'SALIDA', kind: 'exit', z: 'back' });
      api.ent('decor', { kind: 'exitdoor', tx: 69, ty: 11, tw: 2, th: 2, z: 'back' });
      api.ent('sign', { tx: 56, ty: 2, text: 'ALMACÉN', kind: 'info', z: 'back' });

      api.ent('pickup', { item: 'ropa', tx: 2, ty: 12 });
      api.ent('pickup', { item: 'careta', tx: 3, ty: 12 });
      api.ent('pickup', { item: 'guantes', tx: 4, ty: 12 });
      api.ent('pickup', { item: 'casco', tx: 5, ty: 12 });
      api.ent('pickup', { item: 'detector', tx: 6, ty: 12 });
      api.ent('pickup', { item: 'ext_pqs', tx: 7, ty: 12 });
      api.ent('pickup', { item: 'ext_agua', tx: 8, ty: 12 });

      api.ent('panel', { tx: 23, ty: 11, tw: 3, th: 2, breakers: ['Q1', 'Q2', 'Q3'], needs: ['guantes', 'careta', 'ropa'], label: 'Tablero general', z: 'back' });
      api.ent('pickup', { item: 'candado', tx: 26, ty: 12 });
      api.ent('pickup', { item: 'tablon', tx: 27, ty: 12 });
      api.ent('pickup', { item: 'barra_cobre', px: 35 * T + 8, py: 9 * T });
      api.crate(29, 12, 'wood');
      api.crate(30, 12, 'metal');

      const install = mat => {
        if (api.energized('q3')) {
          api.flash(); api.shake(0.9); api.sparks(28 * T + 8, 11 * T + 12, 30);
          L.flags.arcFlash = true;
          api.hurt('arco', 1);
          return;
        }
        L.link = mat;
        api.takeItem(mat === 'cobre' ? 'barra_cobre' : 'tablon');
        api.sfx('lock');
        api.float(28 * T + 8, 10 * T, mat === 'cobre' ? 'BARRA INSTALADA' : 'TABLÓN INSTALADO', '#ffc72c');
        if (mat === 'cobre') {
          L.flags.installed = true;
          L.flags.installedLocked = L.breakers.Q3.locked;
          L.flags.installedVerified = !!L.flags.verifiedLink;
          api.card('reenergizar');
        } else api.card('madera_aislante');
      };
      api.ent('decor', {
        kind: 'link', tx: 28, ty: 11, th: 2, z: 'back', label: 'Puente de barra (Q3)', verify: 'q3',
        actions: () => {
          const a = [];
          if (api.has('detector')) a.push({ label: 'Verificar ausencia de tensión en el puente', run: () => G.E.verify('q3', 'puente') });
          a.push({ label: 'Medir corriente (pinza)', run: () => G.E.measure('q3') });
          if (!L.link && api.has('barra_cobre')) a.push({ label: 'Instalar la barra de cobre', run: () => install('cobre') });
          if (!L.link && api.has('tablon')) a.push({ label: 'Instalar el tablón de madera', run: () => install('madera') });
          if (!L.link && !api.has('barra_cobre') && !api.has('tablon')) a.push({ label: 'Cerrar el puente', note: 'necesitas un material', run: () => api.toast('Falta una pieza que cierre el circuito. ¿Qué material conduce la corriente?', 'info') });
          if (L.link === 'madera') a.push({ label: 'Retirar el tablón', run: () => { L.link = null; api.giveItem('tablon'); } });
          return a;
        },
      });

      api.ent('alarm', { tx: 38, ty: 11, z: 'back' });
      api.ent('decor', {
        kind: 'pumpctrl', tx: 39, ty: 11, th: 2, z: 'back', label: 'Controlador de la bomba', verify: 'bomba',
        actions: () => {
          const a = [];
          if (!L.pump) a.push({
            label: 'Arrancar la bomba contra incendios', run: () => {
              if (!api.energized('bomba')) {
                api.sfx('buzz');
                if (L.link === 'madera') { api.toast('No arranca: el puente de madera no conduce.', 'warn'); api.card('madera_aislante'); }
                else if (!L.link) api.toast('El controlador no tiene energía. Falta el puente de barra en el tablero.', 'warn');
                else api.toast('Sin energía: el interruptor de la bomba está apagado.', 'warn');
                api.card('bomba_ci');
                return;
              }
              L.pump = true; L.flags.pumpT = L.t; api.sfx('motor'); api.card('bomba_ci');
              api.toast('¡Bomba en marcha! Verifica su funcionamiento con la pinza.', 'ok');
            },
          });
          a.push({ label: 'Medir corriente del motor (pinza)', run: () => G.E.measure('bomba') });
          return a;
        },
      });

      L.doorF = api.ent('door', { kind: 'swing', tx: 46, ty: 11, th: 2, open: 1, label: 'Puerta cortafuego' });
      for (const x of [49, 53, 57, 61, 65]) sprinkler(api, x);
      api.ent('exit', { tx: 69, ty: 11, tw: 2, th: 2 });

      const op = api.ent('npc', { tx: 44, ty: 12, sprite: 'npc2', facing: -1, label: 'Operador' });
      L.npcUpdate = reenergizer(L, api, { npc: op, breakers: ['Q3'], delay: 8, panelX: 26 * T, homeX: 44 * T, homeFacing: -1, hide: false, call: '¿Quién apagó la bomba?' });

      for (let i = 0; i < L.N; i++) if (L.tiles[i] === 'q') L.fuel[i] = 4;
      // extractores de humo en el techo
      for (const x of [4, 10, 16, 50, 56, 62, 68]) { L.vent[1 * L.W + x] = 1; api.ent('decor', { kind: 'vent', tx: x, ty: 0, z: 'back' }); }
      for (let x = 13; x <= 17; x++) api.ignite(x, 13, 0.8, 'B');
      api.ignite(57, 12, 0.5, 'A');
    },
    darkness: L => (G.E.api.energized('q1') ? 0 : 0.78),
    developed: (L, i) => (i % L.W) >= 47 && !!L.flags.whDev,
    objective(L) {
      if (L.p.x < 21 * T) return 'LLEGA A LA SALA ELÉCTRICA';
      if (L.link !== 'cobre') return 'RESTABLECE EL PUENTE DE Q3';
      if (!G.E.api.energized('bomba')) return 'REENERGIZA EL CIRCUITO';
      if (!L.pump) return 'ARRANCA LA BOMBA C/I';
      return 'SAL POR EL ALMACÉN';
    },
    on: {
      pickup(L, api, id) { if (id === 'ext_pqs') api.card('clases_fuego'); },
      measure(L, api, cid, a) { if ((cid === 'bomba' || cid === 'q3') && a > 30) { L.flags.pumpVerified = true; api.card('verif_pinza'); } },
      verify(L, api, cid, en) { if (cid === 'q3' || cid === 'bomba') L.flags.verifiedLink = !en; },
      extinguished(L, api, i, agent, cls) { if (cls === 'B' && agent === 'pqs') L.flags.oilPQS = true; },
      crates(L, api) {
        const live = api.energized('q1') || api.energized('q2');
        for (const c of L.crates) {
          if (c.mat === 'metal' && live && c.x + c.w > 31 * T && c.x < 37 * T && c.y + c.h > 11 * T) {
            c.electrified = true;
            if (!L.flags.metalCard) { L.flags.metalCard = true; api.toast('¡La caja metálica tocó partes energizadas!', 'warn'); api.card('metal'); }
          }
        }
      },
      update(L, api, dt) {
        const p = L.p, f = L.flags;
        L.npcUpdate(dt);
        if (api.energized('q3')) f.verifiedLink = false;
        // límite de arco
        const bx = 21 * T + 2;
        if (p.x + p.w > bx && p.x < bx + 6) {
          const miss = G.E.missingEPP(['ropa', 'careta', 'guantes', 'casco']);
          if (miss.length) {
            p.x = bx - p.w - 1; p.vx = -40;
            api.card('limite_arco');
            if (!f.arcToastT || L.t - f.arcToastT > 2) { f.arcToastT = L.t; api.toast('Para cruzar el límite de arco te falta: ' + miss.join(', ') + '.', 'warn'); }
          }
        }
        if (!f.whDev && api.burning(47, 70) >= 10) { f.whDev = true; api.toast('El incendio del almacén ya es demasiado grande para un extintor portátil.', 'warn'); api.card('desarrollado'); }
        if (!f.oilOut && api.burning(10, 20) === 0) { f.oilOut = true; api.toast('¡Fuego de aceite controlado!', 'ok'); }
      },
    },
    evaluate(L) {
      const f = L.flags, h = L.p.hearts;
      const proc = f.installedLocked && f.installedVerified && !f.arcFlash;
      const errors = [f.arcFlash, f.touchedElectrified, f.agent_agua_B, f.overFire, !f.installedLocked, !f.installedVerified].filter(Boolean).length;
      let stars = 1;
      if (L.pump && proc && !f.touchedElectrified && !f.agent_agua_B && f.alarm && h >= 2) stars = 3;
      else if (L.pump && errors <= 2) stars = 2;
      let sol;
      if (!L.pump) sol = 'Saliste sin poner en marcha la bomba: el almacén quedó sin protección. En ingeniería, un sistema que no funciona cuando se lo necesita no protege a nadie.';
      else if (proc) sol = 'Desenergizaste, bloqueaste y verificaste antes de instalar la barra; reenergizaste y arrancaste la bomba. Los rociadores controlaron el incendio. Toda la cadena funcionó.';
      else sol = 'Lograste arrancar la bomba y los rociadores controlaron el incendio, pero el procedimiento tuvo fallas: ' + [f.arcFlash && 'trabajaste energizado', !f.installedLocked && 'no bloqueaste Q3', !f.installedVerified && 'no verificaste ausencia de tensión'].filter(Boolean).join(', ') + '.';
      return {
        stars,
        sol,
        checks: [
          { ok: !!f.oilPQS && !f.agent_agua_B, t: 'Apagaste el aceite con el agente correcto (polvo químico)' },
          { ok: !f.overFire, t: 'No te expusiste al calor sobre el fuego' },
          { ok: !f.touchedElectrified, t: 'No tocaste objetos energizados' },
          { ok: !!f.installedLocked, t: 'Bloqueaste Q3 con candado antes de instalar' },
          { ok: !!f.installedVerified, t: 'Verificaste ausencia de tensión antes de instalar' },
          { ok: !f.arcFlash, t: 'Sin arcos eléctricos' },
          { ok: !!L.pump, t: 'Pusiste en marcha la bomba contra incendios' },
          { ok: !!f.pumpVerified, t: 'Verificaste con la pinza que la bomba funciona' },
          { ok: !!f.alarm, t: 'Diste la alarma' },
        ],
        others: [
          { done: !!(proc && f.oilPQS), t: 'Apagar el aceite con PQS; apagar Q3, bloquear, verificar, instalar la barra de cobre, retirar el candado, reenergizar, arrancar la bomba y verificar con la pinza.' },
          { done: !!f.overFire, t: 'Cruzar por la pasarela sobre el aceite: posible, pero el calor y el humo se acumulan arriba del fuego.' },
          { done: !!f.pushed_wood && !f.touchedElectrified, t: 'Alcanzar la barra usando la caja de madera (aislante), o apagar Q1 y Q2 para desenergizar las partes expuestas antes de usar la metálica.' },
        ],
        lesson: 'sin_presion',
      };
    },
  };

  G.LEVELS = [L1, L2, L3];
})();

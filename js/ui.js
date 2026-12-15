// Interfaz en DOM: pantallas, fichas, menús, informes, bitácora y controles táctiles.
(function () {
  const C = G.C;
  const ui = (G.ui = {});
  const $ = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Guardado ----------
  const KEY = 'insein-ampi-v1';
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { data = {}; }
  data.cards = data.cards || []; data.stars = data.stars || {};
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* sin almacenamiento */ } };
  G.save = {
    hasCard: id => data.cards.includes(id),
    addCard: id => { if (!data.cards.includes(id)) { data.cards.push(id); persist(); } },
    stars: i => data.stars[i] || 0,
    setStars: (i, s) => { if (s > (data.stars[i] || 0)) { data.stars[i] = s; persist(); } },
    reset: () => { data = { cards: [], stars: {} }; persist(); },
  };

  // ---------- Raíz ----------
  const root = document.getElementById('ui');
  const screen = $('div', 'screen');
  const modalLayer = $('div', 'modal-layer');
  const toasts = $('div', 'toasts');
  root.append(screen, modalLayer, toasts);

  function pix(text, scale = 3, color = '#ffffff', shadow = '#000000') {
    const c = G.font.render(text, color, 1, shadow);
    const out = document.createElement('canvas');
    out.width = c.width * scale; out.height = c.height * scale;
    const x = out.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(c, 0, 0, out.width, out.height);
    out.className = 'pix ptitle';
    return out;
  }
  ui.pix = pix;

  // ---------- Modales con cola ----------
  let current = null;
  const queue = [];
  function show(build) {
    if (current) { queue.push(build); return; }
    const m = build();
    current = m;
    const wrap = $('div', 'modal-back');
    wrap.appendChild(m.el);
    modalLayer.appendChild(wrap);
    m.wrap = wrap;
    G.sfx && G.sfx('open');
    if (G.music && !m.loud) G.music.duck(true);
    typer(m);
    setTimeout(() => { const f = m.el.querySelector('[data-focus]') || m.el.querySelector('.btn.primary') || m.el.querySelector('button'); if (f) f.focus(); }, 30);
  }
  // Texto que aparece letra por letra, como en los RPG de 8 bits.
  function typer(m) {
    const nodes = [...m.el.querySelectorAll('[data-type]')];
    if (!nodes.length) return;
    const items = nodes.map(n => {
      const full = n.textContent;
      n.textContent = '';
      const on = $('span', 'tw-on'), off = $('span', 'tw-off');
      off.textContent = full;
      n.append(on, off);
      return { full, on, off, i: 0 };
    });
    let k = 0, acc = 0, last = performance.now(), blips = 0;
    const t = { done: false };
    const finish = () => {
      for (const it of items) { it.on.textContent = it.full; it.off.textContent = ''; }
      t.done = true;
      clearInterval(timer);
      m.el.classList.add('typed');
    };
    t.skip = finish;
    const timer = setInterval(() => {
      if (!document.body.contains(m.el)) { clearInterval(timer); return; }
      const now = performance.now();
      acc += (now - last) / 1000 * 75;
      last = now;
      while (acc >= 1 && k < items.length) {
        const it = items[k];
        it.on.classList.add('tw-cur');
        it.i++;
        acc -= 1;
        it.on.textContent = it.full.slice(0, it.i);
        it.off.textContent = it.full.slice(it.i);
        const ch = it.full[it.i - 1];
        if (ch && ch !== ' ' && ++blips % 3 === 0) G.sfx && G.sfx('blip');
        if (it.i >= it.full.length) { it.on.classList.remove('tw-cur'); k++; acc -= 6; }
      }
      if (k >= items.length) finish();
    }, 16);
    m.typing = t;
    m.el.addEventListener('click', ev => { if (!t.done) { ev.stopPropagation(); ev.preventDefault(); finish(); } }, true);
  }

  function close() {
    if (!current) return;
    current.wrap.remove();
    const after = current.after;
    current = null;
    if (G.E) G.E.flush();
    if (after) after();
    if (!current && queue.length) show(queue.shift());
    if (!current && G.music) G.music.duck(false);
  }
  ui.close = close;
  ui.blocking = () => !!current || G.state !== 'play';

  ui.onKey = function (e) {
    if (!current) {
      if (G.state !== 'play') {
        if (e.code === 'KeyM') { G.toggleMute(); return true; }
        return false;
      }
      return false;
    }
    const k = e.code;
    if (current.typing && !current.typing.done && (k === 'KeyE' || k === 'Space' || k === 'Enter')) { e.preventDefault(); current.typing.skip(); return true; }
    if (current.onKey && current.onKey(e)) { e.preventDefault(); return true; }
    if (k === 'Escape' && current.escClose !== false) { e.preventDefault(); close(); return true; }
    if (k === 'KeyE' || k === 'Space') {
      const a = document.activeElement;
      const b = a && a.tagName === 'BUTTON' && current.el.contains(a) ? a : current.el.querySelector('.btn.primary') || current.el.querySelector('button');
      if (b) { e.preventDefault(); b.click(); }
      return true;
    }
    if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ArrowRight') {
      const bs = [...current.el.querySelectorAll('button:not([disabled])')];
      if (bs.length) {
        let i = bs.indexOf(document.activeElement);
        i = (i + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length;
        bs[i].focus();
        e.preventDefault();
      }
      return true;
    }
    return k !== 'Tab' && k !== 'Enter';
  };

  function btn(label, fn, cls = '') {
    const b = $('button', 'btn ' + cls, label);
    b.addEventListener('click', () => { G.sfx && G.sfx('click'); fn(); });
    return b;
  }

  // ---------- Toasts ----------
  ui.toast = function (text, kind = 'info') {
    const t = $('div', 'toast ' + kind, esc(text));
    toasts.appendChild(t);
    while (toasts.children.length > 3) toasts.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 3800);
    setTimeout(() => t.remove(), 4300);
  };

  // ---------- Ficha ----------
  function cardEl(id, big = true) {
    const c = C.CARDS[id];
    const cat = C.CATS[c.cat];
    const isItem = ['EPP', 'HERRAMIENTA', 'INCENDIOS', 'MATERIALES'].includes(c.cat) && !['alarma', 'puerta', 'emergencia_luz', 'evacuacion', 'rociadores', 'bomba_ci', 'madera_aislante'].includes(id);
    const la = isItem ? '¿Para qué sirve?' : '¿Qué pasó?';
    const lb = isItem ? '¿Por qué es importante?' : 'La lección';
    const el = $('div', 'card');
    const head = $('div', 'card-head');
    const ic = $('div', 'card-icon');
    ic.appendChild(G.spr.icon(c.icon || 'pinza', big ? 6 : 4));
    const tt = $('div', 'card-titles');
    tt.appendChild($('div', 'chip', esc(cat.n)));
    tt.querySelector('.chip').style.background = cat.c;
    tt.appendChild($('h2', '', esc(c.t)));
    head.append(ic, tt);
    el.appendChild(head);
    el.appendChild($('div', 'card-sec', '<h3>' + la + '</h3><p data-type>' + esc(c.a) + '</p>'));
    el.appendChild($('div', 'card-sec', '<h3>' + lb + '</h3><p data-type>' + esc(c.b) + '</p>'));
    const ref = $('div', 'card-ref');
    ref.innerHTML = '<span class="lbl">Referencia</span> <span data-type>' + esc(c.norma) + '</span>';
    el.appendChild(ref);
    if (c.inst && c.inst.length) {
      const inst = $('div', 'card-inst');
      for (const k of c.inst) {
        const i = C.INST[k];
        const chip = $('button', 'inst', esc(i.n));
        chip.title = i.full;
        chip.addEventListener('click', () => { G.sfx('click'); alertInst(k); });
        inst.appendChild(chip);
      }
      el.appendChild(inst);
    }
    return el;
  }
  function alertInst(k) {
    const i = C.INST[k];
    show(() => {
      const el = $('div', 'panel small');
      el.appendChild($('div', 'chip', 'Institución'));
      el.appendChild($('h2', '', esc(i.n)));
      el.appendChild($('p', 'muted', esc(i.full)));
      el.appendChild($('p', '', esc(i.d)));
      const row = $('div', 'row');
      row.appendChild(btn('Volver [E]', close, 'primary'));
      el.appendChild(row);
      return { el };
    });
  }
  ui.card = function (id) {
    show(() => {
      const el = $('div', 'panel');
      el.appendChild($('div', 'new-card', '¡FICHA NUEVA EN TU BITÁCORA!'));
      el.appendChild(cardEl(id));
      const row = $('div', 'row');
      row.appendChild(btn('Entendido [E]', close, 'primary'));
      el.appendChild(row);
      return { el };
    });
  };

  // ---------- Menú de acciones ----------
  ui.menu = function (title, groups) {
    show(() => {
      const el = $('div', 'panel menu');
      el.appendChild($('h2', '', esc(title)));
      const list = $('div', 'menu-list');
      for (const g of groups) {
        if (groups.length > 1) list.appendChild($('div', 'menu-group', esc(g.label)));
        let box = list;
        for (const a of g.acts) {
          if (a.head) {
            const r = $('div', 'menu-row');
            r.appendChild($('div', 'menu-head', esc(a.head)));
            list.appendChild(r);
            box = r;
            continue;
          }
          const b = btn(esc(a.label) + (a.note ? ' <span class="note">(' + esc(a.note) + ')</span>' : ''), () => { current.after = a.run; close(); }, (a.note ? 'act dim' : 'act') + (box !== list ? ' sm' : ''));
          box.appendChild(b);
        }
      }
      el.appendChild(list);
      el.appendChild($('div', 'hint', '↑↓ elegir · E confirmar · Esc cancelar'));
      return { el };
    });
  };

  // ---------- Orden de trabajo ----------
  ui.briefing = function (i, fromGame = false) {
    const info = C.LEVELS_INFO[i];
    show(() => {
      const el = $('div', 'panel brief');
      const top = $('div', 'brief-top');
      top.appendChild($('div', 'ot', 'ORDEN DE TRABAJO · ' + info.code));
      top.appendChild($('div', 'chip', esc(info.tema)));
      el.appendChild(top);
      el.appendChild(pix('NIVEL ' + info.n + ': ' + info.name, 3, '#a8dc7a'));
      const grid = $('div', 'brief-grid');
      grid.appendChild($('div', 'bf', '<h3>Situación</h3><p data-type>' + esc(info.sit) + '</p>'));
      grid.appendChild($('div', 'bf', '<h3>Objetivo</h3><p data-type>' + esc(info.obj) + '</p>'));
      grid.appendChild($('div', 'bf', '<h3>Recursos</h3><p data-type>' + esc(info.rec) + '</p>'));
      grid.appendChild($('div', 'bf tip', '<h3>Pista de ingeniería</h3><p data-type>' + esc(info.tip) + '</p>'));
      el.appendChild(grid);
      const method = $('div', 'method');
      ['Observa', 'Mide', 'Planifica', 'Ejecuta', 'Verifica'].forEach((m, k) => {
        if (k) method.appendChild($('span', 'arr', '→'));
        method.appendChild($('span', 'step', m));
      });
      el.appendChild(method);
      el.appendChild($('div', 'keys', '<b>← →</b> mover · <b>↑ / Espacio</b> saltar · <b>↓</b> agacharse · <b>E</b> interactuar · <b>F</b> usar herramienta · <b>1-6</b> elegir · <b>Esc</b> pausa'));
      const row = $('div', 'row');
      row.appendChild(btn(fromGame ? 'Volver al trabajo [E]' : '¡Manos a la obra! [E]', close, 'primary'));
      el.appendChild(row);
      return { el };
    });
  };

  // ---------- Pausa ----------
  ui.pause = function () {
    show(() => {
      const el = $('div', 'panel small');
      el.appendChild(pix('PAUSA', 4, '#ffc72c'));
      const col = $('div', 'col');
      col.appendChild(btn('Continuar', close, 'primary'));
      col.appendChild(btn('Orden de trabajo', () => { close(); ui.briefing(G.E.get().def.idx, true); }));
      col.appendChild(btn('Bitácora', () => { close(); ui.book(); }));
      col.appendChild(btn('Reiniciar nivel', () => { close(); G.startLevel(G.E.get().def.idx, true); }));
      col.appendChild(btn(G.muted ? 'Activar sonido' : 'Silenciar todo', () => { G.toggleMute(); close(); }));
      col.appendChild(btn(G.music.enabled ? 'Apagar música' : 'Encender música', () => { G.music.toggle(); close(); }));
      col.appendChild(btn('Salir al menú', () => { close(); G.toTitle(); }));
      el.appendChild(col);
      return { el };
    });
  };

  // ---------- Informe ----------
  function starsEl(n) {
    const d = $('div', 'stars');
    for (let i = 0; i < 3; i++) d.appendChild($('span', 'star' + (i < n ? ' on' : ''), '★'));
    return d;
  }
  ui.report = function (L, rep) {
    const i = L.def.idx;
    G.save.setStars(i, rep.stars);
    G.music.stop();
    setTimeout(() => G.music.play('fin'), 900);
    show(() => {
      const el = $('div', 'panel report');
      el.appendChild($('div', 'ot', 'INFORME DE INGENIERÍA · ' + C.LEVELS_INFO[i].code));
      el.appendChild(pix('¡NIVEL COMPLETADO!', 3, '#a8dc7a'));
      el.appendChild(starsEl(rep.stars));
      const s = Math.floor(L.t);
      const meta = $('div', 'meta', 'Tiempo: <b>' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + '</b> · Vidas: <b>' + L.p.hearts + '/3</b> · Fichas descubiertas: <b>' + L.seen.size + '</b>');
      el.appendChild(meta);
      el.appendChild($('div', 'sol', '<h3>Tu solución</h3><p data-type>' + esc(rep.sol) + '</p>'));
      const ck = $('ul', 'checks');
      for (const c of rep.checks) ck.appendChild($('li', c.ok ? 'ok' : 'no', esc(c.t)));
      el.appendChild(ck);
      const ot = $('div', 'others', '<h3>Otras formas de resolverlo</h3>');
      const ul = $('ul', '');
      for (const o of rep.others) ul.appendChild($('li', o.done ? 'done' : '', esc(o.t) + (o.done ? ' <b>(tu camino)</b>' : '')));
      ot.appendChild(ul);
      el.appendChild(ot);
      const row = $('div', 'row');
      row.appendChild(btn('Lección clave', () => { show(() => { const e2 = $('div', 'panel'); e2.appendChild(cardEl(rep.lesson)); const r = $('div', 'row'); r.appendChild(btn('Volver [E]', close, 'primary')); e2.appendChild(r); return { el: e2 }; }); }));
      row.appendChild(btn('Reintentar', () => { close(); G.startLevel(i, true); }));
      if (i < G.LEVELS.length - 1) row.appendChild(btn('Siguiente nivel [E]', () => { close(); G.startLevel(i + 1); }, 'primary'));
      else row.appendChild(btn('Final [E]', () => { close(); ui.ending(); }, 'primary'));
      el.appendChild(row);
      G.save.addCard(rep.lesson);
      return { el, escClose: false, loud: true };
    });
  };

  const FAIL_TXT = {
    choque: 'Choque eléctrico: entraste en contacto con una parte energizada.',
    caida: 'Un objeto te golpeó en una zona de uso obligatorio de casco.',
    fuego: 'Te quemaste al acercarte demasiado a las llamas.',
    humo: 'Te intoxicaste con humo. Recuerda: agáchate, el aire limpio está abajo.',
    calor: 'Te expusiste al calor acumulado sobre el incendio.',
    arco: 'Arco eléctrico: trabajaste con el circuito energizado.',
    ascensor: 'Usaste el ascensor durante un incendio.',
    agua_c: 'Usaste agua sobre un equipo energizado.',
    aceite: 'El agua sobre el aceite provocó una llamarada.',
    metal: 'Tocaste un objeto metálico energizado.',
  };
  ui.fail = function (L) {
    G.music.stop();
    G.sfx('fail');
    show(() => {
      const el = $('div', 'panel small');
      el.appendChild(pix('MISIÓN FALLIDA', 3, '#ff5a4e'));
      el.appendChild($('p', '', 'En la vida real no hay vidas extra. Esto fue lo que salió mal:'));
      const ul = $('ul', 'checks');
      const seen = new Set();
      for (const inc of L.incidents) if (!seen.has(inc.kind)) { seen.add(inc.kind); ul.appendChild($('li', 'no', esc(FAIL_TXT[inc.kind] || inc.kind))); }
      el.appendChild(ul);
      el.appendChild($('p', 'muted', 'Revisa las fichas en la Bitácora y vuelve a intentarlo con otro plan.'));
      const row = $('div', 'row');
      row.appendChild(btn('Menú', () => { close(); G.toTitle(); }));
      row.appendChild(btn('Reintentar [E]', () => { close(); G.startLevel(L.def.idx, true); }, 'primary'));
      el.appendChild(row);
      return { el, escClose: false };
    });
  };

  ui.ending = function () {
    G.toTitle();
    G.music.play('fin');
    show(() => {
      const el = $('div', 'panel small');
      el.appendChild(pix('¡MISIÓN CUMPLIDA!', 3, '#a8dc7a'));
      const ic = G.spr.icon('pinza', 6); ic.classList.add('center');
      el.appendChild(ic);
      el.appendChild($('p', '', 'Completaste las tres órdenes de trabajo. Mediste antes de actuar, elegiste el agente y el material correctos y verificaste cada paso.'));
      el.appendChild($('p', '', 'Así se ve la ingeniería aplicada a la seguridad: entender el problema, buscar varias soluciones y elegir la que elimina el riesgo de raíz.'));
      el.appendChild($('p', 'muted', 'Ingeniería en Seguridad Eléctrica y Protección contra Incendios · INSEIN'));
      const row = $('div', 'row');
      row.appendChild(btn('Ver mi bitácora', () => { close(); ui.book(); }));
      row.appendChild(btn('Cerrar [E]', () => { close(); G.music.play('title'); }, 'primary'));
      el.appendChild(row);
      return { el, loud: true };
    });
  };

  // ---------- Bitácora ----------
  ui.book = function (tab = 'fichas') {
    show(() => {
      const el = $('div', 'panel book');
      el.appendChild(pix('BITÁCORA', 3, '#ffc72c'));
      const ids = Object.keys(C.CARDS);
      const got = ids.filter(id => G.save.hasCard(id)).length;
      el.appendChild($('p', 'muted', 'Fichas descubiertas: ' + got + ' de ' + ids.length + '. Cada objeto, acción o error en el juego desbloquea una ficha.'));
      const tabs = $('div', 'tabs');
      const body = $('div', 'book-body');
      const tF = btn('Fichas', () => render('fichas')), tI = btn('Instituciones', () => render('inst'));
      tF.dataset.focus = '1';
      tabs.append(tF, tI);
      el.append(tabs, body);
      function render(t) {
        tF.classList.toggle('on', t === 'fichas'); tI.classList.toggle('on', t === 'inst');
        body.innerHTML = '';
        if (t === 'fichas') {
          for (const cat of Object.keys(C.CATS)) {
            const list = ids.filter(id => C.CARDS[id].cat === cat);
            if (!list.length) continue;
            body.appendChild($('div', 'book-cat', esc(C.CATS[cat].n)));
            const grid = $('div', 'book-grid');
            for (const id of list) {
              const has = G.save.hasCard(id);
              const cell = $('button', 'book-cell' + (has ? '' : ' locked'));
              if (has) { cell.appendChild(G.spr.icon(C.CARDS[id].icon || 'pinza', 3)); cell.appendChild($('span', '', esc(C.CARDS[id].t))); cell.addEventListener('click', () => { G.sfx('click'); show(() => { const e2 = $('div', 'panel'); e2.appendChild(cardEl(id)); const r = $('div', 'row'); r.appendChild(btn('Volver [E]', close, 'primary')); e2.appendChild(r); return { el: e2 }; }); }); }
              else { cell.appendChild($('span', 'q', '?')); cell.appendChild($('span', '', '???')); cell.disabled = true; }
              grid.appendChild(cell);
            }
            body.appendChild(grid);
          }
        } else {
          for (const k of Object.keys(C.INST)) {
            const i = C.INST[k];
            body.appendChild($('div', 'inst-row', '<b>' + esc(i.n) + '</b> · <span class="muted">' + esc(i.full) + '</span><p>' + esc(i.d) + '</p>'));
          }
        }
      }
      render(tab);
      const row = $('div', 'row');
      row.appendChild(btn('Cerrar [Esc]', close, 'primary'));
      el.appendChild(row);
      return { el };
    });
  };

  // ---------- Controles ----------
  ui.controls = function () {
    show(() => {
      const el = $('div', 'panel small');
      el.appendChild(pix('CONTROLES', 3, '#ffc72c'));
      el.appendChild($('table', 'ctl', [
        ['← → / A D', 'Moverse (empuja cajas)'], ['↑ / W / Espacio', 'Saltar · subir escaleras'], ['↓ / S', 'Agacharse (respira bajo el humo) · bajar'],
        ['E', 'Interactuar: recoger, medir, operar'], ['F', 'Usar la herramienta elegida (extintor, verificador)'], ['1-6 / Q', 'Elegir herramienta'],
        ['O', 'Ver la orden de trabajo'], ['B', 'Bitácora de fichas'], ['M', 'Sonido'], ['Esc', 'Pausa'],
      ].map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td></tr>').join('')));
      el.appendChild($('p', 'muted', 'En pantallas táctiles aparecen botones en pantalla.'));
      const row = $('div', 'row');
      row.appendChild(btn('Cerrar [E]', close, 'primary'));
      el.appendChild(row);
      return { el };
    });
  };

  ui.about = function () {
    show(() => {
      const el = $('div', 'panel small');
      el.appendChild(pix('ACERCA DEL JUEGO', 3, '#ffc72c'));
      el.appendChild($('p', '', '<b>Ampi: Ingeniería en Acción</b> es un juego de plataformas y puzles de INSEIN para acercar la ingeniería en seguridad eléctrica y protección contra incendios a estudiantes y público general.'));
      el.appendChild($('p', '', 'Cada objeto y cada decisión abre una ficha con su uso, su importancia y la norma o institución de referencia (NFPA, OSHA, ANSI, ASTM, IEC, ISO, IBNORCA).'));
      el.appendChild($('p', '', 'Música original chiptune compuesta para este juego. Los temas de los niveles son un homenaje a la música de <b>Toby Fox</b> en <i>Undertale</i>: toman la forma y la energía de piezas como «Spider Dance», «Megalovania» y «Hopes and Dreams», con melodías propias.'));
      el.appendChild($('p', 'muted', 'Las fichas son de divulgación y simplifican conceptos técnicos. No reemplazan la capacitación ni la lectura de las normas.'));
      const row = $('div', 'row');
      row.appendChild(btn('Cerrar [E]', close, 'primary'));
      el.appendChild(row);
      return { el };
    });
  };

  // ---------- Pantallas ----------
  ui.title = function () {
    screen.innerHTML = '';
    screen.style.display = 'flex';
    const box = $('div', 'title');
    const logo = $('div', 'logo-card');
    const img = $('img', ''); img.src = 'assets/insein-logo.png'; img.alt = 'INSEIN';
    logo.appendChild(img);
    box.appendChild(logo);
    const hero = $('div', 'hero');
    const amp = G.spr.icon('pinza', 7); amp.classList.add('bob');
    hero.appendChild(amp);
    const tt = $('div', 'hero-t');
    tt.appendChild(pix('AMPI', 8, '#78be44', '#1c3a0e'));
    tt.appendChild(pix('INGENIERÍA EN ACCIÓN', 3, '#ffffff'));
    hero.appendChild(tt);
    box.appendChild(hero);
    box.appendChild($('p', 'tagline', 'Una pinza amperimétrica, tres órdenes de trabajo y muchas formas de resolverlas. Razona, mide, elige bien… y aprende cómo la ingeniería hace seguro nuestro mundo.'));
    const col = $('div', 'col menu-main');
    col.appendChild(btn('▶ Jugar', () => ui.levels(), 'primary big'));
    col.appendChild(btn('Bitácora', () => ui.book()));
    col.appendChild(btn('Controles', () => ui.controls()));
    col.appendChild(btn('Acerca del juego', () => ui.about()));
    box.appendChild(col);
    box.appendChild($('div', 'foot', 'Ingeniería en Seguridad Eléctrica y Protección contra Incendios'));
    screen.appendChild(box);
    setTimeout(() => col.querySelector('button').focus(), 50);
  };
  ui.levels = function () {
    screen.innerHTML = '';
    const box = $('div', 'title levels');
    box.appendChild(pix('ELIGE TU ORDEN DE TRABAJO', 3, '#ffc72c'));
    const grid = $('div', 'lv-grid');
    C.LEVELS_INFO.forEach((info, i) => {
      const card = $('div', 'lv');
      card.appendChild($('div', 'ot', info.code));
      card.appendChild(pix(info.n + '. ' + info.name.toUpperCase(), 2, '#a8dc7a'));
      card.appendChild($('div', 'chip', esc(info.tema)));
      card.appendChild($('p', '', esc(info.sit)));
      card.appendChild(starsEl(G.save.stars(i)));
      card.appendChild(btn('Jugar', () => G.startLevel(i), 'primary'));
      grid.appendChild(card);
    });
    box.appendChild(grid);
    box.appendChild(btn('← Volver', () => ui.title()));
    screen.appendChild(box);
    setTimeout(() => grid.querySelector('button').focus(), 50);
  };
  ui.hideScreen = () => { screen.style.display = 'none'; screen.innerHTML = ''; };
  ui.showScreen = () => { screen.style.display = 'flex'; };

  // ---------- Controles táctiles ----------
  ui.touch = function () {
    const t = document.getElementById('touch');
    if (!t) return;
    const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    if (!isTouch) return;
    t.style.display = 'block';
    t.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      const on = e => { e.preventDefault(); if (k === 'esc') { if (G.state === 'play' && !current) G.ui.pause(); return; } G.E.IN.down[k] = true; b.classList.add('on'); if (current && (k === 'act')) { const f = current.el.querySelector('button'); if (f) f.click(); } };
      const off = e => { e.preventDefault(); G.E.IN.down[k] = false; b.classList.remove('on'); };
      b.addEventListener('pointerdown', on);
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('pointerleave', off);
    });
  };
})();

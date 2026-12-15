// Pixel art: paleta, sprites en texto y dibujo procedural de escenario.
(function () {
  const P = {
    '.': null,
    k: '#141b1f', // contorno
    g: '#78be44', G: '#4e8a2a', h: '#a8dc7a', // verde INSEIN
    s: '#8a9ba1', S: '#6b7c82', d2: '#434f54', // gris INSEIN
    l: '#cfe8a8', L: '#2b3a1e', // pantalla LCD
    w: '#f4f6f7', v: '#c3ccd0', // blanco / sombra
    y: '#ffc72c', Y: '#e8e24a', // amarillo
    o: '#ff8c1a', O: '#c25e00', // naranja
    r: '#d64545', R: '#8f2424', // rojo
    b: '#4a90c0', B: '#a9dcff', // azul
    n: '#2c3e66', // azul marino
    f: '#e0a878', // piel
    c: '#d9823b', C: '#a85a22', // cobre
    m: '#9a6a3a', M: '#6e4826', // madera
    D: '#d4a017', // dorado (visor)
    x: '#222222', // negro
    e: '#3d8bfd', // azul extintor agua
  };
  G.PAL = P;

  // ---------- Sprites en texto ----------
  const TXT = {
    npc: [
      '...kkkkkk...',
      '..kyyyyyyk..',
      '.kyyyyyyyyk.',
      'kkkkkkkkkkkk',
      '..kffffffk..',
      '..kfkffkfk..',
      '..kffffffk..',
      '...kffffk...',
      '..kbbbbbbk..',
      '.kbbbbybbbk.',
      'kfbbbbbbbbfk',
      'kfbbbbbbbbfk',
      '.kbbbbbbbbk.',
      '.kbbbbbbbbk.',
      '.kbbbkkbbbk.',
      '.kbbk..kbbk.',
      '.kbbk..kbbk.',
      '.kSSk..kSSk.',
      '.kkkk..kkkk.',
    ],
    npc2: [
      '...kkkkkk...',
      '..kwwwwwwk..',
      '.kwwwwwwwwk.',
      'kkkkkkkkkkkk',
      '..kffffffk..',
      '..kfkffkfk..',
      '..kffffffk..',
      '...kffffk...',
      '..knnnnnnk..',
      '.knnnnYnnnk.',
      'kfnnnnnnnnfk',
      'kfnYYYYYYnfk',
      '.knnnnnnnnk.',
      '.knnnnnnnnk.',
      '.knnnkknnnk.',
      '.knnk..knnk.',
      '.knnk..knnk.',
      '.kSSk..kSSk.',
      '.kkkk..kkkk.',
    ],
    office: [
      '....kkkk....', '...kMMMMk...', '..kMMMMMMk..', '..kMffffMk..', '..kfkffkfk..', '..kffffffk..',
      '...kffffk...', '....kffk....', '..kwwbbwwk..', '.kwwwbbwwwk.', 'kfwwwbbwwwfk', 'kfwwwbbwwwfk',
      '.kwwwwwwwwk.', '.knnnnnnnnk.', '.knnnkknnnk.', '.knnk..knnk.', '.knnk..knnk.', '.kxxk..kxxk.', '.kkkk..kkkk.',
    ],
    casco: [
      '............', '............', '....kkkk....', '..kkwwwwkk..', '.kwwwwwwvwk.', '.kwwwwwwvwk.',
      '.kwwwwwwwwk.', 'kkkkkkkkkkkk', 'kvvvvvvvvvvk', '.kkkkkkkkkk.', '............', '............',
    ],
    lentes: [
      '............', '............', '............', 'k..........k', 'kkkkkkkkkkkk', 'kbBbbkkbBbbk',
      'kbbbbkkbbbbk', '.kbbk..kbbk.', '..kk....kk..', '............', '............', '............',
    ],
    guantes: [
      '...k.k.k....', '..kokokok...', '..kokokok...', '..kokokokk..', '..koooookok.', '..kooooooook',
      '..koooooook.', '..koooooook.', '..kOOOOOOk..', '..kOOOOOOk..', '..kkkkkkkk..', '............',
    ],
    ropa: [
      '............', '...kk..kk...', '..knnkknnk..', '.knnnnnnnnk.', 'knnnnnnnnnnk', 'knknnnnnnknk',
      'knkYYYYYYknk', 'knknnnnnnknk', 'kkknnnnnnkkk', '..kYYYYYYk..', '..knnnnnnk..', '..kkkkkkkk..',
    ],
    careta: [
      '............', '..kkkkkkkk..', '.kwwwwwwwwk.', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', 'kDDDDDDDDDDk',
      'kDwDDDDDDDDk', 'kDwDDDDDDDDk', 'kDDDDDDDDDDk', '.kDDDDDDDDk.', '..kkkkkkkk..', '............',
    ],
    detector: [
      '....kk......', '....kk......', '...kyyk.....', '..kyyyyk....', '..kyLLyk....', '..kyLLyk....',
      '..kyyyyk....', '..kyrryk....', '..kyyyyk....', '..kkkkkk....', '....kkk.kk..', '......kkkk..',
    ],
    candado: [
      '............', '...kkkk.....', '..kSkkSk....', '..kS..Sk....', '..kS..Sk....', '.kkkkkkkk...',
      '.krrrrrrk.k.', '.krrkkrrkkyk', '.krrkkrrk.yk', '.krrrrrrk.yk', '.kkkkkkkk.kk', '............',
    ],
    ext: [
      '....kkk.....', '...kSSSkkk..', '....kSk..k..', '...krrrk.k..', '..krrrrrkk..', '..krLLLrk...',
      '..krLLLrk...', '..krLLLrk...', '..krrrrrk...', '..krrrrrk...', '..kkkkkkk...', '............',
    ],
    barra_cobre: [
      '............', '............', '............', '............', 'kkkkkkkkkkkk', 'kckccccccckk',
      'kcccccccccck', 'kCCCCCCCCCCk', 'kkkkkkkkkkkk', '............', '............', '............',
    ],
    tablon: [
      '............', '............', '............', 'kkkkkkkkkkkk', 'kmmmmMmmmmmk', 'kmMmmmmmMmmk',
      'kmmmmmMmmmmk', 'kMMMMMMMMMMk', 'kkkkkkkkkkkk', '............', '............', '............',
    ],
    heart: ['.kk.kk.', 'krrkrrk', 'krrrrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'],
    heartE: ['.kk.kk.', 'kS.kS.k', 'k.....k', 'k.....k', '.k...k.', '..k.k..', '...k...'],
    wrench: ['..kk', '.kSk', 'kSk.', 'Sk..'],
  };

  const cache = {};
  function fromText(rows, pal = {}) {
    const h = rows.length, w = rows[0].length;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    for (let j = 0; j < h; j++) {
      if (rows[j].length !== w) console.warn('sprite fila mal', rows[j]);
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        const col = pal[ch] !== undefined ? pal[ch] : P[ch];
        if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); }
      }
    }
    return c;
  }

  function get(name) {
    if (cache[name]) return cache[name];
    let c;
    if (name === 'ext_agua') c = fromText(TXT.ext, { L: P.e });
    else if (name === 'ext_co2') c = fromText(TXT.ext, { L: P.x, S: P.x });
    else if (name === 'ext_pqs') c = fromText(TXT.ext, { L: P.y });
    else if (name === 'pinza') c = playerIcon();
    else if (TXT[name]) c = fromText(TXT[name]);
    else if (G.spr.extra[name]) c = G.spr.extra[name]();
    else c = fromText(['kkk', 'k.k', 'kkk']);
    cache[name] = c;
    return c;
  }

  // Ícono escalado para el DOM.
  function icon(name, scale = 5) {
    const src = get(name);
    const c = document.createElement('canvas');
    c.width = src.width * scale; c.height = src.height * scale;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(src, 0, 0, c.width, c.height);
    c.className = 'pix';
    return c;
  }

  // ---------- Jugador: Ampi, la pinza amperimétrica ----------
  // 14 de ancho (1 px de margen por lado para los brazos), 20 de alto.
  const BODY = [
    '...kkk..kkk...',
    '..kSSk..kSSk..',
    '.kSsk....ksSk.',
    '.kSk......kSk.',
    '.kSk......kSk.',
    '.kSsk....ksSk.',
    '..kSSkkkkSSk..',
    '.kkkkkkkkkkkk.',
    '.kgggggggggGk.',
    '.kgkkkkkkkkGk.',
    '.kgkllllllkGk.',
    '.kgkllllllkGk.',
    '.kgkllllllkGk.',
    '.kgkkkkkkkkGk.',
    '.kgggkSSkggGk.',
    '.kgggkSskggGk.',
    '.kGGGGGGGGGGk.',
    '..kkkkkkkkkk..',
  ];
  const JAW_CLOSED = ['...kkkkkkk....'.slice(0, 14), '..kSSkkkkSSk..'];
  const JAW_OPEN = ['..kkk....kkk..', '.kSSk....kSSk.'];
  const LEGS = {
    idle: ['....SS..SS....', '...kkk..kkk...'],
    w1: ['...SS....SS...', '..kkk....kkk..'],
    w2: ['....SS..SS....', '....kkk.kkk...'],
    w3: ['.....SSSS.....', '....kk..kk....'],
    jump: ['...SS....SS...', '...k......k...'],
    fall: ['..SS......SS..', '..kk......kk..'],
  };

  function playerBase(jaw, legs) {
    const rows = BODY.slice();
    if (jaw === 'closed') { rows[0] = '....kkkkkk....'; rows[1] = '...kSSSSSSk...'; }
    if (jaw === 'open') { rows[0] = JAW_OPEN[0]; rows[1] = JAW_OPEN[1]; }
    return fromText(rows.concat(LEGS[legs]));
  }
  const pcache = {};
  function playerFrame(jaw, legs) {
    const k = jaw + legs;
    if (!pcache[k]) pcache[k] = playerBase(jaw, legs);
    return pcache[k];
  }
  function playerCrouch(jaw) {
    const k = 'c' + jaw;
    if (pcache[k]) return pcache[k];
    const rows = BODY.slice(0, 8).concat(BODY.slice(9, 14)).concat(BODY.slice(16, 18));
    if (jaw === 'closed') { rows[0] = '....kkkkkk....'; rows[1] = '...kSSSSSSk...'; }
    if (jaw === 'open') { rows[0] = JAW_OPEN[0]; rows[1] = JAW_OPEN[1]; }
    pcache[k] = fromText(rows);
    return pcache[k];
  }
  function playerIcon() {
    const c = document.createElement('canvas');
    c.width = 14; c.height = 20;
    const x = c.getContext('2d');
    x.drawImage(playerFrame('idle', 'idle'), 0, 0);
    face(x, 0, 10, 'happy', 0);
    return c;
  }

  // Cara en la pantalla LCD (origen = esquina de la pantalla interior, 6x3 px).
  function face(ctx, ox, oy, mood, t) {
    ctx.fillStyle = P.L;
    const px = (a, b) => ctx.fillRect(ox + a, oy + b, 1, 1);
    const blink = mood === 'normal' && (t % 3.2) < 0.12;
    if (mood === 'hurt') { px(4, 0); px(5, 1); px(4, 2); px(9, 0); px(8, 1); px(9, 2); return; }
    if (mood === 'cough') { px(4, 1); px(5, 1); px(8, 1); px(9, 1); px(6, 2); px(7, 2); return; }
    if (mood === 'measure') { ctx.fillRect(ox + 4, oy, 6, 1); ctx.fillRect(ox + 4, oy + 2, 6, 1); px(4, 1); px(9, 1); return; }
    if (mood === 'happy') { px(4, 1); px(5, 0); px(6, 1); px(7, 1); px(8, 0); px(9, 1); return; }
    if (blink) { px(4, 1); px(5, 1); px(8, 1); px(9, 1); return; }
    px(5, 0); px(5, 1); px(8, 0); px(8, 1); px(6, 2); px(7, 2);
  }

  // Dibuja a Ampi con su equipo. (x,y) = esquina superior del sprite.
  // Se compone en un lienzo auxiliar para poder aplastar/estirar sin perder el pixel art.
  const oc = document.createElement('canvas');
  oc.width = 26; oc.height = 32;
  const ox = oc.getContext('2d');
  function drawPlayer(ctx, x, y, st) {
    const { facing, crouch, legs, jaw, mood, t, eq, flash } = st;
    const bob = st.bob || 0, arm = st.arm || 'down', sq = st.squash || 1;
    const X = 6, Y = 6;
    ox.clearRect(0, 0, 26, 32);
    const img = crouch ? playerCrouch(jaw) : playerFrame(jaw, legs);
    const bodyH = crouch ? img.height : 18;
    ox.drawImage(img, 0, 0, 14, bodyH, X, Y + bob, 14, bodyH);
    if (!crouch) ox.drawImage(img, 0, 18, 14, 2, X, Y + 18, 14, 2);
    const yb = Y + bob;
    const lcdY = crouch ? 9 : 10;
    face(ox, X, yb + lcdY, mood, t);
    // brazos
    const ay = yb + (crouch ? 10 : 13);
    const hand = eq.guantes ? P.o : P.g;
    const armDown = ax => { ox.fillStyle = P.k; ox.fillRect(ax, ay, 1, 2); ox.fillStyle = hand; ox.fillRect(ax, ay + 2, 1, 2); };
    const armUp = ax => { ox.fillStyle = P.k; ox.fillRect(ax, ay - 5, 1, 6); ox.fillStyle = hand; ox.fillRect(ax, ay - 7, 1, 2); };
    const armFwd = () => { ox.fillStyle = P.k; ox.fillRect(X + 13, ay + 1, 3, 1); ox.fillStyle = hand; ox.fillRect(X + 16, ay, 2, 2); };
    if (arm === 'up') { armUp(X); armUp(X + 13); }
    else if (arm === 'fwd') { armDown(X); armFwd(); }
    else if (arm === 'climbA') { armUp(X); armDown(X + 13); }
    else if (arm === 'climbB') { armDown(X); armUp(X + 13); }
    else { armDown(X); armDown(X + 13); }
    if (eq.ropa) {
      const ry = yb + (crouch ? 12 : 14);
      ox.fillStyle = P.n;
      ox.fillRect(X + 2, ry, 2, crouch ? 1 : 3);
      ox.fillRect(X + 10, ry, 2, crouch ? 1 : 3);
      ox.fillRect(X + 2, yb + 8, 10, 1);
      ox.fillStyle = P.Y;
      ox.fillRect(X + 2, ry + (crouch ? 0 : 1), 2, 1);
      ox.fillRect(X + 10, ry + (crouch ? 0 : 1), 2, 1);
    }
    if (eq.lentes) {
      ox.fillStyle = P.b;
      ox.fillRect(X + 3, yb + lcdY, 8, 1);
      ox.globalAlpha = 0.45;
      ox.fillStyle = P.B;
      ox.fillRect(X + 4, yb + lcdY + 1, 6, 1);
      ox.globalAlpha = 1;
    }
    if (eq.casco) {
      ox.fillStyle = P.k;
      ox.fillRect(X + 4, yb - 3, 6, 1);
      ox.fillRect(X + 3, yb - 2, 1, 1); ox.fillRect(X + 10, yb - 2, 1, 1);
      ox.fillRect(X + 1, yb, 12, 1);
      ox.fillStyle = P.w;
      ox.fillRect(X + 4, yb - 2, 6, 1);
      ox.fillRect(X + 3, yb - 1, 8, 1);
      ox.fillStyle = P.v;
      ox.fillRect(X + 8, yb - 2, 1, 2);
    }
    if (eq.careta) {
      ox.globalAlpha = 0.55;
      ox.fillStyle = P.D;
      ox.fillRect(X + 2, yb + lcdY - 2, 10, 6);
      ox.globalAlpha = 1;
      ox.fillStyle = P.k;
      ox.fillRect(X + 2, yb + lcdY - 3, 10, 1);
    }
    // chispa entre las mordazas al medir
    if (st.zap) {
      const f = Math.floor(t * 30) % 3;
      ox.fillStyle = '#ffe680';
      ox.fillRect(X + 6 + (f === 1 ? 1 : 0), yb - 1, 1, 1);
      ox.fillRect(X + 7 - (f === 2 ? 1 : 0), yb - 2, 1, 1);
      ox.fillRect(X + 6, yb - 3 - (f === 0 ? 1 : 0), 1, 1);
      ox.fillStyle = '#ffffff'; ox.fillRect(X + 7, yb - 1, 1, 1);
    }
    if (flash) {
      ox.globalCompositeOperation = 'source-atop';
      ox.fillStyle = 'rgba(255,255,255,0.75)';
      ox.fillRect(0, 0, 26, 32);
      ox.globalCompositeOperation = 'source-over';
    }
    // copia al lienzo principal, anclada en los pies
    const sx = 2 - sq;
    const feetY = Y + 20, midX = X + 7;
    ctx.save();
    ctx.translate(x + 7, y + 20);
    if (facing < 0) ctx.scale(-1, 1);
    if (sq === 1) ctx.drawImage(oc, -midX, -feetY);
    else ctx.drawImage(oc, Math.round(-midX * sx), Math.round(-feetY * sq), Math.round(26 * sx), Math.round(32 * sq));
    ctx.restore();
  }

  // NPC: cuadros de caminata generados desplazando las piernas.
  function npcFrame(name, frame) {
    const key = name + '_' + frame;
    if (cache[key]) return cache[key];
    const rows = TXT[name].slice();
    const n = rows.length;
    for (let r = n - 4; r < n; r++) {
      const row = rows[r], L = row.slice(0, 6), R = row.slice(6);
      rows[r] = frame === 'A' ? L.slice(1) + '.' + '.' + R.slice(0, 5) : '.' + L.slice(0, 5) + R.slice(1) + '.';
    }
    if (frame === 'A') rows[n - 1] = rows[n - 1];
    cache[key] = fromText(rows);
    return cache[key];
  }

  // ---------- Patrones de escenario ----------
  function makeTile(fn) {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    fn(c.getContext('2d'));
    return c;
  }
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);

  const tiles = {};
  tiles.bg = makeTile(x => {
    x.fillStyle = '#1c262c'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#212d34';
    x.fillRect(0, 0, 16, 1); x.fillRect(0, 8, 16, 1);
    x.fillRect(0, 0, 1, 8); x.fillRect(8, 8, 1, 8);
    x.fillStyle = '#182126';
    x.fillRect(3, 4, 1, 1); x.fillRect(12, 12, 1, 1);
  });
  tiles.bg2 = makeTile(x => { // pared de oficina
    x.fillStyle = '#2a3037'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#30373f'; x.fillRect(0, 0, 8, 16);
    x.fillStyle = '#262c32'; x.fillRect(0, 15, 16, 1);
  });
  tiles.bg3 = makeTile(x => { // nave industrial
    x.fillStyle = '#20282a'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#273034'; x.fillRect(0, 0, 16, 2); x.fillRect(0, 7, 16, 1);
    x.fillStyle = '#1a2123'; x.fillRect(15, 0, 1, 16);
  });
  tiles.solid = makeTile(x => {
    x.fillStyle = '#55626f'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#4b5763';
    for (let i = 0; i < 9; i++) x.fillRect(Math.floor(rnd() * 15), Math.floor(rnd() * 15), 2, 1);
    x.fillStyle = '#3a4652'; x.fillRect(0, 15, 16, 1); x.fillRect(15, 0, 1, 16);
    x.fillStyle = '#62707d'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16);
  });
  tiles.top = makeTile(x => { // superficie de piso
    x.drawImage(tiles.solid, 0, 0);
    x.fillStyle = '#8796a5'; x.fillRect(0, 0, 16, 2);
    x.fillStyle = '#a7b4c0'; x.fillRect(0, 0, 16, 1);
  });
  tiles.plat = makeTile(x => {
    x.fillStyle = '#4e8a2a'; x.fillRect(0, 0, 16, 4);
    x.fillStyle = '#78be44'; x.fillRect(0, 0, 16, 2);
    x.fillStyle = '#a8dc7a'; x.fillRect(0, 0, 16, 1);
    x.fillStyle = '#2f5418'; x.fillRect(2, 4, 2, 3); x.fillRect(12, 4, 2, 3);
    x.fillStyle = '#141b1f'; x.fillRect(0, 3, 16, 1);
  });
  tiles.ladder = makeTile(x => {
    x.fillStyle = '#8a9ba1'; x.fillRect(2, 0, 2, 16); x.fillRect(12, 0, 2, 16);
    x.fillStyle = '#ffc72c'; for (let i = 2; i < 16; i += 5) x.fillRect(3, i, 10, 2);
    x.fillStyle = '#141b1f'; x.fillRect(4, 0, 1, 16); x.fillRect(14, 0, 1, 16);
  });
  tiles.box = makeTile(x => {
    x.fillStyle = '#b07a3e'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#c99257'; x.fillRect(1, 1, 14, 6);
    x.fillStyle = '#d9b27a'; x.fillRect(6, 0, 4, 16);
    x.fillStyle = '#7a5226'; x.fillRect(0, 15, 16, 1); x.fillRect(15, 0, 1, 16); x.fillRect(0, 7, 16, 1);
    x.fillStyle = '#141b1f'; x.fillRect(2, 10, 3, 1); x.fillRect(2, 12, 2, 1);
  });
  tiles.paper = makeTile(x => { // estante con archivos / pallets
    x.fillStyle = '#5e3f22'; x.fillRect(0, 0, 2, 16); x.fillRect(14, 0, 2, 16); x.fillRect(0, 14, 16, 2);
    x.fillStyle = '#e9e1c9'; x.fillRect(3, 4, 3, 10); x.fillRect(7, 6, 2, 8);
    x.fillStyle = '#d8c48a'; x.fillRect(10, 3, 3, 11);
    x.fillStyle = '#8fb4d8'; x.fillRect(6, 5, 1, 9);
  });
  tiles.pallet = makeTile(x => {
    x.fillStyle = '#9a6a3a'; x.fillRect(0, 10, 16, 2); x.fillRect(0, 14, 16, 2);
    x.fillStyle = '#6e4826'; x.fillRect(1, 12, 3, 2); x.fillRect(7, 12, 3, 2); x.fillRect(12, 12, 3, 2);
    x.fillStyle = '#c99257'; x.fillRect(1, 1, 14, 9);
    x.fillStyle = '#d9b27a'; x.fillRect(7, 1, 2, 9);
    x.fillStyle = '#7a5226'; x.fillRect(1, 9, 14, 1);
  });
  tiles.burnt = makeTile(x => {
    x.fillStyle = '#2a2622'; x.fillRect(1, 12, 14, 4);
    x.fillStyle = '#3d3630'; x.fillRect(3, 10, 4, 2); x.fillRect(9, 11, 5, 1);
  });
  G.tiles = tiles;

  // Patrones de humo con tramado (dither Bayer).
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const smokeTiles = [];
  for (let k = 0; k <= 8; k++) {
    smokeTiles.push(makeTile(x => {
      for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
        const th = BAYER[(j % 4) * 4 + (i % 4)];
        if (th < k * 2) { x.fillStyle = (i + j) % 7 === 0 ? '#6c6c72' : '#57575d'; x.fillRect(i, j, 1, 1); }
      }
    }));
  }
  G.smokeTiles = smokeTiles;

  // Llamas: 3 cuadros por tamaño.
  function flame(size, frame) {
    return makeTile(x => {
      const r = (s => () => (s = (s * 48271) % 2147483647) / 2147483647)(frame * 97 + size * 13 + 1);
      const h = 4 + size * 3;
      for (let i = 1; i < 15; i++) {
        const cx = Math.abs(i - 7.5) / 7.5;
        const col = Math.max(1, Math.floor(h * (1 - cx * cx) + r() * 4 - 2));
        for (let j = 0; j < col; j++) {
          const yy = 15 - j;
          const tt = j / col;
          x.fillStyle = tt < 0.35 ? '#ffe680' : tt < 0.7 ? '#ff9a1f' : '#e0401a';
          x.fillRect(i, yy, 1, 1);
        }
      }
    });
  }
  const flames = [];
  for (let s = 0; s < 4; s++) flames.push([flame(s, 0), flame(s, 1), flame(s, 2)]);
  G.flames = flames;

  // Cajas empujables.
  const extra = {};
  extra.crate_wood = () => makeTile(x => {
    x.fillStyle = '#141b1f'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#9a6a3a'; x.fillRect(1, 1, 14, 14);
    x.fillStyle = '#b8834b'; x.fillRect(1, 1, 14, 2); x.fillRect(1, 13, 14, 2);
    x.fillStyle = '#6e4826';
    for (let i = 0; i < 12; i++) x.fillRect(2 + i, 3 + Math.floor(i * 10 / 12), 2, 1);
    x.fillStyle = '#c99257'; x.fillRect(2, 6, 1, 1); x.fillRect(12, 9, 1, 1);
  });
  extra.crate_metal = () => makeTile(x => {
    x.fillStyle = '#141b1f'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#7d8c94'; x.fillRect(1, 1, 14, 14);
    x.fillStyle = '#a9b6bd'; x.fillRect(1, 1, 14, 1); x.fillRect(1, 1, 1, 14);
    x.fillStyle = '#5b6970'; x.fillRect(1, 14, 14, 1); x.fillRect(14, 1, 1, 14);
    x.fillStyle = '#5b6970'; x.fillRect(4, 4, 8, 8);
    x.fillStyle = '#8f9ea6'; x.fillRect(5, 5, 6, 6);
    x.fillStyle = '#d0d8dc';
    x.fillRect(3, 3, 1, 1); x.fillRect(12, 3, 1, 1); x.fillRect(3, 12, 1, 1); x.fillRect(12, 12, 1, 1);
  });

  G.spr = { get, icon, drawPlayer, face, fromText, extra, P, npcFrame };
})();

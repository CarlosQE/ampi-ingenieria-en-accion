// Fuente pixel 5x7 propia (sin dependencias externas). Solo mayúsculas; las minúsculas se convierten.
window.G = window.G || {};
(function () {
  const GL = {
    A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14],
    D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
    G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14],
    J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
    0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31],
    3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14],
    6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14],
    9: [14, 17, 17, 15, 1, 2, 12],
    '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], ':': [0, 12, 12, 0, 12, 12, 0],
    ';': [0, 12, 12, 0, 12, 4, 8], '!': [4, 4, 4, 4, 4, 0, 4], '¡': [4, 0, 4, 4, 4, 4, 4],
    '?': [14, 17, 1, 2, 4, 0, 4], '¿': [4, 0, 4, 8, 16, 17, 14], '-': [0, 0, 0, 31, 0, 0, 0],
    '+': [0, 4, 4, 31, 4, 4, 0], '/': [1, 1, 2, 4, 8, 16, 16], '(': [2, 4, 8, 8, 8, 4, 2],
    ')': [8, 4, 2, 2, 2, 4, 8], '%': [24, 25, 2, 4, 8, 19, 3], "'": [4, 4, 8, 0, 0, 0, 0],
    '"': [10, 10, 0, 0, 0, 0, 0], '=': [0, 0, 31, 0, 31, 0, 0], '>': [8, 4, 2, 1, 2, 4, 8],
    '<': [2, 4, 8, 16, 8, 4, 2], '_': [0, 0, 0, 0, 0, 0, 31], '#': [10, 10, 31, 10, 31, 10, 10],
    '*': [0, 4, 21, 14, 21, 4, 0], '°': [12, 18, 18, 12, 0, 0, 0], '[': [14, 8, 8, 8, 8, 8, 14],
    ']': [14, 2, 2, 2, 2, 2, 14], '·': [0, 0, 0, 12, 12, 0, 0], '«': [0, 5, 10, 20, 10, 5, 0],
    '»': [0, 20, 10, 5, 10, 20, 0], '→': [0, 4, 2, 31, 2, 4, 0], '←': [0, 4, 8, 31, 8, 4, 0],
    '↑': [4, 14, 21, 4, 4, 4, 4], '↓': [4, 4, 4, 4, 21, 14, 4], '₂': [0, 0, 0, 12, 2, 4, 14],
    '⚡': [2, 4, 8, 31, 2, 4, 8], '✓': [0, 1, 1, 2, 18, 12, 4], '♥': [0, 10, 31, 31, 14, 4, 0],
    ' ': [0, 0, 0, 0, 0, 0, 0],
  };
  const ACC = { 'Á': ['A', 'a'], 'É': ['E', 'a'], 'Í': ['I', 'a'], 'Ó': ['O', 'a'], 'Ú': ['U', 'a'], 'Ü': ['U', 'd'], 'Ñ': ['N', 't'] };
  const MARK = {
    a: [[3, -2], [2, -1]],
    d: [[1, -1], [3, -1]],
    t: [[1, -2], [2, -2], [4, -2], [0, -1], [3, -1]],
  };
  const cache = new Map();

  function norm(s) { return String(s).toUpperCase(); }

  function width(text, scale = 1) { return norm(text).length * 6 * scale - scale; }

  function drawRaw(ctx, text, x, y, color, scale) {
    ctx.fillStyle = color;
    const s = norm(text);
    let cx = x;
    for (const ch of s) {
      let g = GL[ch], mark = null;
      if (!g && ACC[ch]) { g = GL[ACC[ch][0]]; mark = MARK[ACC[ch][1]]; }
      if (!g) g = GL['?'];
      for (let r = 0; r < 7; r++) {
        const row = g[r];
        if (!row) continue;
        for (let c = 0; c < 5; c++) if (row & (16 >> c)) ctx.fillRect(cx + c * scale, y + r * scale, scale, scale);
      }
      if (mark) for (const [mx, my] of mark) ctx.fillRect(cx + mx * scale, y + my * scale, scale, scale);
      cx += 6 * scale;
    }
  }

  // Devuelve un canvas con el texto renderizado (cacheado).
  function render(text, color, scale = 1, shadow = null) {
    const key = text + '|' + color + '|' + scale + '|' + shadow;
    let c = cache.get(key);
    if (c) return c;
    const w = Math.max(1, width(text, scale)) + (shadow ? scale : 0);
    c = document.createElement('canvas');
    c.width = w; c.height = 10 * scale;
    const x = c.getContext('2d');
    if (shadow) drawRaw(x, text, scale, 2 * scale + scale, shadow, scale);
    drawRaw(x, text, 0, 2 * scale, color, scale);
    if (cache.size > 600) cache.clear();
    cache.set(key, c);
    return c;
  }

  function draw(ctx, text, x, y, color = '#fff', opt = {}) {
    const scale = opt.scale || 1;
    const c = render(text, color, scale, opt.shadow || null);
    let dx = x;
    if (opt.align === 'center') dx = x - Math.floor(c.width / 2);
    else if (opt.align === 'right') dx = x - c.width;
    ctx.drawImage(c, Math.round(dx), Math.round(y - 2 * scale));
  }

  // Divide un texto en líneas que no superen maxChars.
  function wrap(text, maxChars) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > maxChars) { if (cur) lines.push(cur); cur = w; }
      else cur = (cur + ' ' + w).trim();
    }
    if (cur) lines.push(cur);
    return lines;
  }

  G.font = { draw, width, render, wrap };
})();

// All canvas drawing. The scene is always 540 units high; the width (view.W)
// changes with the screen shape, from 640 to 1200.
globalThis.SD = globalThis.SD || {};

(() => {
  const H = 540;
  const view = { W: 960, H, portrait: false, right: 190 }; // right = space kept free for the buttons
  const FONT = '"Jersey 20", "Courier New", monospace';
  const INK = '#1a1430', CREAM = '#fff3d6', AMBER = '#ffc857', GREEN = '#7bd88f', RED = '#ff6b6b', BLUE = '#7cc6fe';

  let c = null;
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  function text(str, x, y, size, col, { align = 'center', maxW = Infinity, bold = false } = {}) {
    const set = (s) => { c.font = `${bold ? 700 : 400} ${s}px ${FONT}`; };
    set(size);
    const w = c.measureText(str).width;
    if (w > maxW) set(Math.floor((size * maxW) / w));
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillStyle = col;
    c.fillText(str, x, y);
  }

  function wrapped(str, x, y, size, col, maxW, bold = false) {
    c.font = `${bold ? 700 : 400} ${size}px ${FONT}`;
    const lines = [];
    let line = '';
    for (const word of str.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (line && c.measureText(next).width > maxW) { lines.push(line); line = word; } else line = next;
    }
    lines.push(line);
    const lh = size * 1.2;
    lines.forEach((l, i) => text(l, x, y + (i - (lines.length - 1) / 2) * lh, size, col, { maxW, bold }));
  }

  // Box with notched pixel corners
  function panel(x, y, w, h, fill, edge = INK, n = 5) {
    R(x, y - n, w, h + 2 * n, edge);
    R(x - n, y, w + 2 * n, h, edge);
    R(x, y, w, h, fill);
  }

  function bar(x, y, w, h, frac, col) {
    panel(x, y, w, h, '#3a2f5c', INK, 3);
    R(x, y, w * Math.max(0, Math.min(1, frac)), h, col);
  }

  // ── Characters ───────────────────────────────────────────────
  // Drawn on a 4-unit grid, 15 cells high (60 units), facing right.
  function person(cx, feet, o = {}) {
    const s = o.scale || 1, t = o.t || 0;
    c.save();
    c.translate(Math.round(cx), Math.round(feet));
    c.scale((o.face || 1) * s, s);
    if (o.rot) { c.translate(0, -22); c.rotate(o.rot); c.translate(0, 30); }
    const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x * 4, y * 4, w * 4, h * 4); };
    const skin = o.skin || '#e8b48c', hair = o.hair || '#4a2c1a', shirt = o.shirt || '#d95d5d', pants = o.pants || '#39406b';
    const step = o.walk ? Math.round(Math.sin(t * 16) * 1.4) : 0;

    if (o.sit) { r(-3, -5, 8, 2, pants); r(4, -4, 2, 3, pants); r(4, -1, 3, 1, o.shoes || '#221a38'); }
    else {
      r(-3 + step, -4, 2, 3, pants); r(-3 + step, -1, 3, 1, o.shoes || '#221a38');
      r(1 - step, -4, 2, 3, pants); r(1 - step, -1, 3, 1, o.shoes || '#221a38');
    }
    r(-3, -9, 6, 5, shirt);
    if (o.stripes) { r(-3, -8, 6, 0.5, o.stripes); r(-3, -6.5, 6, 0.5, o.stripes); r(-3, -5, 6, 0.5, o.stripes); }

    if (o.pose === 'up') { r(-5, -13, 1.5, 5, shirt); r(3.5, -13, 1.5, 5, shirt); r(-5, -14, 1.5, 1, skin); r(3.5, -14, 1.5, 1, skin); }
    else if (o.pose === 'reach') { r(2, -8.5, 5, 1.5, shirt); r(7, -8.5, 1.2, 1.5, skin); r(-4, -9, 1.5, 4, shirt); }
    else { r(-4, -9, 1.5, 4, shirt); r(-4, -5, 1.5, 1, skin); r(2.5, -9, 1.5, 4, shirt); r(2.5, -5, 1.5, 1, skin); }

    r(-3, -14, 6, 5, skin);
    if (o.back) r(-3, -15, 6, 5, hair);
    else {
      r(-3, -15, 6, 2, hair); r(-3, -14, 1, 3, hair);
      r(0, -12, 1, 1, INK); r(2, -12, 1, 1, INK);
      if (o.sleepy) { r(0, -12, 1, 0.5, skin); r(2, -12, 1, 0.5, skin); }
    }
    if (o.player) {
      r(-3, -15.5, 6, 2, '#5b7fe0'); r(-3, -14, 6, 0.7, CREAM);
      r(-5, -15, 2, 1.5, '#5b7fe0'); r(-6, -14, 1.5, 2, '#5b7fe0'); r(-6.4, -12, 2, 2, CREAM);
      r(-6, -9, 3, 4.5, CREAM); r(-6, -9, 3, 0.6, '#d8c9a5'); // pillow
    }
    c.restore();
  }
  const PLAYER = { player: true, shirt: '#8fb3ff', stripes: '#5b7fe0', pants: '#8fb3ff', shoes: '#f5a3b5', hair: '#6b4226', sleepy: true };
  const CAST = [
    { shirt: '#e4572e', hair: '#231815', skin: '#c98d62', pants: '#2c3e63' },
    { shirt: '#f3a712', hair: '#b5652b', skin: '#f0c5a0', pants: '#4b2e5c' },
    { shirt: '#5fad8c', hair: '#171320', skin: '#8d5a3b', pants: '#3a3157' },
    { shirt: '#c774e8', hair: '#d9a441', skin: '#f2c9a5', pants: '#243b53' },
  ];

  // Beer bottle standing on y, 34 units high. level = how full it is (0 to 1)
  function beer(x, y, s = 1, level = 1) {
    c.save(); c.translate(x, y); c.scale(s, s);
    R(-8, -24, 16, 24, INK); R(-5, -34, 10, 12, INK);
    R(-6, -22, 12, 20, '#4b6b45'); R(-3, -31, 6, 11, '#4b6b45');
    R(-6, -2 - 20 * level, 12, 20 * level, '#d98a2b');
    R(-6, -15, 12, 7, CREAM); R(-4, -36, 8, 4, AMBER);
    c.restore();
  }

  // Person on a floor cushion, facing o.face
  function seated(x, feet, o, scale = 1, cushion = '#e77aa8') {
    const w = 46 * scale, h = 18 * scale;
    R(x - w / 2 - 3 * scale, feet - h, w, h, INK); R(x - w / 2, feet - h + 3 * scale, w - 6 * scale, h - 6 * scale, cushion);
    person(x, feet, { ...o, sit: true, scale });
  }

  function speech(str, x, y, maxW = 200) {
    c.font = `400 17px ${FONT}`;
    const w = Math.min(maxW, c.measureText(str).width) + 20;
    panel(x - w / 2, y - 14, w, 28, CREAM, INK, 3);
    R(x - 4, y + 17, 8, 8, INK);
    text(str, x, y, 17, INK, { maxW });
  }

  // ── Sky ──────────────────────────────────────────────────────
  const mix = (a, b, k) => {
    const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k)).join()})`;
  };
  // 0 = night, 1 = sunrise finished. The sky changes from 05:00 to 06:30.
  const dawn = (minutes) => Math.max(0, Math.min(1, (minutes - 29 * 60) / 90));

  function windowAt(x, y, w, h, minutes) {
    const d = dawn(minutes);
    panel(x, y, w, h, mix('#141a45', '#ffb37a', d), '#20162e', 7);
    if (d < 0.6) {
      R(x + w * 0.2, y + 18, 3, 3, CREAM); R(x + w * 0.75, y + 34, 3, 3, CREAM); R(x + w * 0.4, y + h - 30, 3, 3, CREAM);
      R(x + w * 0.58, y + 14, 18, 18, '#f7ecc0');
    } else R(x + w * 0.4, y + h - 40, 30, 30, '#fff0a8');
    R(x + w / 2 - 3, y, 6, h, '#20162e');
    R(x, y + h / 2 - 3, w, 6, '#20162e');
  }

  // ── Rooms ────────────────────────────────────────────────────
  const THEMES = [
    { wall: '#6b4a63', low: '#54384f', floor: '#8a5a44', line: '#6f4636' },
    { wall: '#33245f', low: '#281b4d', floor: '#473477', line: '#5d4796' },
    { wall: '#3d6068', low: '#2f4c54', floor: '#77604a', line: '#5f4c3a' },
    { wall: '#8a5f3f', low: '#6b4733', floor: '#7a4f45', line: '#613d36' },
    { wall: '#46527c', low: '#374167', floor: '#6a5870', line: '#564759' },
    { wall: '#738a7c', low: '#dfe5d2', floor: '#a7b0a2', line: '#8a9488' },
    { wall: '#5c4b63', low: '#483a50', floor: '#77604a', line: '#5f4c3a' },
    { wall: '#1d2550', low: '#151b3d', floor: '#5a4a3a', line: '#46392d' }, // balcony
    { wall: '#4a4f7a', low: '#3a3f63', floor: '#6b5a7a', line: '#574866' }, // dorm
  ];

  function cloud(x, y, w, h, col, t) {
    const k = Math.sin(t * 5) * 2;
    R(x + 8, y, w - 16, h, col); R(x, y + 8 + k, w, Math.max(4, h - 16), col);
    R(x + 14, y + 8, w * 0.3, 6, 'rgba(255,255,255,.45)');
  }

  const clockText = (minutes) => {
    const m = Math.floor(((minutes % 1440) + 1440) % 1440);
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  };

  function hud(g) {
    panel(20, 16, 100, 40, INK, AMBER, 3);
    text(clockText(g.minutes), 70, 37, 34, AMBER, { bold: true });
  }

  // ── Minigames ────────────────────────────────────────────────
  function arrow(x, y, side, col) {
    const d = side === 'left' ? -1 : 1;
    panel(x - 27, y - 27, 54, 54, col, INK, 4);
    R(x - 16, y - 4, 32, 8, INK);
    for (let k = 0; k < 4; k++) R(x + d * (16 - k * 5) - 3, y - 4 - k * 5, 6, 8 + k * 10, INK);
  }

  function feeling(x, y, kind, s = 1) {
    c.save(); c.translate(x, y); c.scale(s, s);
    panel(-24, -24, 48, 48, AMBER, INK, 4);
    if (kind === 'surprised') { R(-14, -12, 8, 10, INK); R(6, -12, 8, 10, INK); R(-6, 5, 12, 14, INK); }
    if (kind === 'sad') { R(-14, -8, 7, 7, INK); R(7, -8, 7, 7, INK); R(-8, 8, 16, 4, INK); R(-13, 12, 5, 5, INK); R(8, 12, 5, 5, INK); R(8, 0, 6, 9, '#4d8fd1'); }
    if (kind === 'excited') { R(-14, -12, 8, 5, INK); R(6, -12, 8, 5, INK); R(-14, 2, 28, 7, INK); R(-9, 9, 18, 6, INK); R(-5, 9, 10, 4, RED); }
    c.restore();
  }

  function pips(n, max, x, y, col) {
    for (let i = 0; i < max; i++) panel(x + i * 32, y, 18, 18, i < n ? col : '#3a2f5c', INK, 3);
  }

  const DRAW = {
    cards(g, W) {
      R(0, 0, W, H, '#256b4b');
      for (let x = 0; x < W; x += 60) for (let y = 0; y < H; y += 60) R(x + 28, y + 28, 4, 4, '#2f8059');
      pips(g.hits, g.cfg.hits, W / 2 - 41, 100, GREEN);
      const x = W / 2 - 100, y = 146, bed = g.card.bed;
      panel(x + 14, y + 10, 200, 270, '#163f2d', '#163f2d');
      panel(x, y, 200, 270, bed ? '#24306e' : CREAM, INK, 6);
      if (bed) { R(W / 2 - 28, y + 40, 56, 56, '#f7ecc0'); R(W / 2 - 4, y + 32, 40, 48, '#24306e'); R(x + 24, y + 30, 6, 6, CREAM); R(x + 166, y + 108, 6, 6, CREAM); }
      else { const k = g.card.text.length % 2; R(W / 2 - 10, y + 36, 20, 64, k ? RED : INK); R(W / 2 - 32, y + 58, 64, 20, k ? RED : INK); }
      wrapped(g.card.text, W / 2, y + 185, 28, bed ? CREAM : INK, 180, true);
    },
    dance(g, W) {
      R(0, 0, W, H, '#33245f');
      for (let k = 0; k < 5; k++) { c.globalAlpha = 0.15; R((W / 5) * k + Math.sin(g.t * 2 + k) * 30, 0, W / 9, H, [RED, AMBER, GREEN, BLUE, '#c774e8'][k]); }
      c.globalAlpha = 1;
      const line = 330, lanes = { left: W / 2 - 80, right: W / 2 + 80 };
      for (const s of ['left', 'right']) { c.globalAlpha = 0.5; R(lanes[s] - 38, 84, 76, 292, INK); c.globalAlpha = 1; arrow(lanes[s], line, s, '#6d5aa8'); }
      R(W / 2 - 130, line - 36, 260, 4, AMBER); R(W / 2 - 130, line + 32, 260, 4, AMBER);
      for (const n of g.notes) {
        const y = line - (n.at - g.t) * 190;
        if (!n.done && y > 110 && y < 380) arrow(lanes[n.side], y, n.side, n.side === 'left' ? BLUE : AMBER);
      }
      const x0 = 80, x1 = W - 100;
      R(0, 472, W, 4, INK);
      R(x1 + 10, 382, 60, 90, INK); R(x1 + 16, 388, 48, 84, '#c2703d'); R(x1 + 22, 428, 7, 7, AMBER);
      [0, 1].forEach((k) => person(24 + k * 30, 472, { ...CAST[k], pose: Math.floor(g.t * 3 + k) % 2 ? 'up' : undefined }));
      person(x0 + ((x1 - x0) * g.pos) / g.cfg.goal, 472, { ...PLAYER, face: -1, walk: true, t: g.t });
    },
    ai(g, W) {
      R(0, 0, W, H, '#2f4c54'); R(0, 340, W, 200, '#263d44');
      bar(W / 2 - 120, 100, 240, 14, g.good / g.cfg.hold, GREEN);
      person(W * 0.2, 340, { ...CAST[3], scale: 2.4, pose: 'reach' });
      person(W * 0.82, 340, { ...PLAYER, scale: 2.4, face: -1 });
      if (g.value > g.cfg.high) text('!!', W * 0.82, 168, 40, RED, { bold: true });
      if (g.value < g.cfg.low) text('zzz', W * 0.82, 168, 34, BLUE, { bold: true });
      panel(W * 0.5 - 125, 150, 250, 100, CREAM, INK, 5);
      wrapped(g.quote, W * 0.5, 200, 25, INK, 235, true);
      const x = 70, w = W - 140, y = 400, at = (v) => x + (w * v) / 100;
      panel(x, y, w, 34, RED, INK, 5);
      R(x, y, at(g.cfg.low) - x, 34, BLUE);
      R(at(g.cfg.low), y, at(g.cfg.high) - at(g.cfg.low), 34, GREEN);
      text(g.text.zones.low, (x + at(g.cfg.low)) / 2, y + 17, 19, INK, { maxW: at(g.cfg.low) - x - 10 });
      text(g.text.zones.good, at((g.cfg.low + g.cfg.high) / 2), y + 17, 21, INK, { bold: true, maxW: at(g.cfg.high) - at(g.cfg.low) - 10 });
      text(g.text.zones.high, (at(g.cfg.high) + x + w) / 2, y + 17, 19, INK);
      R(at(g.value) - 7, y - 18, 14, 70, INK); R(at(g.value) - 3, y - 14, 6, 62, CREAM);
    },
    drink(g, W) {
      R(0, 0, W, H, '#8a5f3f'); R(0, 324, W, 96, '#6b4733'); R(0, 420, W, 120, '#7a4f45'); R(0, 420, W, 5, INK);
      const hx = W * 0.2, looking = g.phase === 'look', pouring = g.pouring && !looking;
      if (looking) { c.globalAlpha = 0.28; R(hx, 170, W - hx, 250, RED); c.globalAlpha = 1; }
      // They sit on the sofa, usually looking the other way
      R(hx - 105, 276, 210, 144, INK); R(hx - 99, 282, 198, 80, '#4f9d8a');
      person(hx, 400, { ...CAST[0], scale: 3, back: !looking, face: looking ? 1 : -1 });
      R(hx - 99, 356, 198, 52, '#6cc2ad'); R(hx - 105, 350, 210, 6, INK);
      beer(hx + 76, 352, 1.2);
      if (g.phase === 'warn') text('?', hx, 180, 64, AMBER, { bold: true });
      if (looking) text('!', hx, 180, 64, CREAM, { bold: true });
      const px = W * 0.56;
      person(px, 420, { ...PLAYER, scale: 2.6, pose: 'reach' });
      c.save(); c.translate(px + 88, 342); if (pouring) c.rotate(1.9);
      beer(0, pouring ? 14 : 0, 1.9, g.level);
      c.restore();
      const gx = Math.min(W - 70, px + 190);
      if (pouring) for (let k = 0; k < 4; k++) R(px + 142 + k * 3, 350 + k * 8 + ((g.t * 60) % 8), 7, 8, '#d98a2b');
      const grow = 1 - g.level, sway = Math.sin(g.t * (2 + grow * 6)) * (2 + grow * 10);
      R(gx - 4, 330 - grow * 30, 8, 40 + grow * 30, '#2f8f5b');
      [[-34, 0], [8, -12], [-28, -30], [6, -42]].forEach(([dx, dy], k) => R(gx + dx + sway, 322 - grow * 30 + dy, 28 + grow * 8, 16 + grow * 4, k % 2 ? GREEN : '#4fb36d'));
      panel(gx - 32, 368, 64, 48, '#c2703d', INK, 5);
      text(g.text.glass, W / 2, 98, 20, CREAM); bar(W / 2 - 110, 114, 220, 14, g.level, AMBER);
    },
    talk(g, W) {
      R(0, 0, W, H, '#374167'); R(0, 300, W, 240, '#2b3354'); R(0, 300, W, 4, INK);
      pips(g.right, g.cfg.right, 30, 98, GREEN);
      pips(g.wrong, g.cfg.wrong, W - 30 - g.cfg.wrong * 32 + 14, 98, RED);
      person(W * 0.12, 300, { ...CAST[1], scale: 2.1, pose: 'reach' });
      const bx = W * 0.24, bw = W * 0.72;
      panel(bx, 150, bw, 100, g.answer ? (g.answer.good ? '#c9f2cf' : '#ffd0d0') : CREAM, INK, 5);
      wrapped(g.line.say, bx + bw / 2, 198, 28, INK, bw - 24, true);
      bar(bx, 264, bw, 8, g.answer ? 0 : 1 - g.lineT / g.cfg.lineTime, AMBER);
      SD.FEELINGS.forEach((f, i) => {
        const w = W / 3 - 24, x = (W / 3) * i + 12, chosen = g.answer && g.answer.choice === i;
        const right = g.answer && g.line.feel === f;
        panel(x, 324, w, 142, right ? GREEN : chosen ? RED : '#6f7fb8', INK, 5);
        feeling(x + w / 2, 376, f, 1.3);
        text(g.text.reactions[f], x + w / 2, 440, 25, INK, { maxW: w - 12, bold: true });
      });
    },
    fryer(g, W) {
      const m = W / 2, top = 204, hitY = 408;
      R(0, 0, W, H, '#738a7c'); R(0, top, W, H - top, '#a7b0a2'); R(0, top, W, 5, INK);
      // Lanes spread out towards you. q = 0 at the fryer, 1 when it reaches you
      const laneX = (lane, q) => m + (lane - 1) * (34 + 136 * q);
      [0, 1, 2].forEach((lane) => {
        c.fillStyle = lane === g.lane ? '#e9efdf' : '#bcc5b4';
        c.beginPath();
        c.moveTo(laneX(lane, 0) - 14, top + 5); c.lineTo(laneX(lane, 0) + 14, top + 5);
        c.lineTo(laneX(lane, 1.35) + 78, 490); c.lineTo(laneX(lane, 1.35) - 78, 490);
        c.fill();
      });
      const shake = g.items.some((it) => g.t - it.from < 0.12) ? 3 : 0;
      panel(m - 78, 82 + shake, 156, 122, '#3b3358', INK, 6);
      R(m - 58, 126 + shake, 116, 64, INK); R(m - 50, 134 + shake, 100, 48, Math.floor(g.t * 5) % 2 ? AMBER : '#f0a830');
      R(m - 56, 96 + shake, 34, 12, '#57507a'); R(m + 40, 94 + shake, 16, 16, RED);

      // Furthest items first
      const items = [...g.items].sort((a, b) => b.at - a.at);
      const draw = (it) => {
        const q = (g.t - it.from) / (it.at - it.from), e = q * q * 0.6 + q * 0.4;
        c.save();
        c.translate(laneX(it.lane, e), top - 20 + (hitY - top + 20) * e);
        c.scale(0.4 + e * 0.85, 0.4 + e * 0.85);
        if (q > 1) c.globalAlpha = Math.max(0, 1 - (q - 1) * 6);
        if (it.kind === 'brush') {
          panel(-34, -34, 68, 68, '#d9fbe0', GREEN, 5);
          c.rotate(-0.7);
          R(-32, -2, 66, 12, INK); R(-29, 1, 60, 6, '#4d8fd1');
          R(8, -16, 26, 16, INK); R(11, -13, 20, 13, '#ffffff'); R(11, -19, 20, 7, '#7cc6fe');
        } else if (it.type === 0) { // fries
          for (let k = 0; k < 5; k++) { R(-23 + k * 9, -32 + (k % 2) * 7, 10, 40, INK); R(-21 + k * 9, -30 + (k % 2) * 7, 6, 38, AMBER); }
          R(-28, -6, 56, 36, INK); R(-24, -2, 48, 28, RED);
        } else if (it.type === 1) { // nugget
          R(-26, -14, 52, 32, INK); R(-18, -22, 38, 46, INK); R(-22, -10, 44, 24, '#c9822f'); R(-14, -18, 30, 38, '#c9822f'); R(-10, -10, 8, 6, AMBER); R(4, 4, 8, 6, AMBER);
        } else { // onion ring
          R(-30, -18, 60, 36, INK); R(-20, -28, 40, 56, INK); R(-26, -14, 52, 28, '#e0a044'); R(-16, -24, 32, 48, '#e0a044');
          R(-14, -10, 28, 20, INK); R(-11, -7, 22, 14, '#a7b0a2');
        }
        c.restore();
      };
      items.filter((it) => g.t < it.at).forEach(draw);
      const bump = g.flash && !g.flash.good && g.t - g.flash.t < 0.25 ? Math.sin(g.t * 60) * 5 : 0;
      person(laneX(g.x, 1) + bump, 484, { ...PLAYER, scale: 1.7, face: g.face, walk: Math.abs(g.x - g.lane) > 0.05, t: g.t });
      items.filter((it) => g.t >= it.at).forEach(draw);

      text(g.text.counters.brushes, 24, 84, 22, INK, { align: 'left', bold: true });
      pips(g.brushes, g.cfg.brushes, 26, 102, GREEN);
      text(g.text.counters.snacks, W - 24, 84, 22, INK, { align: 'right', bold: true });
      pips(g.snacks, g.cfg.snacks, W - 26 - g.cfg.snacks * 32 + 14, 102, RED);
      arrow(46, 440, 'left', CREAM); arrow(W - 46, 440, 'right', CREAM);
    },
  };

  function minigame(game) {
    const { W } = view, g = game.mini;
    (DRAW[g.id] || DRAW[g.family])(g, W);
    const limit = g.cfg.timeLimit || g.cfg.duration;
    if (limit) bar(150, 32, W - 170 - view.right, 8, 1 - g.t / limit, AMBER);
    if (g.flash && g.t - g.flash.t < 0.2) { c.globalAlpha = 0.25; R(0, 0, W, H, g.flash.good ? GREEN : RED); c.globalAlpha = 1; }
    R(0, 490, W, 50, INK);
    // In portrait the instructions are shown below the game instead
    if (!view.portrait) text(g.text.how, W / 2, 515, 22, CREAM, { maxW: W - 30 });
  }

  // ── Lost minigame: you stay for an hour ──────────────────────
  // t = seconds, k = progress from 0 to 1, F = floor height
  const F = 430;
  const hop = (t, speed, height) => Math.abs(Math.sin(t * speed)) * height;

  const LAPSE = {
    cards(t, k, W) {
      const m = W / 2;
      person(m, F - 22, { ...PLAYER, scale: 2, pose: Math.floor(t * 2) % 4 === 3 ? 'up' : undefined });
      person(m - 190, F, { ...CAST[0], scale: 2, pose: 'reach' });
      person(m + 190, F, { ...CAST[1], scale: 2, pose: 'reach', face: -1 });
      R(m - 130, F - 72, 260, 18, INK); R(m - 125, F - 70, 250, 12, '#3f9b63');
      R(m - 105, F - 54, 16, 54, '#8a5a44'); R(m + 89, F - 54, 16, 54, '#8a5a44');
      for (let i = 0; i < Math.floor(k * 16) + 1; i++) { R(m + 62 + (i % 3) * 3, F - 78 - i * 6, 38, 7, INK); R(m + 64 + (i % 3) * 3, F - 77 - i * 6, 34, 5, i % 2 ? CREAM : RED); }
      for (let i = 0; i < 4; i++) { // cards thrown across the table
        const q = (t * 1.4 + i / 4) % 1, dir = i % 2 ? 1 : -1;
        panel(m - dir * 150 + dir * 300 * q - 9, F - 130 - Math.sin(q * Math.PI) * 90, 18, 26, i % 2 ? CREAM : '#ffd0d0', INK, 2);
      }
    },
    dance(t, k, W) {
      for (let i = 0; i < 5; i++) { c.globalAlpha = 0.22; R((W / 5) * i + Math.sin(t * 3 + i) * 50, 0, W / 9, F, [RED, AMBER, GREEN, BLUE, '#c774e8'][i]); }
      c.globalAlpha = 1;
      const gap = Math.min(150, W / 5);
      [-2, -1, 1, 2].forEach((p, i) => {
        person(W / 2 + p * gap, F - hop(t, 6, 26), { ...CAST[i], scale: 1.8, pose: Math.floor(t * 4 + i) % 2 ? 'up' : 'reach', face: Math.floor(t * 2) % 2 ? 1 : -1, walk: true, t });
      });
      person(W / 2, F - hop(t, 6, 46), { ...PLAYER, scale: 2.2, pose: Math.floor(t * 4) % 2 ? 'up' : 'reach', face: Math.floor(t * 4) % 4 < 2 ? 1 : -1, walk: true, t });
      for (let i = 0; i < 5; i++) { // music notes
        const q = (t * 0.6 + i / 5) % 1, x = W * (0.12 + i * 0.19) + Math.sin(t * 4 + i) * 10, y = 300 - q * 150;
        c.globalAlpha = 1 - q; R(x, y, 12, 10, CREAM); R(x + 9, y - 22, 4, 26, CREAM); R(x + 9, y - 22, 14, 6, CREAM); c.globalAlpha = 1;
      }
    },
    ai(t, k, W) {
      const bx = W / 2 - 115, by = 152, bw = 230, bh = 180;
      R(bx + 20, by + bh, 8, F - by - bh, INK); R(bx + bw - 28, by + bh, 8, F - by - bh, INK);
      panel(bx, by, bw, bh, '#f6f7f2', INK, 5);
      R(bx + 20, by + 44, 4, 120, INK); R(bx + 20, by + 160, 190, 4, INK);
      for (let i = 0; i < 37 * k; i++) R(bx + 28 + i * 5, by + 150 - Math.pow(i / 37, 3) * 105, 7, 7, RED);
      text(`${SD.content.events.ai.board}: ${Math.round(5 + 94 * k * k)}%`, W / 2, by + 24, 26, RED, { bold: true, maxW: bw - 16 });
      person(W / 2 - 205, F, { ...CAST[3], scale: 2.1, pose: Math.floor(t * 3) % 2 ? 'up' : 'reach' });
      person(W / 2 + 205, F, { ...PLAYER, scale: 2.1, face: -1, pose: k > 0.65 ? 'up' : undefined });
      if (k > 0.4) text('?!', W / 2 + 205, F - 160, 40, AMBER, { bold: true });
    },
    drink(t, k, W) {
      const m = W / 2, sway = Math.sin(t * 2.4) * 0.16 * k;
      R(m - 115, F - 64, 230, 16, INK); R(m - 110, F - 62, 220, 10, '#c98d52'); R(m - 100, F - 48, 14, 48, '#8a5a34'); R(m + 86, F - 48, 14, 48, '#8a5a34');
      // Empty bottles fill the table, then the floor
      for (let i = 0; i < Math.floor(k * 14) + 1; i++) {
        if (i < 8) beer(m - 96 + i * 27, F - 64, 1.1, 0); else beer(m - 66 + (i - 8) * 26, F, 1, 0);
      }
      seated(m - 190, F, { ...CAST[0], pose: 'reach' }, 2.1, '#4f9d8a');
      beer(m - 112, F - 72, 1.2);
      R(m + 138, F - 38, 97, 38, INK); R(m + 144, F - 32, 85, 26, '#4d8fd1');
      c.save(); c.translate(m + 190, F - 30); c.rotate(sway);
      person(0, 30, { ...PLAYER, sit: true, scale: 2.1, face: -1, pose: 'reach' });
      beer(-76, Math.sin(t * 5) > 0 ? -50 : -36, 1.2, 1 - ((t * 0.7) % 1));
      c.restore();
      for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; c.globalAlpha = (1 - q) * 0.8; R(m + 160 + i * 18 + Math.sin(t * 4 + i) * 6, 270 - q * 70, 8, 8, AMBER); c.globalAlpha = 1; }
    },
    talk(t, k, W) {
      const m = W / 2;
      R(m - 190, F - 120, 380, 120, INK); R(m - 184, F - 114, 368, 66, '#4f9d8a');
      const nod = Math.sin(t * 7) > 0 ? 3 : 0;
      person(m - 80, F - 16, { ...CAST[1], scale: 2, pose: Math.floor(t * 2) % 2 ? 'reach' : undefined });
      person(m + 80, F - 16 + nod, { ...PLAYER, scale: 2, face: -1 });
      R(m - 184, F - 46, 368, 34, '#6cc2ad'); R(m - 2, F - 46, 4, 34, INK);
      const now = Math.floor(t * 1.4) % 3;
      panel(m - 190, 148, 170, 84, CREAM, INK, 5); R(m - 100, 237, 12, 14, INK);
      for (let i = 0; i < 3; i++) R(m - 138 + i * 28, 184 - (Math.floor(t * 6) % 3 === i ? 8 : 0), 12, 12, INK);
      feeling(m + 100, 196, SD.FEELINGS[now], 1.4);
      for (let i = 0; i < Math.floor(k * 14); i++) { // used tissues
        const x = m + 205 + (i % 4) * 18 - 8 * Math.floor(i / 4), y = F - 14 - Math.floor(i / 4) * 12;
        R(x, y, 16, 14, '#c9d3e6'); R(x + 3, y + 2, 9, 8, '#ffffff');
      }
    },
    fryer(t, k, W) {
      const m = W / 2;
      R(m - 250, F - 80, 250, 80, INK); R(m - 250, F - 78, 250, 12, '#f1ead8'); R(m - 244, F - 62, 238, 62, '#b8664b');
      panel(m - 225, F - 180, 100, 96, '#3b3358', INK, 5); R(m - 211, F - 138, 72, 44, Math.floor(t * 3) % 2 ? AMBER : '#f0a830'); R(m - 185, F - 124, 20, 7, INK);
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.6; cloud(m - 225 + i * 36, F - 225 - ((t * 30 + i * 14) % 36), 32, 24, '#ffd98a', t + i); c.globalAlpha = 1; }
      for (let i = 0; i < Math.floor(k * 11) + 1; i++) { R(m - 96, F - 88 - i * 9, 80, 8, INK); R(m - 92, F - 87 - i * 9, 72, 4, CREAM); } // plates
      const grow = 1 + k * 0.25;
      c.save(); c.translate(m + 120, F); c.scale(grow, 1);
      person(0, 0, { ...PLAYER, scale: 2.3, face: -1, pose: 'reach' });
      const open = Math.floor(t * 8) % 2;
      R(-25, -101, 12, open ? 9 : 4, INK);
      c.restore();
      for (let i = 0; i < 5; i++) { // fries fly into your mouth
        const q = (t * 1.3 + i / 5) % 1;
        c.save(); c.translate(m - 150 + 250 * q, F - 128 + 30 * q - Math.sin(q * Math.PI) * 90); c.rotate(t * 8 + i);
        R(-14, -4, 28, 8, INK); R(-12, -2, 24, 4, AMBER); c.restore();
      }
      person(m + 245, F, { ...CAST[2], scale: 1.9, face: -1, pose: 'up' });
    },
  };
  const LAPSE_ROOM = { cards: 0, dance: 1, ai: 2, drink: 3, talk: 4, fryer: 5, stars: 7, clock: 0, cuddle: 8 };

  function wallClock(x, y, r, minutes) {
    panel(x - r, y - r, r * 2, r * 2, CREAM, INK, 5);
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => R(x + dx * (r - 7) - 2, y + dy * (r - 7) - 2, 5, 5, INK));
    const hand = (angle, len, w, col) => { c.save(); c.translate(x, y); c.rotate(angle); R(-w / 2, -len, w, len + 3, col); c.restore(); };
    hand(((minutes % 720) / 720) * Math.PI * 2, r * 0.5, 6, INK);
    hand(((minutes % 60) / 60) * Math.PI * 2, r * 0.75, 4, RED);
  }

  function lapse(g) {
    const { W } = view, l = g.lapse, fam = l.id.replace(/\d+$/, ''), th = THEMES[LAPSE_ROOM[fam]] || THEMES[0], t = g.stateT;
    R(0, 0, W, H, th.wall);
    R(0, F - 96, W, 96, th.low); R(0, F, W, H - F, th.floor); R(0, F, W, 5, INK);
    if (W > 800) { windowAt(40, 170, 110, 120, g.minutes); windowAt(W - 150, 170, 110, 120, g.minutes); }
    LAPSE[fam](t, Math.min(1, t / SD.tuning.lapseSeconds), W);

    wallClock(W / 2 - 150, 66, 38, g.minutes);
    panel(W / 2 - 92, 28, 184, 76, INK, AMBER, 4);
    text(clockText(g.minutes), W / 2, 68, 66, AMBER, { bold: true });
    c.globalAlpha = Math.min(1, t * 2);
    text(SD.content.ui.lapse, W / 2, 128, 28, CREAM, { bold: true });
    c.globalAlpha = 1;

    R(0, 456, W, 84, INK);
    wrapped(l.text, W / 2, 499, view.portrait ? 34 : 30, CREAM, W - 40);
    if (t < 0.3) { c.globalAlpha = 1 - t / 0.3; R(0, 0, W, H, INK); c.globalAlpha = 1; }
  }

  // Courtyard shown on the end screen
  function courtyard(g) {
    const { W } = view, d = dawn(g.minutes);
    R(0, 0, W, H, mix('#141a45', '#ffb37a', d));
    if (d < 0.6) for (let k = 0; k < 40; k++) R((k * k * 37 + k * 211) % W, (k * k * 53 + k * 97) % 300, 3, 3, Math.sin(g.t * 2 + k) > -0.6 ? CREAM : '#4a528f');
    R(W * 0.56, 50, 48, 48, d < 0.6 ? '#f7ecc0' : '#fff0a8');
    R(0, 430, W, 110, mix('#22443f', '#5f9a5b', d));
    R(0, 450, W - 170, 26, '#8a7a66');
    R(W - 260, 190, 240, 260, INK); R(W - 254, 196, 228, 254, '#7a4f5c'); R(W - 270, 176, 260, 20, '#40263a');
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) R(W - 234 + k * 72, 218 + r * 70, 40, 44, r === 0 && k === 1 ? AMBER : '#2a2148');
    R(W - 165, 366, 50, 84, AMBER);
    const x = Math.min(W - 140, -30 + g.stateT * 130);
    if (x < W - 140) person(x, 466, { ...PLAYER, walk: true, t: g.t });
    else [0, 1, 2].forEach((k) => text('z', W - 130 + k * 20, 200 - k * 24 + Math.sin(g.t * 2 + k) * 5, 24 + k * 8, CREAM, { bold: true }));
  }

  function frame(ctx, g) {
    c = ctx;
    c.globalAlpha = 1;
    if (g.state === 'lapse') { lapse(g); return; }
    if (g.mini && g.state === 'mini') { minigame(g); hud(g); return; }
    if (g.state === 'end') { courtyard(g); return; }
    SD.drawWorld(g);
    if (g.state === 'exit') { c.globalAlpha = Math.min(1, g.stateT / 1.2); R(0, 0, view.W, H, '#141a45'); c.globalAlpha = 1; }
  }

  SD.render = { view, frame, clockText };
  // Shared drawing helpers for drawworld.js and drawmini.js
  SD.draw = {
    get c() { return c; }, R, text, wrapped, panel, bar, person, PLAYER, CAST, beer, seated, speech, mix, dawn, cloud,
    arrow, feeling, pips, wallClock, windowAt, THEMES, DRAW, LAPSE, H, FONT, INK, CREAM, AMBER, GREEN, RED, BLUE, view,
  };
})();

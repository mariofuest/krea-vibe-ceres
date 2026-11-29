// Draws the top-down world, seen at an angle from above.
// Furniture has a footprint (x, y, w, h) on the floor and a height z:
// its top is drawn z units higher, its front face below that.
globalThis.SD = globalThis.SD || {};

(() => {
  const D = SD.draw, Wd = SD.world, C = SD.content;
  const { R, text, panel, person, PLAYER, CAST, INK, CREAM, AMBER, GREEN, RED, BLUE } = D;
  const view = D.view;

  // Floor and wall colours per room (0 Schlafsaal … 5 Aufenthaltsraum)
  const ROOM_LOOK = [
    { floor: '#6b5a7a', line: '#5c4c6b', wall: '#4a4f7a', trim: '#3a3f63' },
    { floor: '#6e5440', line: '#5a4434', wall: '#1d2550', trim: '#151b3d' },
    { floor: '#3f6670', line: '#355761', wall: '#3d6068', trim: '#2f4c54' },
    { floor: '#b9c2b0', line: '#a3ad9a', wall: '#738a7c', trim: '#5f7468' },
    { floor: '#3a2a66', line: '#30225a', wall: '#33245f', trim: '#281b4d' },
    { floor: '#8a5a44', line: '#764b38', wall: '#6b4a63', trim: '#54384f' },
  ];

  // What each kind of person wears, and what they carry
  const LOOK = {
    cards: { shirt: '#e4572e', hair: '#231815', skin: '#c98d62', pants: '#2c3e63' },
    clock: { shirt: '#8b1e3f', hair: '#171320', skin: '#f0c5a0', pants: '#2a2148' },
    dance: { shirt: '#c774e8', hair: '#d9a441', skin: '#f2c9a5', pants: '#243b53' },
    drink: { shirt: '#f3a712', hair: '#b5652b', skin: '#f0c5a0', pants: '#4b2e5c' },
    fryer: { shirt: '#f1ead8', hair: '#4a2c1a', skin: '#8d5a3b', pants: '#3a3157' },
    ai: { shirt: '#5fad8c', hair: '#171320', skin: '#8d5a3b', pants: '#3a3157' },
    talk: { shirt: '#7cc6fe', hair: '#6b4226', skin: '#e8b48c', pants: '#39406b' },
    stars: { shirt: '#3d5a99', hair: '#d9a441', skin: '#f2c9a5', pants: '#1f2a4d' },
    cuddle: { shirt: '#f5a3b5', stripes: '#e77aa8', hair: '#4a2c1a', skin: '#c98d62', pants: '#f5a3b5' },
  };
  const DANCE_SHIRTS = ['#c774e8', '#7bd88f', '#ffc857', '#ff6b6b'];

  let c;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ── Floors ───────────────────────────────────────────────────
  function floor(room, t) {
    const L = ROOM_LOOK[room.id], x0 = room.x0 - 10, y0 = room.y0 - 10, w = room.x1 - room.x0 + 20, h = room.y1 - room.y0 + 20;
    R(x0, y0, w, h, L.floor);
    if (room.id === 3) { // kitchen tiles
      for (let x = x0; x < x0 + w; x += 40) for (let y = y0; y < y0 + h; y += 40) if (((x + y) / 40) % 2 === 0) R(x, y, 40, 40, L.line);
    } else if (room.id === 1 || room.id === 5) { // planks
      for (let y = y0; y < y0 + h; y += 24) { R(x0, y, w, 3, L.line); for (let x = x0 + ((y / 24) % 2) * 90; x < x0 + w; x += 180) R(x, y, 3, 24, L.line); }
    } else {
      for (let x = x0; x < x0 + w; x += 64) R(x, y0, 3, h, L.line);
      for (let y = y0; y < y0 + h; y += 64) R(x0, y, w, 3, L.line);
    }
  }

  // Rugs and other things on the floor
  function decor(t) {
    // Dance floor
    for (let x = 820; x < 1120; x += 50) for (let y = 640; y < 860; y += 44) {
      const k = Math.floor(t * 3 + x / 50 + y / 44) % 4;
      R(x + 2, y + 2, 46, 40, ['#5d2a8a', '#2a5d8a', '#8a2a5d', '#2a8a5d'][k]);
    }
    // Blood on the Clocktower circle
    c.fillStyle = '#5c2340'; c.beginPath(); c.ellipse(1530, 800, 120, 100, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = AMBER; c.lineWidth = 4; c.beginPath(); c.ellipse(1530, 800, 104, 86, 0, 0, Math.PI * 2); c.stroke();
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; R(1530 + Math.cos(a) * 95 - 3, 800 + Math.sin(a) * 78 - 3, 6, 6, AMBER); }
    // Lounge rug
    R(1420, 160, 340, 220, '#2f4c54'); R(1432, 172, 316, 196, '#4d8fa0'); R(1444, 184, 292, 172, '#2f4c54');
    // Cuddle pile in the dorm
    R(254, 226, 196, 76, INK); R(258, 230, 188, 68, '#f7a1c4'); R(258, 250, 188, 4, '#e77aa8'); R(330, 230, 4, 68, '#e77aa8');
    for (let k = 0; k < 4; k++) R(266 + k * 46, 236, 28, 14, CREAM); // pillows
    // Kitchen mat
    R(120, 610, 90, 40, '#c2703d');
  }

  // ── Walls ────────────────────────────────────────────────────
  function wall(w) {
    if (w.kind === 'v') { R(w.x, w.y, w.w, w.h, INK); R(w.x + 4, w.y, w.w - 8, w.h, '#2a2148'); return; }
    // Horizontal walls: a dark top, then the front face in the colour of the room below
    const below = Wd.roomAt(Math.min(Wd.W - 30, w.x + 30), w.y + w.h + 20) || Wd.roomAt(w.x + w.w - 30, w.y + w.h + 20);
    const L = below ? ROOM_LOOK[below.id] : ROOM_LOOK[0];
    if (w.y >= Wd.H - 30) { R(w.x, w.y, w.w, w.h, INK); return; }
    const cap = w.y === 0 ? 10 : 12;
    R(w.x, w.y, w.w, w.h, INK);
    if (below && below.id === 1) { // balcony: railing with the night sky behind
      R(w.x, w.y + cap, w.w, w.h - cap, '#141a45');
      for (let x = w.x; x < w.x + w.w; x += 37) R(x + ((x * 7) % 11), w.y + cap + 4 + ((x * 3) % 13), 3, 3, CREAM);
      R(w.x, w.y + w.h - 18, w.w, 4, '#8a5a34');
      for (let x = w.x + 6; x < w.x + w.w; x += 22) R(x, w.y + w.h - 18, 4, 18, '#8a5a34');
      return;
    }
    R(w.x, w.y + cap, w.w, w.h - cap, L.wall);
    R(w.x, w.y + w.h - 8, w.w, 8, L.trim);
  }

  function doorway(d) {
    if (d.dir === 'h') {
      const below = Wd.roomAt(d.x + d.w / 2, d.y + d.h + 20);
      R(d.x, d.y, d.w, d.h, ROOM_LOOK[below.id].floor);
      R(d.x - 6, d.y, 6, d.h, '#b07a4f'); R(d.x + d.w, d.y, 6, d.h, '#b07a4f');
    } else {
      const left = Wd.roomAt(d.x - 20, d.y + d.h / 2);
      R(d.x, d.y, d.w, d.h, ROOM_LOOK[left.id].floor);
      R(d.x, d.y - 6, d.w, 6, '#b07a4f'); R(d.x, d.y + d.h, d.w, 6, '#b07a4f');
    }
  }

  function roomSigns(g) {
    for (const r of Wd.ROOMS) {
      const cx = (r.x0 + r.x1) / 2 + (r.id === 3 ? -60 : r.id === 5 ? 120 : 0), y = r.y0 - 18;
      const here = g.player.inRoom === r.id;
      panel(cx - 80, y - 12, 160, 24, here ? AMBER : CREAM, INK, 3);
      text(C.rooms[r.id], cx, y, 19, INK, { bold: true, maxW: 150 });
    }
  }

  // ── Furniture ────────────────────────────────────────────────
  function box(o, top, front, edge = INK) {
    const { x, y, w, h, z } = o;
    R(x - 2, y - z - 2, w + 4, h + 4, edge);
    R(x, y - z, w, h - 2, top);
    R(x, y + h - z, w, z, front);
    R(x, y + h - 3, w, 3, edge);
  }

  function furniture(o, g) {
    const { x, y, w, h, z } = o, top = y - z;
    switch (o.kind) {
      case 'goalbed': {
        const glow = 0.25 + 0.15 * Math.sin(g.t * 3);
        c.globalAlpha = glow; R(x - 16, top - 16, w + 32, h + z + 32, AMBER); c.globalAlpha = 1;
        box(o, '#8fb3ff', '#8a5a44');
        R(x + 6, top + 6, 34, h - 16, CREAM); R(x + 46, top + 4, w - 50, h - 10, '#5b7fe0');
        for (let k = 0; k < 3; k++) R(x + 56 + k * 22, top + 12, 10, h - 26, '#8fb3ff');
        if (g.state !== 'exit') { panel(x + w / 2 - 50, top - 36, 100, 22, AMBER, INK, 3); text(C.bedSign, x + w / 2, top - 25, 19, INK, { bold: true }); }
        break;
      }
      case 'bunk':
        box(o, '#d8c9a5', '#8a5a44');
        R(x + 4, y + h - z + 8, w - 8, 18, '#4d8fd1'); R(x + 4, y + h - z + 40, w - 8, 18, '#c774e8');
        R(x + 6, y + h - z + 10, 22, 10, CREAM); R(x + 6, y + h - z + 42, 22, 10, CREAM);
        break;
      case 'locker':
        box(o, '#9aa3b5', '#7a8399');
        R(x + w / 2 - 1, y + h - z, 2, z, INK); R(x + 6, y + h - z + 10, 12, 3, INK); R(x + w - 18, y + h - z + 10, 12, 3, INK);
        break;
      case 'telescope':
        R(x + 4, y + h - 2, 4, 2, INK);
        c.strokeStyle = INK; c.lineWidth = 4;
        c.beginPath(); c.moveTo(x + w / 2, top + 20); c.lineTo(x + 4, y + h); c.moveTo(x + w / 2, top + 20); c.lineTo(x + w - 4, y + h); c.moveTo(x + w / 2, top + 20); c.lineTo(x + w / 2, y + h + 4); c.stroke();
        c.save(); c.translate(x + w / 2, top + 18); c.rotate(-0.9); R(-8, -34, 16, 46, INK); R(-5, -31, 10, 40, '#c2703d'); R(-7, -36, 14, 6, AMBER); c.restore();
        break;
      case 'picnic':
        box(o, '#c98d52', '#8a5a34');
        R(x + 20, top + 10, 14, 20, '#4b6b45'); R(x + 90, top + 14, 14, 20, '#4b6b45'); R(x + 56, top + 18, 18, 10, CREAM);
        break;
      case 'plant':
        R(x + 8, y + h - 24, w - 16, 24, INK); R(x + 11, y + h - 22, w - 22, 20, '#c2703d');
        for (const [dx, dy, s] of [[-6, -44, 20], [14, -54, 22], [24, -40, 18], [4, -34, 18]]) { R(x + dx + 4, y + h + dy - 6, s + 4, s + 4, INK); R(x + dx + 6, y + h + dy - 4, s, s, s > 19 ? GREEN : '#4fb36d'); }
        break;
      case 'deckchair':
        box(o, '#f1ead8', '#8a5a34');
        for (let k = 0; k < 4; k++) R(x + 6 + k * 16, top + 2, 8, h - 6, k % 2 ? RED : CREAM);
        break;
      case 'sofa':
        box(o, '#4f9d8a', '#3b7a6b');
        R(x + 6, top + 4, w - 12, 14, '#6cc2ad'); R(x + w / 2 - 2, top + 18, 4, h - 18, INK);
        break;
      case 'bookshelf':
        box(o, '#6b4733', '#8a5a44');
        for (let row = 0; row < 3; row++) {
          const yy = y + h - z + 6 + row * 30;
          R(x + 4, yy, w - 8, 24, '#3f2a22');
          for (let b = 0; b < (w - 12) / 10; b++) R(x + 6 + b * 10, yy + 2 + (b % 3) * 2, 8, 22 - (b % 3) * 2, [RED, AMBER, GREEN, BLUE][(b + row) % 4]);
        }
        break;
      case 'beanbag':
        R(x - 2, y + h - z - 4, w + 4, z + 6, INK); R(x + 2, y + h - z, w - 4, z, '#e77aa8'); R(x + 10, y + h - z + 2, w - 24, 8, '#f7a1c4');
        R(x + 4, y + 4, w - 8, h - 10, '#e77aa8');
        break;
      case 'lamp':
        c.globalAlpha = 0.18; R(x - 50, y - 30, w + 100, h + 60, AMBER); c.globalAlpha = 1;
        R(x + w / 2 - 2, top + 20, 4, z - 6, INK); R(x + 2, top, w - 4, 22, INK); R(x + 5, top + 3, w - 10, 16, AMBER); R(x + 4, y + h - 6, w - 8, 6, INK);
        break;
      case 'island': case 'counter':
        box(o, '#f1ead8', '#b8664b');
        if (o.kind === 'island') { // the air fryer
          panel(x + w / 2 - 22, top - 26, 44, 34, '#3b3358', INK, 3);
          R(x + w / 2 - 14, top - 16, 28, 16, Math.floor(g.t * 4) % 2 ? AMBER : '#f0a830');
          if (g.people.some((n) => n.fam === 'fryer' && n.state !== 'done')) { c.globalAlpha = 0.5; D.cloud(x + w / 2 - 20, top - 60 - ((g.t * 20) % 16), 40, 24, '#ffd98a', g.t); c.globalAlpha = 1; }
        } else for (let k = x + 20; k < x + w - 20; k += 60) R(k, y + h - z + 10, 30, 4, INK);
        break;
      case 'fridge':
        box(o, '#e9efdf', '#d6dccb');
        R(x + w - 12, y + h - z + 12, 4, 20, INK); R(x + 2, y + h - z + 36, w - 4, 3, INK);
        break;
      case 'speaker': {
        box(o, '#3b3358', '#2a2148');
        const pump = Math.floor(g.t * 4) % 2 ? 2 : 0;
        R(x + w / 2 - 14 - pump, y + h - z + 10 - pump, 28 + pump * 2, 28 + pump * 2, INK); R(x + w / 2 - 6, y + h - z + 18, 12, 12, '#8e7cc9');
        R(x + w / 2 - 8, y + h - z + 50, 16, 16, INK);
        break;
      }
      case 'dj':
        box(o, '#2a2148', '#3b3358');
        for (let k = 0; k < 6; k++) R(x + 10 + k * 16, y + h - z + 10, 10, 6, Math.floor(g.t * 5 + k) % 3 ? '#5d4796' : [RED, AMBER, GREEN][k % 3]);
        R(x + 14, top + 10, 26, 26, INK); R(x + w - 40, top + 10, 26, 26, INK);
        break;
      case 'cardtable':
        box(o, '#3f9b63', '#8a5a44');
        R(x + 30, top + 18, 14, 20, CREAM); R(x + 56, top + 14, 16, 22, RED); R(x + 84, top + 20, 14, 20, CREAM);
        break;
      case 'shelf':
        box(o, '#8a5a44', '#6b4733');
        R(x + 10, y + h - z + 10, 30, 20, '#c98d52'); R(x + 50, y + h - z + 14, 26, 16, BLUE); R(x + 84, y + h - z + 8, 24, 22, GREEN);
        break;
      default: box(o, '#8a5a44', '#6b4733');
    }
  }

  // ── People ───────────────────────────────────────────────────
  function costume(n, t) {
    const o = { ...LOOK[n.fam] };
    if (n.fam === 'dance') o.shirt = DANCE_SHIRTS[n.i % 4];
    return o;
  }

  function sightCone(n, p) {
    const cfg = SD.tuning.npc[n.fam];
    const r = cfg.sight * (p.mode === 'sneak' ? SD.tuning.player.sneakSight : 1);
    c.globalAlpha = n.state === 'chase' ? 0.2 : n.state === 'notice' ? 0.28 : 0.12;
    c.fillStyle = n.state === 'idle' ? AMBER : RED;
    c.beginPath(); c.moveTo(n.x, n.y); c.arc(n.x, n.y, r, n.dir - cfg.cone, n.dir + cfg.cone); c.closePath(); c.fill();
    c.globalAlpha = 1;
  }

  function npc(n, g) {
    const o = costume(n, g.t), face = Math.cos(n.dir) >= 0 ? 1 : -1;
    const moving = Math.hypot(n.vx, n.vy) > 5;
    const done = n.state === 'done';
    const back = !done && Math.sin(n.dir) < -0.6;
    // Shadow
    c.globalAlpha = 0.3; R(n.x - 14, n.y - 3, 28, 7, INK); c.globalAlpha = 1;
    if (n.how === 'sit' && !moving && n.state !== 'chase') {
      D.seated(n.x, n.y + 2, { ...o, face, back, pose: done ? 'up' : n.state === 'notice' ? 'reach' : undefined }, 0.9, n.fam === 'cuddle' ? '#f7a1c4' : n.fam === 'drink' ? '#4d8fd1' : '#e77aa8');
    } else {
      const hop = n.fam === 'dance' && !done ? Math.abs(Math.sin(n.t * 9 + n.i)) * 8 : 0;
      person(n.x, n.y - hop, { ...o, face, back, walk: moving, t: n.t, scale: 0.9, pose: n.state === 'chase' ? 'reach' : done ? 'up' : n.fam === 'dance' && Math.floor(n.t * 3 + n.i) % 2 ? 'up' : undefined });
    }
    // What they carry
    const hx = n.x + face * 12, hy = n.y - 26;
    if (!done) {
      if (n.fam === 'drink') D.beer(hx, hy + 8, 0.5);
      if (n.fam === 'cards') { R(hx - 6, hy - 4, 8, 11, CREAM); R(hx, hy - 6, 8, 11, '#ffd0d0'); }
      if (n.fam === 'fryer') { R(hx - 7, hy, 14, 8, INK); R(hx - 5, hy - 6, 3, 8, AMBER); R(hx, hy - 7, 3, 8, AMBER); }
      if (n.fam === 'ai') { R(hx - 9, hy - 2, 18, 12, INK); R(hx - 7, hy, 14, 8, '#7cc6fe'); }
      if (n.fam === 'clock') { R(hx - 6, hy - 6, 12, 12, INK); R(hx - 4, hy - 4, 8, 8, CREAM); R(hx - 1, hy - 3, 2, 4, RED); }
      if (n.fam === 'cuddle') { R(hx - 9, hy - 4, 18, 12, INK); R(hx - 7, hy - 2, 14, 8, CREAM); }
    }
  }

  function overhead(n, g) {
    const y = n.y - 70;
    if (n.state === 'done') {
      // Happy: a heart if you stayed with them, a wave if you got away
      const hy = Math.round(y + 4 + Math.sin(g.t * 2 + n.i) * 3);
      if (g.lostTo.has(n.i)) { R(n.x - 8, hy, 6, 6, RED); R(n.x + 2, hy, 6, 6, RED); R(n.x - 8, hy + 4, 16, 6, RED); R(n.x - 4, hy + 10, 8, 4, RED); }
      else { R(n.x - 8, hy + 6, 4, 4, GREEN); R(n.x - 4, hy + 10, 4, 4, GREEN); R(n.x, hy + 6, 4, 4, GREEN); R(n.x + 4, hy + 2, 4, 4, GREEN); R(n.x + 8, hy - 2, 4, 4, GREEN); }
      return;
    }
    if (n.state === 'notice') text('!', n.x, y, 40, AMBER, { bold: true });
    if (n.state === 'chase') {
      text('!', n.x, y, 40, RED, { bold: true });
      const txt = C.events[n.fam];
      if (n.t - n.t0 < 1.6 && txt.invites) D.speech(txt.invites[(n.said + n.i) % txt.invites.length], n.x, y - 34, 220);
    }
    if (n.state === 'idle' && n.fam === 'drink' && Math.floor(n.t / 3 + n.i) % 4 === 0) D.speech(C.events.drink.call, n.x, y + 4, 80);
  }

  function playerSprite(g) {
    const p = g.player;
    if (g.state === 'exit') {
      const b = Wd.BED;
      person(b.x + 26, b.y - b.z + 40, { ...PLAYER, rot: -Math.PI / 2, scale: 0.9 });
      [0, 1, 2].forEach((k) => text('z', b.x + 60 + k * 14, b.y - b.z - 10 - k * 16 + Math.sin(g.t * 2 + k) * 4, 18 + k * 6, CREAM, { bold: true }));
      return;
    }
    const blink = g.grace > 0 && Math.floor(g.t * 10) % 2 === 0;
    c.globalAlpha = 0.3; R(p.x - 14, p.y - 3, 28, 7, INK); c.globalAlpha = blink ? 0.4 : 1;
    const crouch = p.mode === 'sneak' ? 0.82 : 0.9;
    person(p.x, p.y, { ...PLAYER, face: p.face, walk: p.moving, t: p.t * (p.mode === 'run' ? 1.2 : 1), scale: crouch, back: Math.sin(p.dir) < -0.7 && p.moving });
    c.globalAlpha = 1;
  }

  function hearingRing(g) {
    const p = g.player, r = Wd.hearing(p);
    if (!r || g.state !== 'run') return;
    const pulse = (g.t * (p.mode === 'run' ? 2.2 : 1.4)) % 1;
    c.strokeStyle = p.mode === 'run' ? RED : CREAM;
    c.lineWidth = 3;
    c.globalAlpha = 0.35 * (1 - pulse);
    c.beginPath(); c.ellipse(p.x, p.y, r * (0.5 + pulse * 0.5), r * (0.5 + pulse * 0.5) * 0.9, 0, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 1;
  }

  // ── HUD ──────────────────────────────────────────────────────
  function hud(g) {
    const p = g.player;
    panel(20, 16, 100, 40, INK, AMBER, 3);
    text(D.c && SD.render.clockText(g.minutes), 70, 37, 34, AMBER, { bold: true });
    if (g.state === 'title') return;
    // Movement mode and stamina
    const mode = p.tired ? 'tired' : p.mode;
    panel(20, 70, 100, 30, INK, INK, 3);
    text(C.modes[mode], 70, 80, 19, mode === 'run' || mode === 'tired' ? RED : mode === 'sneak' ? GREEN : CREAM, { bold: true, maxW: 96 });
    D.bar(26, 92, 88, 5, p.stamina, p.tired ? RED : AMBER);
    // Map: 3 × 2 rooms
    const mx = 20, my = 116, cw = 32, ch = 22;
    panel(mx, my, cw * 3 + 6, ch * 2 + 6, INK, INK, 3);
    for (const r of Wd.ROOMS) R(mx + 2 + r.col * (cw + 1), my + 2 + r.row * (ch + 1), cw - 1, ch - 1, r.id === p.inRoom ? '#5d4796' : '#3a2f5c');
    R(mx + 6, my + 5, 10, 6, AMBER);
    R(mx + 2 + (p.x / Wd.W) * (cw * 3) - 2, my + 2 + (p.y / Wd.H) * (ch * 2) - 2, 5, 5, CREAM);
    // Room name when you enter a room
    if (g.roomT < 1.8 && p.inRoom !== null) {
      c.globalAlpha = Math.min(1, (1.8 - g.roomT) * 2);
      text(C.rooms[p.inRoom], view.W / 2, 150, 44, CREAM, { bold: true });
      c.globalAlpha = 1;
    }
  }

  function drawWorld(g) {
    c = D.c;
    // On a phone held upright the scene is small, so zoom in a bit
    const Z = view.portrait ? 1.3 : 1;
    const W = view.W / Z, H = D.H / Z, p = g.player;
    const camX = W >= Wd.W + 60 ? (Wd.W - W) / 2 : clamp(p.x - W / 2, -150, Wd.W - W + 30);
    const camY = clamp(p.y - H / 2 + 20, -110, Wd.H - H + 30);
    R(0, 0, view.W, D.H, '#0d0a1c');
    c.save();
    c.scale(Z, Z);
    c.translate(-Math.round(camX), -Math.round(camY));
    const seen = (x, y, w, h) => x + w > camX - 80 && x < camX + W + 80 && y + h > camY - 120 && y < camY + H + 120;

    for (const r of Wd.ROOMS) floor(r, g.t);
    decor(g.t);
    for (const n of g.people) if (n.state !== 'done' && seen(n.x - 200, n.y - 200, 400, 400)) sightCone(n, p);
    hearingRing(g);
    for (const w of Wd.walls) if (seen(w.x, w.y, w.w, w.h)) wall(w);
    for (const d of Wd.doors) doorway(d);
    roomSigns(g);

    // Everything standing on the floor, back to front
    const things = [];
    for (const o of Wd.furniture) if (seen(o.x, o.y - o.z, o.w, o.h + o.z)) things.push({ y: o.y + o.h, draw: () => furniture(o, g) });
    for (const n of g.people) if (seen(n.x - 40, n.y - 80, 80, 90)) things.push({ y: n.y, draw: () => npc(n, g) });
    things.push({ y: g.state === 'exit' ? Wd.BED.y + Wd.BED.h + 1 : p.y, draw: () => playerSprite(g) });
    things.sort((a, b) => a.y - b.y).forEach((k) => k.draw());
    for (const n of g.people) if (seen(n.x - 120, n.y - 140, 240, 160)) overhead(n, g);
    c.restore();
    hud(g);
  }

  SD.drawWorld = drawWorld;
})();

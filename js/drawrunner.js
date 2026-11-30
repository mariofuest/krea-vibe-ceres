// Draws the run: a hallway in perspective, seen from behind the player.
// Distances are in metres. A point z metres in front of the camera,
// X metres to the side and Y metres high lands on the screen at
// x = centre + X * F / z, y = horizon + (camera height - Y) * F / z.
globalThis.SD = globalThis.SD || {};

(() => {
  const D = SD.draw, Rn = SD.runner, C = SD.content;
  const { R, text, panel, person, PLAYER, INK, CREAM, AMBER, GREEN, RED } = D;
  const view = D.view;
  const F = 420, CAM_H = 2.6, CAM_BACK = 5.6, WALL_H = 3.3, FAR = 95, SIDE = 40;
  const HALF = Rn.HALF, LW = Rn.LANE_W;

  // Colours per room (0 Schlafsaal … 5 Aufenthaltsraum)
  const LOOK_ROOM = [
    { floor: '#6b5a7a', line: '#5c4c6b', wall: '#4a4f7a', trim: '#3a3f63', deco: '#f5a3b5' },
    { floor: '#6e5440', line: '#5a4434', wall: '#1d2550', trim: '#151b3d', deco: '#fff3d6' },
    { floor: '#3f6670', line: '#355761', wall: '#3d6068', trim: '#2f4c54', deco: '#7cc6fe' },
    { floor: '#b9c2b0', line: '#a3ad9a', wall: '#738a7c', trim: '#5f7468', deco: '#ffc857' },
    { floor: '#3a2a66', line: '#30225a', wall: '#33245f', trim: '#281b4d', deco: '#c774e8' },
    { floor: '#8a5a44', line: '#764b38', wall: '#6b4a63', trim: '#54384f', deco: '#ffc857' },
  ];
  const FOG = '#0d0a1c';

  // What each kind of person wears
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

  // Obstacle colours: [main, darker side]
  const KIND = {
    bag: ['#d95d5d', '#a84343'], chair: ['#8a5a44', '#6b4733'], crate: ['#c98d52', '#9a6a3a'], speaker: ['#2a2148', '#1a1430'],
    beanbag: ['#e77aa8', '#b85a84'], plant: ['#5f9a5b', '#3f6e3c'], pillow: ['#fff3d6', '#d9cdb0'],
    garland: ['#ffc857', '#ff6b6b'], disco: ['#c5bfe0', '#7cc6fe'], pans: ['#9aa3ad', '#5f6873'], cable: ['#2a2148', '#ffc857'], laundry: ['#7cc6fe', '#f5a3b5'],
  };

  let c, cx, hz, camS, camX, swing;
  const hex = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  // Colours fade into the dark with distance
  const fog = (col, z) => {
    const k = Math.min(1, Math.max(0, (z - 20) / (FAR - 20))) * 0.85;
    return `rgb(${[0, 1, 2].map((i) => Math.round(hex(col, i) + (hex(FOG, i) - hex(col, i)) * k)).join()})`;
  };
  const sx = (X, z) => cx + (X - camX) * F / z + swing;
  const sy = (Y, z) => hz + (CAM_H - Y) * F / z;
  function quad(pts, col) {
    c.fillStyle = col;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
  }
  // A flat floor piece from X0 to X1, from depth z0 to z1
  const floorQuad = (X0, X1, z0, z1, col) => quad([[sx(X0, z0), sy(0, z0)], [sx(X1, z0), sy(0, z0)], [sx(X1, z1), sy(0, z1)], [sx(X0, z1), sy(0, z1)]], col);
  // A side wall piece at X, from depth z0 to z1, from height Y0 to Y1
  const sideQuad = (X, z0, z1, Y0, Y1, col) => quad([[sx(X, z0), sy(Y0, z0)], [sx(X, z1), sy(Y0, z1)], [sx(X, z1), sy(Y1, z1)], [sx(X, z0), sy(Y1, z0)]], col);
  // A flat face looking at you, at depth z
  const front = (X0, X1, Y0, Y1, z, col) => { c.fillStyle = col; c.fillRect(sx(X0, z), sy(Y1, z), (X1 - X0) * F / z, (Y1 - Y0) * F / z); };

  const lookAt = (track, s) => LOOK_ROOM[Rn.roomAt(track, s).id];

  // ── Hallway ──────────────────────────────────────────────────
  function hallway(g, endZ, tu) {
    const track = g.track;
    // Opening of the turn, as depths
    const o0 = tu ? tu.s - HALF - camS : Infinity, o1 = tu ? tu.s + HALF - camS : Infinity;
    const z0 = 0.9, band = 2;
    const first = Math.floor((camS + z0) / band) * band;
    // The far wall first, everything nearer covers it
    if (endZ < FAR) endWall(g, endZ, tu);
    const pieces = [];
    for (let s = first; s - camS < endZ; s += band) pieces.push([Math.max(z0, s - camS), Math.min(endZ, s + band - camS), s]);
    pieces.reverse();
    for (const [a, b, s] of pieces) {
      if (b <= a) continue;
      const L = lookAt(track, s + 0.1), stripe = Math.floor(s / band) % 2 === 0;
      const zm = (a + b) / 2;
      // Floor
      floorQuad(-HALF, HALF, a, b, fog(stripe ? L.floor : L.line, zm));
      // Walls, with an opening at the turn
      for (const side of [-1, 1]) {
        const open = tu && side === tu.dir && b > o0 && a < o1;
        if (open) {
          const a2 = Math.max(a, o0), b2 = Math.min(b, o1);
          floorQuad(side < 0 ? -HALF - SIDE : HALF, side < 0 ? -HALF : HALF + SIDE, a2, b2, fog(stripe ? L.floor : L.line, zm + 6));
          if (a < o0) sideQuad(side * HALF, a, o0, 0, WALL_H, fog(L.wall, zm));
          if (b > o1) sideQuad(side * HALF, o1, b, 0, WALL_H, fog(L.wall, zm));
          continue;
        }
        sideQuad(side * HALF, a, b, 0, WALL_H, fog(L.wall, zm));
        sideQuad(side * HALF, a, b, 0, 0.35, fog(L.trim, zm));
        // Doors and pictures on the wall every few metres
        const k = Math.floor(s / band);
        if (k % 7 === 3) sideQuad(side * HALF, a + 0.3, b - 0.3, 0, 2.2, fog(L.trim, zm));
        if (k % 9 === 6) sideQuad(side * HALF, a + 0.4, b - 0.4, 1.4, 2.3, fog(L.deco, zm));
      }
      // Lamps on the ceiling
      if (Math.floor(s / band) % 5 === 0) front(-0.5, 0.5, WALL_H - 0.08, WALL_H, a, fog('#fff3d6', a));
    }
  }

  // The wall at the end: with a big arrow at a turn, or your bed at the very end
  function endWall(g, z, tu) {
    const L = lookAt(g.track, camS + z - 0.5);
    const X0 = tu && tu.dir < 0 ? -HALF - SIDE : -HALF, X1 = tu && tu.dir > 0 ? HALF + SIDE : HALF;
    front(X0, X1, 0, WALL_H, z, fog(L.wall, z));
    front(X0, X1, 0, 0.35, z, fog(L.trim, z));
    const s = F / z;
    if (tu) {
      // Arrow pointing the way
      const ax = sx(tu.dir * 0.6, z), ay = sy(1.7, z), w = 1.1 * s, h = 0.5 * s;
      c.fillStyle = fog(AMBER, z);
      c.beginPath();
      c.moveTo(ax - tu.dir * w / 2, ay - h / 3); c.lineTo(ax + tu.dir * w / 6, ay - h / 3); c.lineTo(ax + tu.dir * w / 6, ay - h);
      c.lineTo(ax + tu.dir * w / 2, ay); c.lineTo(ax + tu.dir * w / 6, ay + h); c.lineTo(ax + tu.dir * w / 6, ay + h / 3); c.lineTo(ax - tu.dir * w / 2, ay + h / 3);
      c.closePath(); c.fill();
      if (tu.door && s > 6) text(C.rooms[Rn.ORDER[tu.room].id], sx(tu.dir * 0.6, z), sy(2.6, z), Math.min(60, 0.42 * s), fog(CREAM, z), { bold: true, maxW: 2.6 * s });
    } else {
      // The bed
      const bx = -1.2, Y = 0.6;
      front(bx, bx + 2.4, 0, Y, z - 1, fog('#8a5a44', z));
      front(bx, bx + 2.4, Y, Y + 0.25, z - 1, fog('#fff3d6', z));
      front(bx + 0.1, bx + 0.7, Y + 0.2, Y + 0.45, z - 1, fog('#ffffff', z));
      front(bx + 0.8, bx + 2.3, Y + 0.05, Y + 0.32, z - 1, fog('#8fb3ff', z));
      if (s > 5) text(C.bedSign, sx(0, z), sy(2.3, z), Math.min(64, 0.45 * s), fog(AMBER, z), { bold: true });
    }
  }

  // ── Things in the hallway ────────────────────────────────────
  function obstacle(o, z) {
    const [main, dark] = KIND[o.kind] || KIND.crate;
    const X0 = o.lane === null ? -HALF : o.lane * LW - LW * 0.45, X1 = o.lane === null ? HALF : o.lane * LW + LW * 0.45;
    if (o.type === 'low') {
      const h = o.kind === 'speaker' ? 0.75 : 0.6;
      // Top face, then front
      quad([[sx(X0, z), sy(h, z)], [sx(X1, z), sy(h, z)], [sx(X1, z + 0.6), sy(h, z + 0.6)], [sx(X0, z + 0.6), sy(h, z + 0.6)]], fog(dark, z));
      front(X0, X1, 0, h, z, fog(main, z));
      if (o.kind === 'crate' || o.kind === 'chair') front(X0 + 0.1, X1 - 0.1, h * 0.45, h * 0.55, z, fog(dark, z));
      if (o.kind === 'speaker') { const s = F / z; c.fillStyle = fog('#c774e8', z); c.beginPath(); c.arc(sx((X0 + X1) / 2, z), sy(h / 2, z), 0.22 * s, 0, 7); c.fill(); }
      return;
    }
    // High: hanging across the hallway at 1.15 to 1.75 m. Slide under it.
    const Y0 = 1.15, Y1 = 1.75;
    front(X0, X1, Y1 - 0.06, Y1, z, fog(INK, z));
    const n = Math.max(3, Math.round((X1 - X0) / 0.55));
    for (let k = 0; k < n; k++) {
      const a = X0 + (k / n) * (X1 - X0), b = X0 + ((k + 1) / n) * (X1 - X0);
      quad([[sx(a + 0.03, z), sy(Y1, z)], [sx(b - 0.03, z), sy(Y1, z)], [sx((a + b) / 2, z), sy(Y0, z)]], fog(k % 2 ? dark : main, z));
    }
    if (o.lane === null) { front(-HALF, -HALF + 0.12, 0, Y1, z, fog(INK, z)); front(HALF - 0.12, HALF, 0, Y1, z, fog(INK, z)); }
  }

  function npc(o, z, g) {
    const s = F / z, scale = (1.75 * s) / 60;
    const look = { ...LOOK[o.fam] };
    if (o.fam === 'dance') look.shirt = DANCE_SHIRTS[o.i % 4];
    const X = o.x * LW, x = sx(X, z), y = sy(0, z);
    c.globalAlpha = 0.3; c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, 0.4 * s, 0.1 * s, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    const face = X > camX ? -1 : 1;
    const hop = o.fam === 'dance' ? Math.abs(Math.sin(o.t * 9 + o.i)) * 0.15 * s : 0;
    const close = z < 14 && o.state !== 'passed';
    person(x, y - hop, { ...look, face, scale, walk: o.state === 'step', t: o.t, pose: o.state === 'done' ? 'up' : close ? 'reach' : o.fam === 'dance' && Math.floor(o.t * 3 + o.i) % 2 ? 'up' : undefined });
    if (o.state === 'step' && z < 20 && z > 3) text('!', x, y - 2.1 * s, Math.min(70, 0.5 * s), RED, { bold: true });
  }

  // You, seen from behind: pyjamas, nightcap and a pillow under your arm.
  // Drawn on a grid like the other people (15 cells high), feet at (x, y).
  function runnerBack(x, y, scale, t, o = {}) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(scale, scale);
    const r = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(a * 4, b * 4, w * 4, h * 4); };
    const P = PLAYER, CAP = '#5b7fe0', SKIN = '#e8b48c';
    const run = o.run ? Math.sin(t * 14) : 0, up = o.up;
    // Legs: one lifts while the other pushes off
    const l = Math.max(0, run) * 1.6, rr = Math.max(0, -run) * 1.6;
    r(-3, -4 - l, 2.5, 3, P.pants); r(-3, -1.5 - l, 2.5, 1.5, P.shoes);
    r(0.5, -4 - rr, 2.5, 3, P.pants); r(0.5, -1.5 - rr, 2.5, 1.5, P.shoes);
    // Body with stripes
    r(-3.5, -9.5, 7, 5.5, P.shirt);
    r(-3.5, -8.5, 7, 0.5, P.stripes); r(-3.5, -7, 7, 0.5, P.stripes); r(-3.5, -5.5, 7, 0.5, P.stripes);
    // Arms swing, or go up when jumping. The pillow is under the right arm.
    if (up) { r(-5.5, -14, 1.6, 5, P.shirt); r(-5.5, -15, 1.6, 1, SKIN); r(3.9, -14, 1.6, 5, P.shirt); r(3.9, -15, 1.6, 1, SKIN); }
    else {
      r(-5, -9.5 + run, 1.6, 4, P.shirt); r(-5, -5.5 + run, 1.6, 1, SKIN);
      r(3.4, -9.5 - run * 0.4, 1.6, 4, P.shirt); r(3.4, -5.5 - run * 0.4, 1.6, 1, SKIN);
      r(4.6, -9.2, 3, 4, CREAM); r(4.6, -9.2, 3, 0.6, '#d8c9a5');
    }
    // Head from behind, ears, nightcap with a floppy tip
    r(-3, -14.5, 6, 5, P.hair); r(-3.6, -12.5, 0.6, 1.4, SKIN); r(3, -12.5, 0.6, 1.4, SKIN);
    r(-3.2, -16, 6.4, 2, CAP); r(-3.2, -14.4, 6.4, 0.7, CREAM);
    r(-1.5, -17, 3.5, 1.2, CAP); r(1.5, -17.4, 2, 1.2, CAP); r(3.2, -17.2, 1.6, 1.6, CREAM);
    c.restore();
  }

  function playerSprite(g) {
    const p = g.player, z = CAM_BACK, s = F / z, scale = (1.7 * s) / 64;
    const x = sx(p.x * LW, z), y = sy(0, z), lift = p.y * s;
    c.globalAlpha = 0.35; c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, (0.45 - p.y * 0.1) * s, 0.12 * s, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    const blink = g.grace > 0 && Math.floor(g.t * 10) % 2 === 0;
    if (blink) c.globalAlpha = 0.45;
    // Sliding: flat and wide
    if (p.slide > 0) { c.save(); c.translate(x, y); c.scale(1.25, 0.45); runnerBack(0, 0, scale, p.t, {}); c.restore(); }
    else if (p.stumble > 0) {
      runnerBack(x, y, scale, p.t, { up: true });
      [0, 1, 2].forEach((k) => { const a = g.t * 6 + k * 2.1; text('*', x + Math.cos(a) * 0.4 * s, y - 2.1 * s + Math.sin(a) * 0.1 * s, 0.35 * s, AMBER, { bold: true }); });
    } else runnerBack(x, y - lift, scale, p.t, { run: p.v > 1 && p.y === 0, up: p.y > 0 });
    c.globalAlpha = 1;
  }

  // ── HUD ──────────────────────────────────────────────────────
  function hud(g) {
    panel(20, 16, 100, 40, INK, AMBER, 3);
    text(SD.render.clockText(g.minutes), 70, 37, 34, AMBER, { bold: true });
    if (g.state === 'title') return;
    // Rooms done so far, start on the left, bed on the right
    const rooms = g.track.rooms, k = rooms.indexOf(Rn.roomAt(g.track, g.player.s));
    const x0 = 20, y0 = 72, w = 16;
    panel(x0, y0, rooms.length * (w + 2) + 2, 14, INK, INK, 3);
    rooms.forEach((r, i) => R(x0 + 2 + i * (w + 2), y0 + 2, w, 10, i < k ? GREEN : i === k ? AMBER : '#3a2f5c'));
    const frac = (g.player.s - rooms[k].s0) / (rooms[k].s1 - rooms[k].s0);
    R(x0 + 2 + k * (w + 2) + frac * (w - 3), y0, 3, 14, CREAM);
    // Room name when you enter a room
    if (g.roomT < 1.8) {
      c.globalAlpha = Math.min(1, (1.8 - g.roomT) * 2);
      text(C.rooms[rooms[k].id], view.W / 2, 120, 48, CREAM, { bold: true });
      c.globalAlpha = 1;
    }
    // First turn: a hint
    const tu = Rn.nextTurn(g.track);
    if (tu && !g.turnedOnce && tu.s - g.player.s < 22 && g.player.stumble <= 0) {
      text(tu.dir < 0 ? C.runner.turnLeft : C.runner.turnRight, view.W / 2, 175, 34, AMBER, { bold: true, maxW: view.W - 260 });
    }
  }

  function drawRun(g) {
    c = D.c;
    const p = g.player;
    const Z = view.portrait ? 1.15 : 1;
    cx = view.W / 2; hz = 190;
    camS = p.s - CAM_BACK;
    camX = p.x * LW * 0.55;
    swing = p.swing * view.W * 0.9;
    R(0, 0, view.W, D.H, FOG);
    c.save();
    if (Z !== 1) { c.translate(cx, D.H); c.scale(Z, Z); c.translate(-cx, -D.H); }
    const track = g.track, tu = Rn.nextTurn(track);
    const endZ = Math.min(FAR, tu ? tu.s + HALF - camS : track.end + 1.5 - camS);
    hallway(g, endZ, tu);
    // Things from far to near, the player in between
    const list = [];
    for (const o of track.things) {
      const z = o.s - camS;
      if (z < 0.8 || z > endZ - 0.2 || o.state === 'hit') continue;
      // Things you already passed fade out, so they don't hide the way ahead
      const fade = z < CAM_BACK ? 0.35 : 1;
      list.push({ z, draw: () => { c.globalAlpha = fade; if (o.type === 'person') npc(o, z, g); else obstacle(o, z); c.globalAlpha = 1; } });
    }
    if (g.state !== 'exit') list.push({ z: CAM_BACK + 0.01, draw: () => playerSprite(g) });
    list.sort((a, b) => b.z - a.z).forEach((k) => k.draw());
    c.restore();
    hud(g);
  }

  SD.drawRun = drawRun;
})();

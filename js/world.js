// The top-down world: rooms, walls, furniture, people and the player.
// No drawing or DOM here, so tests/index.html can simulate it.
// Coordinates: x to the right, y downwards. Each room is 640 × 480.
// y of a person is where their feet are.
globalThis.SD = globalThis.SD || {};

(() => {
  const STEP = 1 / 120;
  const RW = 640, RH = 480, COLS = 3, ROWS = 2;
  const W = RW * COLS, H = RH * ROWS;
  const T = () => SD.tuning;

  // ── Walls with door gaps ─────────────────────────────────────
  // Horizontal walls are deep (their front face is visible from below).
  const walls = [];
  function wallH(y0, y1, x0, x1, gaps = []) {
    let x = x0;
    for (const [a, b] of gaps) { if (a > x) walls.push({ kind: 'h', x, y: y0, w: a - x, h: y1 - y0 }); x = b; }
    if (x1 > x) walls.push({ kind: 'h', x, y: y0, w: x1 - x, h: y1 - y0 });
  }
  function wallV(x0, x1, y0, y1, gaps = []) {
    let y = y0;
    for (const [a, b] of gaps) { if (a > y) walls.push({ kind: 'v', x: x0, y, w: x1 - x0, h: a - y }); y = b; }
    if (y1 > y) walls.push({ kind: 'v', x: x0, y, w: x1 - x0, h: y1 - y });
  }
  // Doors: [from, to] along the wall
  const DOORS = {
    mid: [[420, 530], [890, 1000], [1610, 1720]], // between the two rows, one per column
    v1: [[250, 360], [600, 710]], // x = 640, top row and bottom row
    v2: [[140, 250], [680, 790]], // x = 1280
  };
  wallH(0, 44, 0, W);
  wallH(470, 514, 0, W, DOORS.mid);
  wallH(940, H, 0, W);
  wallV(0, 20, 0, H);
  wallV(W - 20, W, 0, H);
  wallV(630, 650, 0, H, DOORS.v1);
  wallV(1270, 1290, 0, H, DOORS.v2);

  const doors = [
    ...DOORS.mid.map(([a, b]) => ({ x: a, y: 470, w: b - a, h: 44, dir: 'h' })),
    ...DOORS.v1.map(([a, b]) => ({ x: 630, y: a, w: 20, h: b - a, dir: 'v' })),
    ...DOORS.v2.map(([a, b]) => ({ x: 1270, y: a, w: 20, h: b - a, dir: 'v' })),
  ];

  // Rooms: id = row * 3 + column. Room 0 (top left) has the bed, room 5 (bottom right) is the start.
  const ROOMS = [0, 1, 2, 3, 4, 5].map((id) => {
    const col = id % COLS, row = Math.floor(id / COLS);
    return {
      id, col, row,
      x0: col * RW + (col === 0 ? 20 : 10), x1: (col + 1) * RW - (col === COLS - 1 ? 20 : 10),
      y0: row === 0 ? 44 : 514, y1: row === 0 ? 470 : 940,
    };
  });
  function roomAt(x, y) {
    return ROOMS.find((r) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) || null;
  }

  // ── Furniture (footprints on the floor; z = how tall it is drawn) ──
  const f = (kind, x, y, w, h, z = 30) => ({ kind, x, y, w, h, z });
  const furniture = [
    // 0 Schlafsaal
    f('goalbed', 40, 64, 130, 76, 26), f('bunk', 240, 60, 130, 76, 70), f('bunk', 40, 330, 130, 76, 70),
    f('locker', 560, 60, 50, 44, 80),
    // 1 Balkon
    f('telescope', 950, 52, 36, 30, 46), f('picnic', 900, 232, 140, 56, 28),
    f('plant', 664, 410, 44, 40, 50), f('plant', 1216, 410, 44, 40, 50), f('deckchair', 1150, 300, 70, 44, 20),
    // 2 Lounge
    f('sofa', 1650, 70, 160, 50, 44), f('bookshelf', 1320, 44, 110, 34, 96),
    f('beanbag', 1350, 390, 64, 44, 26), f('beanbag', 1790, 250, 64, 44, 26), f('lamp', 1840, 400, 30, 30, 80),
    // 3 Küche
    f('island', 220, 700, 180, 60, 44), f('counter', 40, 890, 560, 50, 44), f('counter', 20, 570, 50, 300, 44),
    f('fridge', 560, 820, 56, 56, 90),
    // 4 Tanzfläche
    f('speaker', 662, 860, 52, 52, 80), f('speaker', 1206, 528, 52, 52, 80), f('dj', 1150, 870, 110, 50, 40),
    // 5 Aufenthaltsraum
    f('cardtable', 1380, 560, 130, 60, 34), f('sofa', 1740, 590, 140, 50, 44), f('shelf', 1300, 880, 120, 50, 60),
  ];
  const solids = [...walls, ...furniture];
  const BED = furniture[0];

  // ── People ───────────────────────────────────────────────────
  // fam = which minigame they start. how: sit (stays, looks around),
  // wander (random spots in area), patrol (follows path), circle, dance.
  const UP = -Math.PI / 2, DOWN = Math.PI / 2, LEFT = Math.PI, RIGHT = 0;
  const PEOPLE = [
    // 5 Aufenthaltsraum: cards and Blood on the Clocktower
    { fam: 'cards', how: 'sit', x: 1366, y: 600, dir: RIGHT },
    { fam: 'cards', how: 'sit', x: 1526, y: 600, dir: LEFT },
    { fam: 'clock', how: 'circle', cx: 1530, cy: 800, r: 85, speed: 0.9 },
    { fam: 'clock', how: 'sit', x: 1500, y: 800, dir: RIGHT },
    { fam: 'cards', how: 'wander', area: [1540, 540, 1760, 720] },
    // 4 Tanzfläche
    { fam: 'dance', how: 'dance', area: [820, 640, 1120, 860] },
    { fam: 'dance', how: 'dance', area: [820, 640, 1120, 860] },
    { fam: 'dance', how: 'dance', area: [820, 640, 1120, 860] },
    { fam: 'drink', how: 'sit', x: 700, y: 572, dir: DOWN },
    { fam: 'drink', how: 'wander', area: [850, 540, 1180, 630] },
    // 3 Küche
    { fam: 'fryer', how: 'patrol', path: [[190, 668], [430, 668], [430, 800], [190, 800]] },
    { fam: 'fryer', how: 'sit', x: 330, y: 862, dir: UP },
    { fam: 'drink', how: 'wander', area: [380, 550, 600, 650] },
    { fam: 'fryer', how: 'wander', area: [100, 540, 600, 860] },
    // 2 Lounge
    { fam: 'ai', how: 'patrol', path: [[1340, 330], [1860, 330]] },
    { fam: 'ai', how: 'patrol', path: [[1560, 110], [1560, 440]] },
    { fam: 'talk', how: 'wander', area: [1320, 120, 1880, 440] },
    { fam: 'ai', how: 'wander', area: [1300, 100, 1520, 300] },
    // 1 Balkon
    { fam: 'drink', how: 'sit', x: 884, y: 262, dir: RIGHT },
    { fam: 'drink', how: 'sit', x: 1056, y: 262, dir: LEFT },
    { fam: 'stars', how: 'wander', area: [680, 70, 900, 130], look: UP },
    { fam: 'stars', how: 'wander', area: [1040, 70, 1250, 130], look: UP },
    { fam: 'drink', how: 'wander', area: [680, 320, 1240, 450] },
    // 0 Schlafsaal
    { fam: 'cuddle', how: 'sit', x: 300, y: 262, dir: RIGHT },
    { fam: 'cuddle', how: 'sit', x: 390, y: 270, dir: LEFT },
    { fam: 'talk', how: 'wander', area: [60, 170, 600, 300] },
    { fam: 'cuddle', how: 'wander', area: [430, 300, 610, 450] },
  ];

  const START = { x: 1820, y: 890 };

  // ── Movement with collisions ─────────────────────────────────
  const HW = 12, HH = 7; // half size of a person's footprint
  const hits = (o, s) => o.x - HW < s.x + s.w && o.x + HW > s.x && o.y - HH < s.y + s.h && o.y + HH > s.y;
  // assist: when you bump into a corner by less than this, you slide around it (helps with doors)
  function move(o, dx, dy, assist = 0) {
    let ax = 0, ay = 0;
    o.x += dx;
    for (const s of solids) {
      if (!hits(o, s)) continue;
      o.x = dx > 0 ? s.x - HW : s.x + s.w + HW;
      if (assist && Math.abs(dy) < Math.abs(dx)) {
        if (o.y + HH - s.y < assist) ay = -Math.abs(dx); else if (s.y + s.h - (o.y - HH) < assist) ay = Math.abs(dx);
      }
    }
    o.y += dy + ay;
    for (const s of solids) {
      if (!hits(o, s)) continue;
      o.y = dy + ay > 0 ? s.y - HH : s.y + s.h + HH;
      if (assist && Math.abs(dx) < Math.abs(dy)) {
        if (o.x + HW - s.x < assist) ax = -Math.abs(dy); else if (s.x + s.w - (o.x - HW) < assist) ax = Math.abs(dy);
      }
    }
    if (ax) { o.x += ax; for (const s of solids) if (hits(o, s)) o.x -= ax; }
  }
  function blocked(x, y) { return solids.some((s) => hits({ x, y }, s)); }

  const rnd = (a, b) => a + Math.random() * (b - a);
  const angleDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

  // ── Player ───────────────────────────────────────────────────
  function newPlayer() {
    return { x: START.x, y: START.y, vx: 0, vy: 0, dir: LEFT, face: -1, mode: 'walk', moving: false, stamina: 1, tired: false, room: 5, t: 0 };
  }

  // input: { x, y } from -1 to 1 (length up to 1), mode: 'sneak' | 'walk' | 'run'
  function stepPlayer(p, input, dt) {
    const P = T().player;
    const len = Math.min(1, Math.hypot(input.x, input.y));
    let mode = input.mode || 'walk';
    if (mode === 'run' && (p.tired || p.stamina <= 0)) mode = 'walk';
    const running = mode === 'run' && len > 0.1;
    p.stamina = running ? Math.max(0, p.stamina - dt / P.runTime) : Math.min(1, p.stamina + dt / P.restTime);
    if (p.stamina <= 0) p.tired = true;
    if (p.tired && p.stamina >= P.tiredUntil) p.tired = false;
    const speed = P[mode];
    const tx = len > 0.1 ? (input.x / Math.max(len, 1e-6)) * speed : 0, ty = len > 0.1 ? (input.y / Math.max(len, 1e-6)) * speed : 0;
    const k = Math.min(1, dt * P.accel);
    p.vx += (tx - p.vx) * k;
    p.vy += (ty - p.vy) * k;
    if (Math.abs(p.vx) < 1 && !tx) p.vx = 0;
    if (Math.abs(p.vy) < 1 && !ty) p.vy = 0;
    move(p, p.vx * dt, p.vy * dt, P.assist);
    p.moving = Math.hypot(p.vx, p.vy) > 20;
    p.mode = p.moving ? mode : 'still';
    if (len > 0.1) { p.dir = Math.atan2(input.y, input.x); if (Math.abs(input.x) > 0.2) p.face = input.x > 0 ? 1 : -1; }
    if (p.moving) p.t += dt * (mode === 'run' ? 1.4 : mode === 'sneak' ? 0.5 : 1);
    const r = roomAt(p.x, p.y);
    if (r) p.room = r.id;
    p.inRoom = r ? r.id : null;
  }
  const hearing = (p) => T().player.hear[p.mode] ?? 0;
  const atBed = (p) => p.x > BED.x - 22 && p.x < BED.x + BED.w + 22 && p.y > BED.y - 10 && p.y < BED.y + BED.h + 26;

  // ── People ───────────────────────────────────────────────────
  function newPeople() {
    return PEOPLE.map((d, i) => {
      const n = { ...d, i, state: 'idle', t: 0, cool: 0, wait: rnd(0, 1.5), phase: rnd(0, 6), vx: 0, vy: 0, said: 0 };
      if (d.how === 'circle') { n.a = rnd(0, 6.28); n.x = d.cx + d.r * Math.cos(n.a); n.y = d.cy + d.r * Math.sin(n.a); }
      if (d.how === 'patrol') { n.pi = 1; [n.x, n.y] = d.path[0]; }
      if (d.how === 'wander' || d.how === 'dance') {
        do { n.x = rnd(d.area[0], d.area[2]); n.y = rnd(d.area[1], d.area[3]); } while (blocked(n.x, n.y));
      }
      n.home = { x: n.x, y: n.y };
      n.base = d.dir ?? d.look ?? 0;
      n.dir = n.base;
      n.room = roomAt(n.x, n.y).id;
      return n;
    });
  }

  // Walks towards (x, y). Returns true when there.
  function walkTo(n, x, y, speed, dt) {
    const r = ROOMS[n.room];
    x = Math.max(r.x0 + 14, Math.min(r.x1 - 14, x));
    y = Math.max(r.y0 + 10, Math.min(r.y1 - 8, y));
    const dx = x - n.x, dy = y - n.y, d = Math.hypot(dx, dy);
    if (d < 3) { n.vx = n.vy = 0; return true; }
    const s = Math.min(speed * dt, d);
    const ox = n.x, oy = n.y;
    move(n, (dx / d) * s, (dy / d) * s);
    n.vx = (n.x - ox) / dt; n.vy = (n.y - oy) / dt;
    if (Math.hypot(n.vx, n.vy) > 5) n.dir = Math.atan2(n.vy, n.vx);
    n.stuck = Math.hypot(n.x - ox, n.y - oy) < s * 0.3 ? (n.stuck || 0) + dt : 0;
    return false;
  }

  function idle(n, dt) {
    const cfg = T().npc[n.fam];
    if (n.how === 'sit') {
      if (walkTo(n, n.home.x, n.home.y, cfg.walk, dt)) n.dir = n.base + 0.8 * Math.sin(n.t * 0.7 + n.phase);
    } else if (n.how === 'circle') {
      n.a += (n.speed * dt * cfg.walk) / n.r;
      walkTo(n, n.cx + n.r * Math.cos(n.a), n.cy + n.r * Math.sin(n.a), cfg.walk * 1.4, dt);
    } else if (n.how === 'patrol') {
      const [x, y] = n.path[n.pi];
      if (walkTo(n, x, y, cfg.walk, dt)) n.pi = (n.pi + 1) % n.path.length;
    } else {
      // wander and dance: walk to a random spot, wait, repeat
      if (n.wait > 0) {
        n.wait -= dt;
        if (n.look !== undefined) n.dir = n.look + 0.5 * Math.sin(n.t * 0.9 + n.phase);
        else if (n.how === 'dance') n.dir += dt * 6;
        return;
      }
      if (!n.goal || n.stuck > 0.5) {
        const a = n.area;
        n.goal = { x: rnd(a[0], a[2]), y: rnd(a[1], a[3]) };
        n.stuck = 0;
      }
      const speed = n.how === 'dance' ? cfg.walk * (1.2 + Math.sin(n.t * 3 + n.phase) * 0.6) : cfg.walk;
      if (walkTo(n, n.goal.x, n.goal.y, speed, dt)) {
        n.goal = null;
        n.wait = n.how === 'dance' ? rnd(0.05, 0.5) : rnd(0.6, 2.2);
      }
    }
  }

  // ctx: { player, safe }. Returns 'escaped' when someone gives up chasing you.
  function stepPerson(n, ctx, dt) {
    if (n.state === 'done') { n.vx = n.vy = 0; return null; }
    const cfg = T().npc[n.fam], P = T().player, p = ctx.player;
    n.t += dt;
    n.cool = Math.max(0, n.cool - dt);
    const dx = p.x - n.x, dy = p.y - n.y, d = Math.hypot(dx, dy);
    const same = p.inRoom === n.room;
    const sight = cfg.sight * (p.mode === 'sneak' ? P.sneakSight : 1);
    const notices = !ctx.safe && same && (d < hearing(p) * cfg.ears || (d < sight && angleDiff(Math.atan2(dy, dx), n.dir) < cfg.cone));
    let out = null;
    if (n.state === 'idle') {
      idle(n, dt);
      if (notices && n.cool <= 0) { n.state = 'notice'; n.t0 = n.t; n.dir = Math.atan2(dy, dx); n.vx = n.vy = 0; }
    } else if (n.state === 'notice') {
      n.dir = Math.atan2(dy, dx);
      if (n.t - n.t0 > cfg.react) { n.state = 'chase'; n.t0 = n.t; n.said++; }
    } else if (n.state === 'chase') {
      walkTo(n, p.x, p.y, cfg.chase, dt);
      if (ctx.safe || !same || d > cfg.sight * 1.7 || n.t - n.t0 > cfg.chaseTime) {
        n.state = 'idle'; n.cool = cfg.cool; n.goal = null;
        if (n.how === 'patrol') n.pi = nearest(n.path, n);
        out = ctx.safe ? null : 'escaped';
      }
    }
    return out;
  }
  function nearest(path, n) {
    let best = 0;
    path.forEach(([x, y], i) => { if (Math.hypot(x - n.x, y - n.y) < Math.hypot(path[best][0] - n.x, path[best][1] - n.y)) best = i; });
    return best;
  }

  // The person who touches the player, or null
  function caughtBy(p, people, safe) {
    if (safe) return null;
    for (const n of people) {
      if (n.state === 'done' || n.room !== p.inRoom) continue;
      if (Math.abs(p.x - n.x) < T().player.touchX && Math.abs(p.y - n.y) < T().player.touchY) return n;
    }
    return null;
  }

  SD.world = {
    STEP, RW, RH, COLS, ROWS, W, H, ROOMS, walls, doors, furniture, solids, BED, PEOPLE, START,
    roomAt, newPlayer, stepPlayer, newPeople, stepPerson, caughtBy, hearing, atBed, blocked, move,
  };
})();

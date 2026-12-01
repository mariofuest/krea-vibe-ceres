// Level layout, hazards and player physics. No drawing or DOM here, so
// tests/index.html can simulate it. Heights are measured upwards from GROUND.
globalThis.SD = globalThis.SD || {};

(() => {
  const GROUND = 430;
  const STEP = 1 / 120;
  const PHYS = {
    speed: 280, stickySpeed: 115, accel: 2600, airAccel: 1900,
    jump: 720, gravity: 1900, cut: 0.45, coyote: 0.09, buffer: 0.13,
  };
  const START_X = 120;
  // Front door and end of the level in the full level. Both move left when a room is removed (see setOrder).
  const FULL_DOOR = 17300, FULL_END = 17600;
  let doorX = FULL_DOOR, endX = FULL_END;
  // Where each room starts in the standard order. All positions in this file
  // use that order; setOrder() below moves whole rooms around.
  const ROOM_STARTS = [0, 3000, 5800, 8700, 11600, 13600, 16200];
  const EXIT = ROOM_STARTS.length - 1; // always last
  const KITCHEN_ROOM = 5;
  // The rooms from left to right. id = position in the standard order.
  const ROOMS = ROOM_STARTS.map((x0, id) => ({ id, x0, x1: ROOM_STARTS[id + 1] ?? FULL_END }));

  const box = (kind, x, w, h, extra) => ({ kind, x, y: GROUND - h, w, h, ...extra });

  const solids = [
    box('backpack', 720, 54, 44),
    box('sofa', 1380, 180, 62),
    box('gametable', 2072, 116, 56),
    box('backpack', 2640, 54, 44),

    box('speaker', 3300, 74, 92),
    box('speaker', 3560, 74, 60),
    box('speaker', 5400, 74, 92),

    box('beanbag', 6060, 92, 46),
    box('bookshelf', 6300, 110, 96),
    box('beanbag', 8050, 92, 46),
    box('bookshelf', 8310, 110, 96),

    box('crate', 9000, 66, 60),
    box('crate', 9066, 66, 100),
    box('crate', 9132, 66, 60),
    box('crate', 11080, 66, 60),

    box('beanbag', 11850, 92, 46),
    box('bookshelf', 12590, 120, 96),
    box('beanbag', 13300, 92, 46),

    box('crate', 13950, 66, 60),
    box('counter', 14500, 170, 70),
    box('counter', 14820, 170, 110),
    box('counter', 15140, 170, 70),
    box('counter', 15470, 170, 70),

    box('shoerack', 16480, 120, 50),
    box('suitcase', 16840, 60, 76),
  ];

  // Sticky floor patches: harmless but slow. A full-speed jump covers about
  // 210, so keep them narrower than that.
  const puddles = [
    { x: 1010, w: 180 }, { x: 5130, w: 180 }, { x: 7810, w: 180 },
    { x: 9360, w: 180 }, { x: 11270, w: 185 }, { x: 16630, w: 175 },
  ];

  const mod = (a, n) => ((a % n) + n) % n;

  // ── Hazards. Each is a pure function of time t. ──────────────
  const ROUND = { x0: 1950, x1: 2310, play: 1.45, warn: 0.55, look: 1.15 };
  function roundPhase(t) {
    const p = mod(t, ROUND.play + ROUND.warn + ROUND.look);
    return p < ROUND.play ? 'play' : p < ROUND.play + ROUND.warn ? 'warn' : 'look';
  }

  const DANCERS = [
    { kind: 'breaker', x: 3980, amp: 120, w: 70, h: 44, speed: 1.5, phase: 0 },
    { kind: 'leaper', x: 4340, w: 44, h: 96, lift: 165, period: 1.8, phase: 0 },
    { kind: 'breaker', x: 4660, amp: 120, w: 70, h: 44, speed: 1.9, phase: 1 },
    { kind: 'leaper', x: 4980, w: 44, h: 96, lift: 165, period: 1.6, phase: 0.6 },
  ];

  const DOOM = { x0: 6700, x1: 7700, loop: 960, n: 3, v: 110, w: 90, h: 48 };
  // People sitting around offer you a beer. low: they hold it out near the
  // floor (jump over it). Otherwise they stand up in your way (wait, or make a big jump).
  const BEER = { x0: 9700, x1: 10700, rest: 1.2, warn: 0.5, offer: 1.3, sitters: [
    { x: 9840, low: true, phase: 0 }, { x: 10040, low: false, phase: 1.1 },
    { x: 10240, low: true, phase: 2.3 }, { x: 10430, low: false, phase: 0.5 },
    { x: 10620, low: true, phase: 1.8 },
  ] };
  function beerPhase(s, t) {
    const p = mod(t + s.phase, BEER.rest + BEER.warn + BEER.offer);
    return p < BEER.rest ? 'rest' : p < BEER.rest + BEER.warn ? 'warn' : 'offer';
  }
  // Someone paces the room. The top of the bookshelf is out of their sight.
  const TALK = { x0: 12080, x1: 13140, from: 12260, to: 12960, speed: 180, sight: 150, sightH: 84, w: 36, h: 64 };
  function talker(t) {
    const range = TALK.to - TALK.from;
    const d = mod(t * TALK.speed, 2 * range);
    return d < range ? { x: TALK.from + d, face: 1 } : { x: TALK.to - (d - range), face: -1 };
  }
  const KITCHEN = { x0: 14500, x1: 15640, gaps: [
    { x: 14670, w: 150, phase: 0 }, { x: 14990, w: 150, phase: 1.2 }, { x: 15310, w: 160, phase: 2.3 },
  ] };

  const events = [
    {
      id: 'clock', x0: ROUND.x0, x1: ROUND.x1,
      hazards: (t) => roundPhase(t) === 'look'
        ? [{ kind: 'gaze', x: ROUND.x0, y: GROUND - 310, w: ROUND.x1 - ROUND.x0, h: 310 }] : [],
    },
    {
      id: 'dance', x0: 3860, x1: 5010,
      hazards: (t) => DANCERS.map((d) => {
        if (d.kind === 'breaker') {
          const cx = d.x + d.amp * Math.sin(t * d.speed + d.phase);
          return { kind: 'breaker', x: cx - d.w / 2, y: GROUND - d.h, w: d.w, h: d.h };
        }
        const lift = d.lift * Math.abs(Math.sin((Math.PI * t) / d.period + d.phase));
        return { kind: 'leaper', x: d.x - d.w / 2, y: GROUND - d.h - lift, w: d.w, h: d.h, lift };
      }),
    },
    {
      id: 'ai', x0: DOOM.x0, x1: DOOM.x1,
      hazards: (t) => {
        const out = [];
        for (let k = 0; k < DOOM.n; k++) {
          const d = mod(t * DOOM.v + (k * DOOM.loop) / DOOM.n, DOOM.loop);
          const low = k % 2 === 0;
          const bottom = (low ? 4 : 76) + 4 * Math.sin(t * 2 + k);
          out.push({
            kind: 'bubble', k, low, x: DOOM.x1 - 60 - d - DOOM.w / 2, y: GROUND - bottom - DOOM.h,
            w: DOOM.w, h: DOOM.h,
            word: k + DOOM.n * Math.floor((t * DOOM.v) / DOOM.loop + k / DOOM.n), // new text on every pass
            fade: Math.min(1, d / 60, (DOOM.loop - d) / 60),
            harmless: d < 45 || d > DOOM.loop - 45,
          });
        }
        return out;
      },
    },
    {
      id: 'drink', x0: BEER.x0, x1: BEER.x1,
      hazards: (t) => BEER.sitters.filter((s) => beerPhase(s, t) === 'offer').map((s) => {
        const w = s.low ? 50 : 56, h = s.low ? 48 : 96;
        return { kind: 'beer', low: s.low, x: s.x - w / 2, y: GROUND - h, w, h };
      }),
    },
    {
      id: 'talk', x0: TALK.x0, x1: TALK.x1,
      hazards: (t) => {
        const { x, face } = talker(t);
        const half = TALK.w / 2;
        return [
          { kind: 'talker', face, x: x - half, y: GROUND - TALK.h, w: TALK.w, h: TALK.h },
          { kind: 'sight', face, x: face > 0 ? x + half : x - half - TALK.sight, y: GROUND - TALK.sightH, w: TALK.sight, h: TALK.sightH },
        ];
      },
    },
    {
      id: 'fryer', x0: KITCHEN.x0, x1: KITCHEN.x1,
      hazards: (t) => KITCHEN.gaps.flatMap((g) => {
        const out = [{ kind: 'aroma', x: g.x + 4, y: GROUND - 34, w: g.w - 8, h: 34 }];
        const s = Math.sin((2 * Math.PI * t) / 2.8 + g.phase);
        if (s > 0) {
          const top = 34 + 215 * s;
          out.push({ kind: 'cloud', x: g.x + g.w / 2 - 34, y: GROUND - top, w: 68, h: Math.min(62, top) });
        }
        return out;
      }),
    },
  ];

  // ── Player ───────────────────────────────────────────────────
  function newPlayer() {
    // x = left edge, y = feet
    return { x: START_X, y: GROUND, w: 34, h: 60, vx: 0, vy: 0, ground: true, coyote: 0, buffer: 0, face: 1, jumping: false };
  }

  const overlap = (ax, ay, aw, ah, b) => ax < b.x + b.w && ax + aw > b.x && ay < b.y + b.h && ay + ah > b.y;

  function inPuddle(p) {
    if (!p.ground || p.y < GROUND) return false;
    const cx = p.x + p.w / 2;
    return puddles.some((q) => cx > q.x && cx < q.x + q.w);
  }

  // input: { left, right, jump (held), jumpPressed (this step only) }
  function stepPlayer(p, input, dt) {
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const target = dir * (inPuddle(p) ? PHYS.stickySpeed : PHYS.speed);
    const a = (p.ground ? PHYS.accel : PHYS.airAccel) * dt;
    p.vx += Math.max(-a, Math.min(a, target - p.vx));
    if (dir) p.face = dir;

    p.buffer = input.jumpPressed ? PHYS.buffer : Math.max(0, p.buffer - dt);
    p.coyote = p.ground ? PHYS.coyote : Math.max(0, p.coyote - dt);
    let jumped = false;
    if (p.buffer > 0 && p.coyote > 0) {
      p.vy = -PHYS.jump;
      p.buffer = p.coyote = 0;
      p.ground = false;
      p.jumping = jumped = true;
    }
    // Let go early for a shorter jump
    if (p.jumping && !input.jump && p.vy < 0) { p.vy *= PHYS.cut; p.jumping = false; }
    if (p.vy >= 0) p.jumping = false;

    // Horizontal move
    p.x += p.vx * dt;
    for (const s of blocks) {
      if (overlap(p.x, p.y - p.h, p.w, p.h, s)) {
        if (p.vx > 0) p.x = s.x - p.w;
        else if (p.vx < 0) p.x = s.x + s.w;
        p.vx = 0;
      }
    }
    if (p.x < 0) { p.x = 0; p.vx = 0; }

    // Vertical move
    p.vy = Math.min(1100, p.vy + PHYS.gravity * dt);
    p.y += p.vy * dt;
    p.ground = false;
    for (const s of blocks) {
      if (overlap(p.x, p.y - p.h, p.w, p.h, s)) {
        if (p.vy > 0) { p.y = s.y; p.ground = true; } else p.y = s.y + s.h + p.h;
        p.vy = 0;
      }
    }
    if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; p.ground = true; }
    return jumped;
  }

  // Returns the event the player is caught in, or null. The hitbox is a bit
  // smaller than the sprite, so close calls go the player's way.
  function caughtBy(p, t, cleared, inset = 5) {
    for (const e of events) {
      if (cleared.has(e.id) || p.x + p.w < e.x0 - 20 || p.x > e.x1 + 20) continue;
      for (const h of e.hazards(t)) {
        if (!h.harmless && overlap(p.x + inset, p.y - p.h + inset, p.w - 2 * inset, p.h - 2 * inset, h)) return e;
      }
    }
    return null;
  }

  // Each event can be shifted in time: its hazards then run ahead by e.off seconds.
  for (const e of events) {
    const hz = e.hazards;
    e.off = 0;
    e.hazards = (t) => hz(t + e.off);
  }

  // ---- Room order and room versions ----
  // Remember the standard position of everything that moves with its room.
  // group: 'event' if it belongs to the room's event (moves with it), else 'loose'.
  const movable = [];
  const eventIn = (room) => events.find((e) => e.x0 >= ROOM_STARTS[room] && e.x1 <= (ROOM_STARTS[room + 1] ?? FULL_END));
  function track(obj, ...keys) {
    const x = obj[keys[0]];
    const room = ROOM_STARTS.filter((r) => r <= x).length - 1;
    const e = eventIn(room);
    const end = obj.w !== undefined ? x + obj.w : obj.x1 ?? x;
    const group = obj.id || (e && x >= e.x0 && end <= e.x1) ? 'event' : 'loose';
    for (const key of keys) movable.push({ obj, key, base: obj[key], room, group });
  }
  for (const o of [...solids, ...puddles, ...DANCERS, ...BEER.sitters, ...KITCHEN.gaps]) track(o, 'x');
  for (const o of [ROUND, DOOM, BEER, KITCHEN, ...events]) track(o, 'x0', 'x1');
  track(TALK, 'x0', 'x1', 'from', 'to');

  // Rules for the room order: which places (0 = first) a room may take.
  // Rooms not listed can go anywhere. The exit is always last.
  // 0 Aufenthaltsraum, 1 Tanzfläche, 2 Lounge, 3 Sitzecke, 4 Besinnungsraum, 5 Küche
  const PLACES = {
    0: [0, 1],    // the evening starts in the Aufenthaltsraum
    4: [2, 3, 4, 5], // the Besinnungsraum comes later
    5: [4, 5],    // the air fryer is a midnight thing
  };
  const orders = [];
  (function build(order) {
    if (order.length === EXIT) { orders.push(order); return; }
    for (let id = 0; id < EXIT; id++) {
      if (order.includes(id) || (PLACES[id] && !PLACES[id].includes(order.length))) continue;
      build([...order, id]);
    }
  })([]);

  // Room versions: every room has 3, with the same length. ev = how far the
  // room's event moves, loose = how far the other furniture and puddles move,
  // off = seconds the event's people are ahead in their routine.
  // The look of each version is in js/drawlevel.js.
  const VERSIONS = [
    [{ ev: 0, loose: 0, off: 0 }, { ev: 140, loose: -90, off: 0.7 }, { ev: -150, loose: 70, off: 1.6 }], // Aufenthaltsraum
    [{ ev: 0, loose: 0, off: 0 }, { ev: 100, loose: 60, off: 0.9 }, { ev: -120, loose: 0, off: 0.4 }],   // Tanzfläche
    [{ ev: 0, loose: 0, off: 0 }, { ev: -120, loose: 60, off: 3 }, { ev: 100, loose: 80, off: 5.5 }],    // Lounge
    [{ ev: 0, loose: 0, off: 0 }, { ev: 150, loose: 30, off: 1.3 }, { ev: -160, loose: -90, off: 2.2 }], // Sitzecke
    [{ ev: 0, loose: 0, off: 0 }, { ev: 90, loose: 5, off: 2.1 }, { ev: -100, loose: -40, off: 4.3 }],   // Besinnungsraum
    [{ ev: 0, loose: 0, off: 0 }, { ev: 140, loose: -100, off: 0.9 }, { ev: -160, loose: 0, off: 1.9 }], // Küche
    [{ ev: 0, loose: 0, off: 0 }, { ev: 0, loose: -60, off: 0 }, { ev: 0, loose: 70, off: 0 }],         // Ausgang
  ];


  // order: room ids from left to right, without the exit. versions: version per room id (0 to 2).
  // A room that isn't in the order is removed: its things are parked far away, where nobody gets.
  const PARKED = -100000;
  let nowVersions = [0, 0, 0, 0, 0, 0, 0];
  function setOrder(order, versions = [0, 0, 0, 0, 0, 0, 0]) {
    const start = ROOM_STARTS.map((x0) => PARKED + x0);
    let x = 0;
    nowVersions = versions;
    ROOMS.length = 0;
    for (const id of [...order, EXIT]) {
      const width = (ROOM_STARTS[id + 1] ?? FULL_END) - ROOM_STARTS[id];
      start[id] = x;
      ROOMS.push({ id, x0: x, x1: x + width, version: versions[id] });
      x += width;
    }
    endX = x;
    doorX = x - (FULL_END - FULL_DOOR);
    for (const m of movable) {
      const v = VERSIONS[m.room][versions[m.room]];
      m.obj[m.key] = m.base - ROOM_STARTS[m.room] + start[m.room] + v[m.group === 'event' ? 'ev' : 'loose'];
    }
    events.forEach((e, k) => { e.off = VERSIONS[k][versions[k]].off; });
  }

  // A new order (never the same twice in a row), a random version of every room, and a new fork
  let lastOrder = '';
  function shuffleRooms() {
    const choices = orders.filter((o) => o.join() !== lastOrder);
    const order = choices[Math.floor(Math.random() * choices.length)];
    lastOrder = order.join();
    setOrder(order, VERSIONS.map((v) => Math.floor(Math.random() * v.length)));
    makeFork();
  }

  // Takes the room with this event out of the level. Everything after it moves left,
  // everything before it (and the fork, which is always before it) stays where it is.
  const inLevel = (id) => ROOMS.some((room) => events[room.id]?.id === id);
  function removeRoom(id) {
    if (!inLevel(id)) return;
    setOrder(ROOMS.map((room) => room.id).filter((r) => r !== EXIT && events[r].id !== id), nowVersions);
  }

  // ---- The fork: in one doorway there are two small rooms, one above the other. ----
  // Walk through the lower room: its minigame. Jump up onto the floor between them and
  // walk through the upper room: its minigame. Someone waits in the middle of each.
  // FORK: half width, height of the upper floor's top, of its bottom, and of the upper ceiling.
  // Furniture keeps 200 away from doorways, so 130 leaves 70 free on both sides: room to land and walk in.
  const FORK = { half: 130, floor: 80, under: 68, ceiling: 186 };
  // Both sides have the minigame of a room still ahead. The one you pick is removed from the level
  // (removeRoom), so you never get a minigame twice and never walk through a room that's already done.
  const FORK_JUMP = 50;  // feet this high above the floor (or more) when you pass the middle = upper room
  const FORK_DOORS = [1, 2, 3, 4]; // not before the first room, and there have to be two rooms after it
  const forks = []; // always exactly one in a game
  const blocks = [...solids]; // everything you bump into: furniture and the fork's floors
  function makeFork(door = FORK_DOORS[Math.floor(Math.random() * FORK_DOORS.length)]) {
    const ahead = ROOMS.slice(door).filter((room) => room.id !== EXIT).map((room) => events[room.id].id);
    const [low, high] = ahead.sort(() => Math.random() - 0.5);
    forks.length = 0;
    forks.push({ x: ROOMS[door].x0, low, high, done: false });
    // Floor between the rooms, and above the upper room a wall up to the top of the screen,
    // so nobody gets over it (not even jumping off a bookshelf)
    blocks.length = 0;
    blocks.push(...solids);
    for (const f of forks) {
      blocks.push({ kind: 'forkfloor', x: f.x - FORK.half, y: GROUND - FORK.floor, w: FORK.half * 2, h: FORK.floor - FORK.under });
      blocks.push({ kind: 'forkceiling', x: f.x - FORK.half, y: -1000, w: FORK.half * 2, h: GROUND - FORK.ceiling + 1000 });
    }
  }
  // Which side you pass a fork on, from where your feet are
  const forkSide = (p) => (GROUND - p.y >= FORK_JUMP ? 'high' : 'low');
  // The fork your middle crossed during the last step (from x0 to x1), if any
  function forkCrossed(p, x0, x1) {
    return forks.find((f) => !f.done && x0 + p.w / 2 < f.x && x1 + p.w / 2 >= f.x) || null;
  }

  SD.level = {
    GROUND, STEP, PHYS, START_X, get DOOR_X() { return doorX; }, get END_X() { return endX; }, ROOMS, ROUND, DANCERS, DOOM, BEER, TALK, KITCHEN, talker, beerPhase,
    solids, puddles, events, orders, PLACES, VERSIONS, setOrder, shuffleRooms, inLevel, removeRoom, forks, FORK_DOORS, makeFork, forkSide, forkCrossed, FORK_JUMP, FORK, blocks, newPlayer, stepPlayer, caughtBy, roundPhase, mod,
  };
})();

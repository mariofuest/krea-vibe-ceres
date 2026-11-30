// The run: one long hallway through all 6 rooms, seen from behind the player.
// No drawing or DOM here, so tests/index.html can simulate it.
// s = metres along the track, lane = -1 (left), 0 (middle), 1 (right).
// At every turn the hallway ends in a wall: swipe left or right in time.
globalThis.SD = globalThis.SD || {};

(() => {
  const STEP = 1 / 120;
  const T = () => SD.tuning.runner;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  const LANE_W = 1.7;  // metres between lanes
  const HALF = 2.6;    // half the hallway width

  // Rooms in running order (ids match SD.content.rooms) and who stands around in each
  const ORDER = [
    { id: 5, fams: ['cards', 'clock'], low: ['bag', 'chair'], high: ['garland'] },
    { id: 4, fams: ['dance', 'drink'], low: ['crate', 'speaker'], high: ['disco'] },
    { id: 3, fams: ['fryer', 'drink'], low: ['crate', 'chair'], high: ['pans'] },
    { id: 2, fams: ['ai', 'talk'], low: ['beanbag', 'bag'], high: ['cable'] },
    { id: 1, fams: ['stars', 'drink'], low: ['plant', 'crate'], high: ['laundry'] },
    { id: 0, fams: ['cuddle', 'talk'], low: ['bag', 'pillow'], high: ['laundry'] },
  ];

  // Builds a fresh track. Every room: a turn in the middle and a turn at the door.
  // things: people (start a minigame), low (jump), high (slide).
  function newTrack() {
    const t = T(), L = t.roomLength;
    const turns = [], rooms = [], things = [];
    let s = 0;
    ORDER.forEach((r, k) => {
      rooms.push({ ...r, s0: s, s1: s + L });
      turns.push({ s: s + L / 2, dir: pickOne([-1, 1]), room: k, done: false });
      if (k < ORDER.length - 1) turns.push({ s: s + L, dir: pickOne([-1, 1]), room: k + 1, door: true, done: false });
      s += L;
    });
    const end = s;
    const nearTurn = (x) => turns.some((tu) => x > tu.s - t.clearBefore && x < tu.s + t.clearAfter);
    // Rows of things, a bit denser the further you get
    rooms.forEach((r, k) => {
      let x = r.s0 + (k === 0 ? 30 : 14);
      while (x < r.s1 - 10) {
        if (!nearTurn(x)) row(r, x, k, things);
        x += rnd(t.gapFrom, t.gapTo) - k * t.gapShrink;
      }
    });
    things.forEach((o, i) => { o.i = i; });
    return { turns, rooms, things, end };
  }

  // One row across the hallway. There is always a way through.
  function row(r, s, k, out) {
    const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
    const person = (lane) => out.push({
      type: 'person', fam: pickOne(r.fams), s, lane, x: lane, state: 'idle', t: rnd(0, 6), step: Math.random() < T().stepChance + k * T().stepMore,
    });
    const roll = Math.random();
    if (roll < 0.22) person(lanes[0]);
    else if (roll < 0.32) { person(lanes[0]); person(lanes[1]); }
    else if (roll < 0.5) out.push({ type: 'low', kind: pickOne(r.low), s, lane: null });
    else if (roll < 0.66) out.push({ type: 'high', kind: r.high[0], s, lane: null });
    else if (roll < 0.8) { person(lanes[0]); out.push({ type: 'low', kind: pickOne(r.low), s, lane: lanes[1] }); out.push({ type: 'low', kind: pickOne(r.low), s, lane: lanes[2] }); }
    else { out.push({ type: 'low', kind: pickOne(r.low), s, lane: lanes[0] }); out.push({ type: 'high', kind: r.high[0], s, lane: lanes[1] }); }
  }

  function newPlayer() {
    return { s: 0, lane: 0, x: 0, v: T().speedFrom, y: 0, vy: 0, slide: 0, stumble: 0, t: 0, swing: 0, turnAt: null, wantTurn: 0, wantT: 0 };
  }

  const roomAt = (track, s) => track.rooms.find((r) => s < r.s1) || track.rooms[track.rooms.length - 1];
  // The next turn you haven't taken yet
  const nextTurn = (track) => track.turns.find((tu) => !tu.done) || null;
  const onGround = (p) => p.y <= 0.001;

  // What the player asked for: 'left', 'right', 'jump', 'slide'
  function press(p, track, what) {
    if (p.stumble > 0) return;
    if (what === 'left' || what === 'right') {
      const dir = what === 'left' ? -1 : 1, tu = nextTurn(track);
      // Close to a turn: swiping that way takes the turn (also a little early, it waits for you)
      if (tu && tu.dir === dir && tu.s - p.s < T().turnWindow) { p.wantTurn = dir; p.wantT = 0; return; }
      p.lane = Math.max(-1, Math.min(1, p.lane + dir));
      return;
    }
    if (what === 'jump' && onGround(p)) { p.vy = T().jumpSpeed; p.slide = 0; SD.audio && SD.audio.play('jump'); }
    if (what === 'slide') {
      if (!onGround(p)) p.vy = -T().jumpSpeed * 1.6; // dive down
      p.slide = T().slideTime;
    }
  }

  // Moves everything. Returns events: { hit: person } | { bump: 'low'|'high'|'wall' } | { turned } | { room } | { bed }
  function step(p, track, dt, safe) {
    const t = T(), events = [];
    p.t += dt;
    p.swing *= Math.exp(-dt * 9);
    if (p.stumble > 0) {
      p.stumble -= dt;
      p.v = 0;
      if (p.stumble <= 0 && p.turnAt) { takeTurn(p, p.turnAt); p.turnAt = null; events.push({ turned: true }); }
      return events;
    }
    const progress = Math.min(1, p.s / track.end);
    const top = t.speedFrom + (t.speedTo - t.speedFrom) * progress;
    p.v = Math.min(top, p.v + t.accel * dt);
    const before = p.s, roomBefore = roomAt(track, before).id;
    p.s += p.v * dt;
    // Sideways: glide to the chosen lane
    p.x += Math.sign(p.lane - p.x) * Math.min(Math.abs(p.lane - p.x), t.laneSpeed * dt);
    // Jumping and sliding
    if (!onGround(p) || p.vy > 0) { p.y += p.vy * dt; p.vy -= t.gravity * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; } }
    if (p.slide > 0) p.slide = Math.max(0, p.slide - dt);
    if (p.wantTurn) { p.wantT += dt; if (p.wantT > t.turnMemory) p.wantTurn = 0; }

    // Turns
    const tu = nextTurn(track);
    if (tu && p.s >= tu.s - 0.4) {
      if (p.wantTurn === tu.dir) { takeTurn(p, tu); events.push({ turned: true }); }
      else if (p.s >= tu.s + t.wallAt) {
        p.s = tu.s + t.wallAt;
        p.stumble = t.wallStun; p.turnAt = tu; p.y = 0; p.vy = 0; p.slide = 0;
        events.push({ bump: 'wall' });
        return events;
      }
    }
    const roomNow = roomAt(track, p.s).id;
    if (roomNow !== roomBefore) events.push({ room: roomNow });

    // People and obstacles
    for (const o of track.things) {
      if (o.state === 'done' || o.state === 'hit') continue;
      const ahead = o.s - p.s;
      if (o.type === 'person') {
        o.t += dt;
        // Some people step into your lane when you come close
        if (o.step && o.state === 'idle' && ahead < t.stepFrom && ahead > 4 && o.lane !== p.lane) {
          o.state = 'step';
          o.lane += Math.sign(p.lane - o.lane);
        }
        o.x += Math.sign(o.lane - o.x) * Math.min(Math.abs(o.lane - o.x), t.stepSpeed * dt);
      }
      if (o.s > before && o.s <= p.s + 0.01) {
        const sameLane = o.lane === null || Math.abs((o.type === 'person' ? o.x : o.lane) - p.x) < t.hitWidth;
        if (!sameLane) { if (o.type === 'person') o.state = 'passed'; continue; }
        if (o.type === 'person') {
          if (safe) { o.state = 'passed'; continue; }
          o.state = 'hit';
          events.push({ hit: o });
          return events;
        }
        const clear = o.type === 'low' ? p.y > t.lowHeight : p.slide > 0;
        if (!clear) { o.state = 'done'; p.stumble = t.stumbleTime; p.slide = 0; events.push({ bump: o.type }); return events; }
      }
    }
    if (p.s >= track.end - 1.5) { p.s = track.end - 1.5; events.push({ bed: true }); }
    return events;
  }

  function takeTurn(p, tu) {
    tu.done = true;
    p.wantTurn = 0;
    p.s = Math.max(p.s, tu.s);
    p.swing = tu.dir;
    p.stumble = 0;
  }

  SD.runner = { STEP, LANE_W, HALF, ORDER, newTrack, newPlayer, press, step, roomAt, nextTurn };
})();

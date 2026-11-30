// More minigames: the new ones (stars, clock, cuddle) and a second version
// of each older one. Rules only, drawing is in drawmini.js.
// Same interface as minigames.js: update(dt), press(side, choice), held, result.
globalThis.SD = globalThis.SD || {};

(() => {
  const Base = SD.MiniBase, pick = SD.pick;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

  // Counts right and wrong answers. Wins at cfg.right, loses at cfg.wrong.
  class Score extends Base {
    constructor(id) { super(id); this.right = 0; this.wrong = 0; }
    good() { this.right++; this.mark(true); if (this.right >= this.cfg.right) this.win(); }
    bad() { this.wrong++; this.mark(false); if (this.wrong >= this.cfg.wrong) this.lose(); }
  }

  // ── Cards 2: Mau-Mau. Play the hand card that matches the pile ──
  class MauMau extends Score {
    constructor() { super('cards2'); this.pile = this.card(); this.deal(); }
    card(not) {
      let c;
      do c = { color: Math.floor(Math.random() * 4), num: 1 + Math.floor(Math.random() * 9) };
      while (not && (c.color === not.color || c.num === not.num));
      return c;
    }
    deal() {
      const p = this.pile;
      const match = Math.random() < 0.5
        ? { color: p.color, num: 1 + ((p.num + Math.floor(rnd(0, 8))) % 9) }
        : { color: (p.color + 1 + Math.floor(rnd(0, 3))) % 4, num: p.num };
      if (match.color === p.color && match.num === p.num) match.num = (p.num % 9) + 1;
      this.goodSide = Math.random() < 0.5 ? 'left' : 'right';
      this.hand = this.goodSide === 'left' ? [match, this.card(p)] : [this.card(p), match];
      this.cardT = 0;
      this.answer = null;
    }
    press(side) {
      if (this.result || this.answer || !side) return;
      this.reply(side);
    }
    reply(side) {
      const ok = side === this.goodSide;
      this.answer = { side, ok };
      this.cardT = 0;
      if (ok) { this.played = this.hand[side === 'left' ? 0 : 1]; this.good(); } else this.bad();
    }
    tick(dt) {
      this.cardT += dt;
      if (!this.answer) { if (this.cardT > this.cfg.cardTime) this.reply(null); return; }
      if (this.cardT > 0.45) { if (this.answer.ok) this.pile = this.played; this.deal(); }
    }
  }

  // ── Dance: dance steps. Arrows fall into 4 columns (← ↓ ↑ →).
  // Press the column when its arrow reaches the line. Later, two arrows come at once.
  // press(side, choice, lane): lane 0 to 3, from the keyboard or the screen quarter.
  class Steps extends Base {
    constructor() {
      super('dance');
      const cfg = this.cfg;
      this.hits = 0; this.misses = 0; this.notes = []; this.lit = [-1, -1, -1, -1];
      // For the animation: the last dance move (columns hit together) and the last mistake
      this.move = { lanes: [], at: -9 }; this.oopsAt = -9;
      let at = 1.6, last = -1;
      for (let i = 0; i < cfg.notes; i++) {
        let lane;
        do lane = Math.floor(Math.random() * 4); while (lane === last);
        last = lane;
        this.notes.push({ at, lane, done: null });
        // Two at once, more often later in the song
        if (i >= cfg.chordsFrom && Math.random() < cfg.chords) {
          let other;
          do other = Math.floor(Math.random() * 4); while (other === lane);
          this.notes.push({ at, lane: other, done: null });
        }
        at += cfg.gapFrom + (cfg.gapTo - cfg.gapFrom) * (i / cfg.notes);
      }
    }
    count(good) {
      this.mark(good);
      if (!good) this.oopsAt = this.t;
      if (good) { this.hits++; if (this.hits >= this.cfg.goal) this.win(); }
      else { this.misses++; if (this.misses >= this.cfg.wrong) this.lose(); }
    }
    press(side, choice, lane) {
      if (this.result || lane == null) return;
      this.lit[lane] = this.t;
      const note = this.notes.find((n) => !n.done && n.lane === lane && Math.abs(n.at - this.t) <= this.cfg.window);
      if (note) {
        note.done = 'hit';
        // Two columns pressed close together make one move
        if (this.t - this.move.at < 0.15) this.move.lanes.push(lane); else this.move = { lanes: [lane], at: this.t };
        this.count(true);
        return;
      }
      // A press with no arrow there counts as a mistake (but not before the first arrow)
      if (this.t > this.notes[0].at - this.cfg.window) this.count(false);
    }
    tick() {
      for (const n of this.notes) {
        if (!n.done && this.t > n.at + this.cfg.window) { n.done = 'miss'; this.count(false); if (this.result) return; }
      }
      if (!this.result && this.notes.every((n) => n.done)) this.lose();
    }
  }

  // ── Dance 2: Fußbus (a polonaise). You hold on at the end of a line that snakes over
  // the dance floor in 5 lanes. Tap left/right to stay behind the person in front.
  // Off their lane for too long (cfg.grip seconds) and you lose your grip.
  class Fussbus extends Base {
    constructor() {
      super('dance2');
      const cfg = this.cfg;
      this.lane = 2; this.x = 2; this.off = 0; this.misses = 0; this.slipAt = -9;
      this.path = [{ at: -9, lane: 2 }];
      let at = 1.2, lane = 2;
      while (at < cfg.duration + 4) {
        let next;
        do next = lane + (Math.random() < cfg.jump2 ? 2 : 1) * (Math.random() < 0.5 ? -1 : 1); while (next < 0 || next > 4);
        lane = next;
        this.path.push({ at, lane });
        const k = Math.min(1, at / cfg.duration);
        at += rnd(cfg.segFrom, cfg.segFrom + 0.4) + (cfg.segTo - cfg.segFrom) * k;
      }
    }
    seg(s) { let i = 0; while (i + 1 < this.path.length && this.path[i + 1].at <= s) i++; return i; }
    laneAt(s) { return this.path[this.seg(s)].lane; }
    // Smooth position for drawing
    xAt(s) {
      const i = this.seg(s), p = this.path[i], prev = i ? this.path[i - 1].lane : p.lane;
      const k = Math.min(1, (s - p.at) / 0.3);
      return prev + (p.lane - prev) * k * k * (3 - 2 * k);
    }
    press(side) {
      if (this.result || !side) return;
      this.lane = Math.max(0, Math.min(4, this.lane + (side === 'left' ? -1 : 1)));
    }
    tick(dt) {
      const cfg = this.cfg;
      this.x += Math.sign(this.lane - this.x) * Math.min(Math.abs(this.lane - this.x), 10 * dt);
      if (this.t >= cfg.duration) { this.mark(true); this.win(); return; }
      const want = this.laneAt(this.t);
      this.off = this.lane === want ? Math.max(0, this.off - dt * 2) : this.off + dt;
      if (this.off > cfg.grip) {
        // Lost your grip: you count a mistake and catch up again
        this.misses++; this.mark(false); this.slipAt = this.t;
        this.lane = want; this.x = want; this.off = 0;
        if (this.misses >= cfg.wrong) this.lose();
      }
    }
  }

  // ── AI: stay slightly worried. Each answer makes you calmer or more worried, none is neutral.
  // A small step in the right direction keeps you in the green zone. Big steps always push you out.
  // There's always a good answer: cfg.small + cfg.jitter is at most half of the zone.
  class Worry extends Score {
    constructor() {
      super('ai');
      this.value = rnd(40, 60);
      this.shown = this.value; // the needle, slides after the value
      this.deck = shuffle(this.text.rounds);
      this.next();
    }
    inZone(v) { return v >= this.cfg.low && v <= this.cfg.high; }
    next() {
      if (!this.deck.length) this.deck = shuffle(this.text.rounds);
      const r = this.deck.pop(), cfg = this.cfg;
      // Out of the zone last time: you get another chance from near the middle
      if (!this.inZone(this.value)) this.value = rnd(40, 60);
      this.quote = r.say;
      const small = () => cfg.small + rnd(-cfg.jitter, cfg.jitter);
      const size = { calm2: -cfg.big, calm1: -small(), worry1: small(), worry2: cfg.big };
      this.options = shuffle(['calm1', 'worry1', Math.random() < 0.5 ? 'calm2' : 'worry2'])
        .map((kind) => ({ kind, text: r[kind], shift: size[kind] }));
      this.roundT = 0; this.answer = null;
    }
    press(side, choice) {
      // Too early to have read anything: that tap was meant for the round before
      if (this.result || this.answer || choice == null || this.roundT < 0.3) return;
      this.reply(choice);
    }
    reply(choice) {
      const opt = choice == null ? null : this.options[choice];
      // No answer: you brood, and that makes you panic
      this.value = Math.max(2, Math.min(98, this.value + (opt ? opt.shift : this.cfg.big)));
      const ok = this.inZone(this.value);
      this.answer = { choice, ok, note: opt ? this.text.effects[opt.kind] : this.text.tooSlow };
      this.roundT = 0;
      if (ok) { this.good(); return; }
      this.loseText = pick(this.value < this.cfg.low ? this.text.lowLose : this.text.highLose);
      this.bad();
    }
    tick(dt) {
      this.roundT += dt;
      this.shown += (this.value - this.shown) * Math.min(1, dt * 7);
      if (!this.answer) { if (this.roundT > this.cfg.roundTime) this.reply(null); return; }
      if (this.roundT > 1.4) this.next();
    }
  }

  // ── Drink 2: shell game. Which cup has the water? ──
  class Cups extends Score {
    constructor() { super('drink2'); this.round(); }
    round() {
      this.slots = [0, 1, 2]; // slots[cup] = where that cup is
      this.water = Math.floor(Math.random() * 3);
      this.phase = 'show'; this.phaseT = 0;
      this.swaps = this.cfg.swaps + this.right + this.wrong;
      this.swapTime = Math.max(0.28, this.cfg.swapTime - 0.06 * (this.right + this.wrong));
      this.swap = null; this.answer = null;
    }
    cupAt(slot) { return this.slots.indexOf(slot); }
    press(side, choice) {
      if (this.result || this.phase !== 'choose' || choice == null) return;
      this.reply(choice);
    }
    reply(choice) {
      const ok = choice != null && this.cupAt(choice) === this.water;
      this.answer = { choice, ok };
      this.phase = 'reveal'; this.phaseT = 0;
      if (ok) this.good(); else this.bad();
    }
    tick(dt) {
      this.phaseT += dt;
      if (this.phase === 'show' && this.phaseT > 1.3) { this.phase = 'shuffle'; this.phaseT = 0; this.left = this.swaps; }
      else if (this.phase === 'shuffle') {
        if (!this.swap) {
          if (this.left <= 0) { this.phase = 'choose'; this.phaseT = 0; return; }
          const a = Math.floor(Math.random() * 3), b = (a + 1 + Math.floor(Math.random() * 2)) % 3;
          this.swap = { a: this.cupAt(a), b: this.cupAt(b), from: [a, b], t: 0, up: Math.random() < 0.5 };
          this.sound = 'tick';
        }
        this.swap.t += dt / this.swapTime;
        if (this.swap.t >= 1) {
          const { a, b } = this.swap;
          [this.slots[a], this.slots[b]] = [this.slots[b], this.slots[a]];
          this.swap = null; this.left--;
        }
      } else if (this.phase === 'choose' && this.phaseT > this.cfg.chooseTime) this.reply(null);
      else if (this.phase === 'reveal' && this.phaseT > 1.1 && !this.result) this.round();
    }
  }

  // ── Talk 2: nod in the pauses, don't interrupt ──
  class Nod extends Score {
    constructor() { super('talk2'); this.deck = []; this.sentence(); }
    sentence() {
      if (!this.deck.length) this.deck = shuffle(this.text.sentences);
      this.words = this.deck.pop().split(' ');
      this.shown = 0; this.wordT = 0; this.pause = false; this.pauseT = 0; this.nodded = null;
    }
    press() {
      if (this.result) return;
      if (this.pause && this.nodded === null) { this.nodded = true; this.nodT = this.t; this.good(); }
      else if (!this.pause) { this.interrupt = this.t; this.bad(); }
    }
    tick(dt) {
      if (!this.pause) {
        this.wordT += dt;
        if (this.wordT >= this.cfg.wordTime) {
          this.wordT = 0; this.shown++;
          if (this.shown >= this.words.length) { this.pause = true; this.pauseT = 0; this.sound = 'tick'; }
        }
        return;
      }
      this.pauseT += dt;
      if (this.nodded === null && this.pauseT > this.cfg.window) { this.nodded = false; this.bad(); }
      if (!this.result && this.pauseT > this.cfg.window + 0.25) this.sentence();
    }
  }

  // ── Fryer 2: pass the plates to whoever calls ──
  class Pass extends Score {
    constructor() { super('fryer2'); this.plate(); }
    plate() {
      this.want = Math.random() < 0.5 ? 'left' : 'right';
      this.plateT = 0;
      this.answer = null;
      this.limit = Math.max(this.cfg.passTo, this.cfg.passFrom - 0.08 * this.right);
      this.kind = Math.floor(Math.random() * 3);
    }
    press(side) {
      if (this.result || this.answer || !side || this.plateT < 0.15) return;
      this.reply(side);
    }
    reply(side) {
      const ok = side === this.want;
      this.answer = { side, ok };
      this.plateT = 0;
      if (ok) this.good(); else this.bad();
    }
    tick(dt) {
      this.plateT += dt;
      if (!this.answer) { if (this.plateT > this.limit + 0.15) this.reply(null); return; }
      if (this.plateT > 0.4) this.plate();
    }
  }

  // ── Stars: constellation or not? Words appear one by one. Tap only the real constellations.
  // Tapping another word or missing a constellation is a mistake. Never more than 2 of a kind in a row.
  class Constellation extends Score {
    constructor() {
      super('stars');
      this.decks = { real: shuffle(this.text.real), fake: shuffle(this.text.fake) };
      this.streak = 0;
      this.next();
    }
    next() {
      let real = Math.random() < this.cfg.real;
      if (this.streak >= 2 && real === this.real) real = !real;
      this.streak = real === this.real ? this.streak + 1 : 1;
      this.real = real;
      const kind = real ? 'real' : 'fake';
      if (!this.decks[kind].length) this.decks[kind] = shuffle(this.text[kind]);
      this.word = this.decks[kind].pop();
      // Real constellations have their real shape, other words get random stars and no lines
      this.shape = (real && SD.starShapes[this.word]) || this.randomStars();
      this.limit = this.cfg.wordFrom + (this.cfg.wordTo - this.cfg.wordFrom) * Math.min(1, this.right / this.cfg.right);
      this.wordT = 0; this.answer = null;
    }
    randomStars() {
      const n = 4 + Math.floor(Math.random() * 10), w = rnd(60, 100), h = rnd(50, 100), s = [];
      for (let tries = 0; s.length < n && tries < 200; tries++) {
        const x = rnd(0, w), y = rnd(0, h);
        if (s.every((p) => Math.hypot(p[0] - x, p[1] - y) > 12)) s.push([x, y, rnd(1.8, 5)]);
      }
      return { s, l: [] };
    }
    press() {
      // Too early to have read the word: that tap was meant for the one before
      if (this.result || this.answer || this.wordT < 0.2) return;
      this.reply(true);
    }
    reply(tapped) {
      const ok = tapped === this.real;
      this.answer = { tapped, ok };
      this.wordT = 0;
      if (!ok) this.bad(); else if (tapped) this.good();
    }
    tick(dt) {
      this.wordT += dt;
      if (!this.answer) { if (this.wordT > this.limit) this.reply(false); return; }
      // Answers stay a moment, so you can see the shape and what was right
      if (this.wordT > (!this.answer.ok ? 1.6 : this.answer.tapped ? 1.3 : 0.3)) this.next();
    }
  }

  // ── Clock: your defence speech. Annika accuses you: pick the one good defence out of three ──
  // The accusations left over are kept for the next time, so all of them come up before one is repeated.
  let accusations = [];
  class Defence extends Score {
    constructor() { super('clock'); this.used = []; this.next(); }
    next() {
      if (!accusations.length) accusations = shuffle(this.text.rounds.filter((r) => !this.used.includes(r)));
      const r = accusations.pop();
      this.used.push(r);
      this.say = r.say; this.best = pick(r.good);
      this.options = shuffle([this.best, ...shuffle(r.bad).slice(0, 2)]);
      this.roundT = 0; this.answer = null;
    }
    press(side, choice) {
      // Too early to have read anything: that tap was meant for the round before
      if (this.result || this.answer || choice == null || this.roundT < 0.3) return;
      this.reply(choice);
    }
    reply(choice) {
      const ok = choice != null && this.options[choice] === this.best;
      this.answer = { choice, ok, crowd: choice == null ? this.text.tooSlow : pick(ok ? this.text.believe : this.text.doubt) };
      this.roundT = 0;
      if (ok) this.good(); else this.bad();
    }
    tick(dt) {
      this.roundT += dt;
      if (!this.answer) { if (this.roundT > this.cfg.roundTime) this.reply(null); return; }
      if (this.roundT > 1.5) this.next();
    }
  }

  // ── Cuddle: crawl through the cuddle heap. You crawl by yourself, tap left/right to steer.
  // Every row has one gap between arms and legs that move in their sleep. If you touch
  // someone, they wake up and pull you back, and you have to get past that row again.
  class Heap extends Score {
    constructor() {
      super('cuddle');
      const cfg = this.cfg;
      this.x = 0.5; this.lane = 0.5; this.pos = 0; this.pull = 0; this.woken = null; this.wokeAt = -9;
      this.rows = [];
      let base = 0.5;
      for (let i = 0; i < cfg.right; i++) {
        // The next gap is always somewhere else, but not too far away
        let b;
        do b = rnd(0.24, 0.76); while (Math.abs(b - base) < 0.18 || Math.abs(b - base) > 0.42);
        base = b;
        this.rows.push({
          at: 2 + i * cfg.rowGap, base, i, done: false,
          gap: cfg.gapFrom + (cfg.gapTo - cfg.gapFrom) * (i / Math.max(1, cfg.right - 1)),
          sway: cfg.sway * rnd(0.5, 1), speed: rnd(1.6, 2.6), phase: rnd(0, 6),
        });
      }
      this.goal = this.rows[this.rows.length - 1].at + 0.9;
    }
    // Middle of a row's gap at time t
    gapAt(row, t) { return row.base + row.sway * Math.sin(t * row.speed + row.phase); }
    press(side) {
      if (this.result || !side || this.pull > 0) return;
      this.lane = Math.max(this.cfg.body, Math.min(1 - this.cfg.body, this.lane + (side === 'left' ? -1 : 1) * this.cfg.step));
    }
    tick(dt) {
      const cfg = this.cfg;
      this.x += Math.sign(this.lane - this.x) * Math.min(Math.abs(this.lane - this.x), 1.6 * dt);
      if (this.pull > 0) { // being pulled back, twice as fast as you crawl
        const d = Math.min(this.pull, 2 * dt);
        this.pull -= d; this.pos = Math.max(0, this.pos - d);
        return;
      }
      this.pos += dt;
      for (const row of this.rows) {
        if (row.done || Math.abs(row.at - this.pos) > 0.12) continue;
        if (Math.abs(this.x - this.gapAt(row, this.t)) > row.gap / 2 - cfg.body) {
          this.woken = { row, side: this.x < this.gapAt(row, this.t) ? 'left' : 'right', say: pick(this.text.wake) };
          this.wokeAt = this.t;
          this.pull = cfg.pullBack;
          this.bad();
          return;
        }
        if (this.pos - row.at > 0.1) { row.done = true; this.right++; this.mark(true); }
      }
      if (this.pos >= this.goal) this.win();
    }
  }

  // ── Cuddle 2: pillow swap. Someone hugs you in their sleep. Left: pull yourself out a bit.
  // Right: push the pillow in a bit. Keep the two close together, or the hug gets too empty or too tight.
  // When the person stirs, get ready to stop: don't tap while their eyes are open.
  class Swap extends Base {
    constructor() {
      super('cuddle2');
      this.out = 0; this.pillow = 0; this.wrong = 0; this.oopsAt = -9; this.oopsKind = null;
      this.phase = 'calm'; this.phaseAt = 0; this.len = rnd(this.cfg.calmFrom, this.cfg.calmTo);
    }
    // -1 = too empty, 0 = balanced, 1 = too tight
    get balance() { return (this.pillow - this.out) / this.cfg.limit; }
    go(phase, len) { this.phase = phase; this.phaseAt = this.t; this.len = len; }
    strike(kind) {
      const cfg = this.cfg;
      this.wrong++; this.mark(false); this.oopsAt = this.t; this.oopsKind = kind;
      this.out = this.pillow = Math.max(0, Math.min(this.out, this.pillow) - cfg.setback);
      if (this.wrong >= cfg.wrong) this.lose(pick({ seen: this.text.loseSeen, empty: this.text.loseEmpty, tight: this.text.loseTight }[kind]));
      else this.go('calm', rnd(cfg.calmFrom, cfg.calmTo));
    }
    press(side) {
      // A short break after a mistake, so quick taps don't cause the next one
      if (this.result || !side || this.t - this.oopsAt < 0.6) return;
      const cfg = this.cfg;
      if (this.phase === 'look') {
        if (this.t - this.phaseAt > cfg.grace) this.strike('seen');
        return;
      }
      const key = side === 'left' ? 'out' : 'pillow';
      this[key] = Math.min(100, this[key] + rnd(cfg.tapFrom, cfg.tapTo));
      this.sound = 'tick';
      if (this.balance < -1) this.strike('empty');
      else if (this.balance > 1) this.strike('tight');
      else if (this.out >= 100 && this.pillow >= 100) { this.mark(true); this.win(); }
    }
    tick() {
      const cfg = this.cfg;
      if (this.t - this.phaseAt < this.len) return;
      if (this.phase === 'calm') { this.go('warn', cfg.warn); this.sound = 'warn'; }
      else if (this.phase === 'warn') this.go('look', rnd(cfg.lookFrom, cfg.lookTo));
      else this.go('calm', rnd(cfg.calmFrom, cfg.calmTo));
    }
  }

  Object.assign(SD.minigames, {
    cards2: () => new MauMau(),
    dance: () => new Steps(),
    dance2: () => new Fussbus(),
    ai: () => new Worry(),
    drink2: () => new Cups(),
    talk2: () => new Nod(),
    fryer2: () => new Pass(),
    stars: () => new Constellation(),
    clock: () => new Defence(),
    cuddle: () => new Heap(),
    cuddle2: () => new Swap(),
  });

  // Every kind of person and the minigames they can start (picked at random)
  SD.families = {};
  const ORDER = ['cards', 'dance', 'ai', 'drink', 'talk', 'fryer', 'stars', 'clock', 'cuddle'];
  const ids = Object.keys(SD.minigames).sort((a, b) => ORDER.indexOf(a.replace(/\d+$/, '')) - ORDER.indexOf(b.replace(/\d+$/, '')) || a.localeCompare(b));
  for (const id of ids) {
    const fam = id.replace(/\d+$/, '');
    (SD.families[fam] = SD.families[fam] || []).push(id);
  }
})();

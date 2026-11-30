// More minigames: dance, ai, drink, stars and clock. Rules only, drawing is in drawmini.js.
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

  // ── Dance: Fußbus (a polonaise). You hold on at the end of a line that snakes over
  // the dance floor in 5 lanes. Tap left/right to stay behind the person in front.
  // Off their lane for too long (cfg.grip seconds) and you lose your grip.
  class Fussbus extends Base {
    constructor() {
      super('dance');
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

  // ── Drink: shell game. Which cup has the water? ──
  class Cups extends Score {
    constructor() { super('drink'); this.round(); }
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

  Object.assign(SD.minigames, {
    dance: () => new Fussbus(),
    ai: () => new Worry(),
    drink: () => new Cups(),
    stars: () => new Constellation(),
    clock: () => new Defence(),
  });

  // Every kind of person and the minigames they can start (picked at random)
  SD.families = {};
  const ORDER = ['clock', 'dance', 'ai', 'drink', 'talk', 'fryer', 'stars'];
  const ids = Object.keys(SD.minigames).sort((a, b) => ORDER.indexOf(a.replace(/\d+$/, '')) - ORDER.indexOf(b.replace(/\d+$/, '')) || a.localeCompare(b));
  for (const id of ids) {
    const fam = id.replace(/\d+$/, '');
    (SD.families[fam] = SD.families[fam] || []).push(id);
  }
})();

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

  // ── AI 2: pick the sentence that ends the conversation ──
  class ExitLine extends Score {
    constructor() { super('ai2'); this.next(); }
    next() {
      this.quote = pick(SD.content.events.ai.quotes);
      const traps = shuffle(this.text.traps).slice(0, 2);
      this.exit = pick(this.text.exits);
      this.options = shuffle([this.exit, ...traps]);
      this.roundT = 0; this.answer = null;
    }
    press(side, choice) { if (!this.result && !this.answer && choice != null) this.reply(choice); }
    reply(choice) {
      const ok = choice != null && this.options[choice] === this.exit;
      this.answer = { choice, ok };
      this.roundT = 0;
      if (ok) this.good(); else this.bad();
    }
    tick(dt) {
      this.roundT += dt;
      if (!this.answer) { if (this.roundT > this.cfg.roundTime) this.reply(null); return; }
      if (this.roundT > 0.8) this.next();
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

  // ── Stars: contagious yawn. Three stargazers sit in a row (left, middle, right).
  // Now and then one turns round to you: tap that one to yawn at them, and they get tired too.
  // Someone pointing up at the sky isn't looking at you: don't tap them.
  class Yawn extends Score {
    constructor() {
      super('stars');
      // yawns = how often this person yawned; tired after 2 (then they stop turning round)
      this.who = [0, 1, 2].map(() => ({ state: 'sky', at: 0, until: 0, yawns: 0, tired: false }));
      this.next = 1.0; this.yawnAt = -9; this.oopsAt = -9;
    }
    press(side, choice) {
      if (this.result || choice == null) return;
      const p = this.who[choice];
      if (p.state === 'look' && !p.tired) {
        p.yawns++; p.tired = p.yawns >= 2; p.state = 'yawn'; p.at = this.t; p.until = this.t + 0.9;
        this.yawnAt = this.t;
        this.good();
      } else { this.oopsAt = this.t; this.oopsWho = choice; this.bad(); }
    }
    tick() {
      const cfg = this.cfg, k = Math.min(1, this.right / cfg.right);
      for (const p of this.who) if (p.state !== 'sky' && this.t >= p.until) p.state = 'sky';
      if (this.t < this.next || this.who.some((p) => p.state === 'look' || p.state === 'point')) return;
      // Pick someone to turn round (or point at the sky). Tired ones still point sometimes.
      const awake = [0, 1, 2].filter((i) => !this.who[i].tired);
      const decoy = Math.random() < cfg.decoy || !awake.length;
      const i = decoy ? Math.floor(Math.random() * 3) : awake[Math.floor(Math.random() * awake.length)];
      const p = this.who[i];
      const len = cfg.lookFrom + (cfg.lookTo - cfg.lookFrom) * k;
      Object.assign(p, { state: decoy ? 'point' : 'look', at: this.t, until: this.t + len });
      this.next = this.t + len + rnd(cfg.gapFrom, cfg.gapTo);
    }
  }

  // ── Stars 2: blanket thief. It's cold on the balcony and you share a blanket with two others.
  // When someone shivers, they're about to tug: pull back on that side (once!) before they do.
  // Pulling when nobody tugs, or twice, looks suspicious. Later both sides tug at once.
  class Blanket extends Base {
    constructor() {
      super('stars2');
      this.share = this.cfg.start; this.wrong = 0; this.tugs = []; this.next = 1.1; this.n = 0; this.oopsAt = -9; this.lostAt = -9; this.gotAt = -9;
    }
    get active() { return this.tugs.filter((u) => !u.done); }
    suspicious() { this.wrong++; this.oopsAt = this.t; this.mark(false); if (this.wrong >= this.cfg.wrong) this.lose(pick(this.text.loseCaught)); }
    press(side) {
      if (this.result || !side) return;
      const u = this.active.find((x) => x.side === side);
      if (!u) { this.suspicious(); return; }
      u.done = 'pulled'; u.doneAt = this.t;
      this.share++; this.gotAt = this.t; this.mark(true);
      if (this.share >= this.cfg.goal) this.win();
    }
    tick() {
      const cfg = this.cfg;
      for (const u of this.active) {
        if (this.t >= u.at + cfg.warn + u.pull) {
          u.done = 'lost'; u.doneAt = this.t;
          this.share--; this.lostAt = this.t; this.mark(false);
          if (this.share <= 0) { this.lose(pick(this.text.loseCold)); return; }
        }
      }
      if (this.active.length || this.t < this.next) return;
      const k = Math.min(1, this.n / 8), pull = cfg.pullFrom + (cfg.pullTo - cfg.pullFrom) * k;
      const both = this.n >= cfg.bothFrom && Math.random() < cfg.both;
      const sides = both ? ['left', 'right'] : [Math.random() < 0.5 ? 'left' : 'right'];
      for (const side of sides) this.tugs.push({ side, at: this.t, pull, done: null });
      this.n++;
      this.next = this.t + cfg.warn + pull + rnd(cfg.gapFrom, cfg.gapTo);
      this.tugs = this.tugs.filter((u) => !u.done || this.t - u.doneAt < 1);
    }
    // For drawing: how far a tug has got (0 = shivering, 1 = blanket gone)
    tugK(u) { return Math.max(0, Math.min(1, (this.t - u.at - this.cfg.warn) / u.pull)); }
  }

  // ── Stars 3: constellation or not? Words appear one by one. Tap only the real constellations.
  // Tapping another word or missing a constellation is a mistake. Never more than 2 of a kind in a row.
  class Constellation extends Score {
    constructor() {
      super('stars3');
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
      // Stars above the word (0 to 1). Made the same way for both kinds, so they don't give it away.
      this.dots = [0, 1, 2, 3, 4, 5].map((i) => ({ x: (i + rnd(0.2, 0.8)) / 6, y: Math.random() }));
      this.limit = this.cfg.wordFrom + (this.cfg.wordTo - this.cfg.wordFrom) * Math.min(1, this.right / this.cfg.right);
      this.wordT = 0; this.answer = null;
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
      // Mistakes stay a bit longer, so you can see what was right
      if (this.wordT > (!this.answer.ok ? 1.1 : this.answer.tapped ? 0.7 : 0.3)) this.next();
    }
  }

  // ── Clock: night phase. Spot who opens their eyes ──
  class Night extends Score {
    constructor() { super('clock'); this.round(); }
    round() {
      this.demon = Math.floor(Math.random() * 3);
      this.phase = 'night'; this.phaseT = 0;
      this.nightTime = rnd(2.6, 3.4);
      const at = rnd(0.7, this.nightTime - 0.8);
      this.peeks = [{ who: this.demon, at, eyes: true }];
      if (Math.random() < 0.6) this.peeks.push({ who: (this.demon + 1 + Math.floor(Math.random() * 2)) % 3, at: rnd(0.5, this.nightTime - 0.5), eyes: false });
      this.answer = null;
    }
    // Who has their eyes open or is twitching right now
    look(who) {
      if (this.phase !== 'night') return null;
      const p = this.peeks.find((k) => k.who === who && this.phaseT >= k.at && this.phaseT < k.at + this.cfg.peek);
      return p ? (p.eyes ? 'eyes' : 'twitch') : null;
    }
    press(side, choice) {
      if (this.result || this.phase !== 'day' || choice == null) return;
      this.reply(choice);
    }
    reply(choice) {
      const ok = choice === this.demon;
      this.answer = { choice, ok };
      this.phase = 'reveal'; this.phaseT = 0;
      if (ok) this.good(); else this.bad();
    }
    tick(dt) {
      this.phaseT += dt;
      if (this.phase === 'night' && this.phaseT > this.nightTime) { this.phase = 'day'; this.phaseT = 0; this.sound = 'warn'; }
      else if (this.phase === 'day' && this.phaseT > this.cfg.chooseTime) this.reply(null);
      else if (this.phase === 'reveal' && this.phaseT > 1.2 && !this.result) this.round();
    }
  }

  // ── Clock 2: vote. Tap when the clock hand points at you ──
  class Vote extends Score {
    constructor() { super('clock2'); this.a = Math.PI; this.lap = 0; this.tapped = false; this.speed = this.cfg.speed; }
    // 0 = pointing at you (bottom), distance in seconds
    get away() {
      const d = Math.atan2(Math.sin(this.a - Math.PI / 2), Math.cos(this.a - Math.PI / 2));
      return d / this.speed;
    }
    press() {
      if (this.result) return;
      if (Math.abs(this.away) <= this.cfg.window && !this.tapped) { this.tapped = true; this.speed += 0.35; this.good(); }
      else this.bad();
    }
    tick(dt) {
      const before = this.away;
      this.a += this.speed * dt;
      // The hand just passed you without a tap
      if (before < this.cfg.window && this.away > this.cfg.window) {
        if (!this.tapped) this.bad();
        this.tapped = false;
      }
      if (Math.floor(this.a / (Math.PI / 4)) !== Math.floor((this.a - this.speed * dt) / (Math.PI / 4))) this.sound = this.sound || 'tick';
    }
  }

  // ── Cuddle: sneak out of the cuddle heap. Hold to crawl towards the edge.
  // Crawling makes noise, more the longer you crawl without a break: let go to calm down.
  // Sometimes someone twitches and then opens their eyes: don't move while they look.
  class Sneak extends Base {
    constructor() {
      super('cuddle');
      this.pos = 0; this.noise = 0; this.holdT = 0; this.wrong = 0;
      this.phase = 'calm'; this.phaseAt = 0; this.nextWatch = rnd(1.6, 2.6); this.who = 0;
      this.strikeAt = -9; this.strikeKind = null;
    }
    strike(kind) {
      const cfg = this.cfg;
      this.wrong++; this.mark(false); this.strikeAt = this.t; this.strikeKind = kind;
      this.pos = Math.max(0, this.pos - cfg.pullBack);
      this.noise = 0; this.holdT = 0;
      this.phase = 'calm'; this.nextWatch = this.t + rnd(cfg.watchFrom, cfg.watchTo);
      if (this.wrong >= cfg.wrong) this.lose(pick(kind === 'seen' ? this.text.loseSeen : this.text.loseNoise));
    }
    tick(dt) {
      const cfg = this.cfg;
      // Who's watching
      if (this.phase === 'calm' && this.t >= this.nextWatch) { this.phase = 'warn'; this.phaseAt = this.t; this.who = Math.floor(Math.random() * 4); }
      else if (this.phase === 'warn' && this.t - this.phaseAt >= cfg.warn) { this.phase = 'watch'; this.phaseAt = this.t; this.watchLen = rnd(cfg.lookFrom, cfg.lookTo); }
      else if (this.phase === 'watch' && this.t - this.phaseAt >= this.watchLen) { this.phase = 'calm'; this.nextWatch = this.t + rnd(cfg.watchFrom, cfg.watchTo); }
      // Crawling
      if (this.held) {
        this.holdT += dt;
        this.pos += cfg.speed * dt;
        this.noise += dt * (cfg.noiseBase + cfg.noiseRamp * this.holdT);
      } else {
        this.holdT = 0;
        this.noise = Math.max(0, this.noise - cfg.calm * dt);
      }
      if (this.pos >= cfg.distance) { this.mark(true); this.win(); return; }
      if (this.noise >= 1) { this.strike('noise'); return; }
      if (this.phase === 'watch' && this.held && this.t - this.phaseAt > cfg.grace) this.strike('seen');
    }
  }

  // ── Cuddle 2: pretend to fall asleep. Hold to breathe in, let go to breathe out ──
  class Breathe extends Base {
    constructor() { super('cuddle2'); this.sleep = 0; this.doubt = 0; this.phaseAt = 0; this.inhale = true; this.len = this.cfg.breath; }
    get k() { return Math.min(1, (this.t - this.phaseAt) / this.len); } // progress in this breath
    tick(dt) {
      if (this.t - this.phaseAt >= this.len) {
        this.inhale = !this.inhale;
        this.phaseAt = this.t;
        this.len = this.cfg.breath * rnd(0.8, 1.25);
      }
      const ok = this.held === this.inhale;
      if (ok) this.sleep += dt / this.cfg.need;
      else if (this.t - this.phaseAt > this.cfg.react) this.doubt += dt / this.cfg.doubt;
      else this.doubt = Math.max(0, this.doubt - dt * 0.05);
      if (this.sleep >= 1) { this.mark(true); this.win(); }
      else if (this.doubt >= 1) { this.mark(false); this.lose(); }
    }
  }

  Object.assign(SD.minigames, {
    cards2: () => new MauMau(),
    dance: () => new Steps(),
    dance2: () => new Fussbus(),
    ai2: () => new ExitLine(),
    drink2: () => new Cups(),
    talk2: () => new Nod(),
    fryer2: () => new Pass(),
    stars: () => new Yawn(),
    stars2: () => new Blanket(),
    stars3: () => new Constellation(),
    clock: () => new Night(),
    clock2: () => new Vote(),
    cuddle: () => new Sneak(),
    cuddle2: () => new Breathe(),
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

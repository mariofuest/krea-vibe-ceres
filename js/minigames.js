// Minigame rules only (drawing is in render.js).
// Each game has update(dt), press(side), held, and result: null | 'win' | 'lose'.
// side is 'left', 'right' or null. choice is 0, 1, 2 (left, middle, right) or null. Optional: loseText, sound (played once).
globalThis.SD = globalThis.SD || {};

(() => {
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  class Base {
    constructor(id) {
      this.id = id;
      this.family = id.replace(/\d+$/, ''); // cards2 belongs to cards
      this.text = SD.content.events[id];
      this.cfg = SD.tuning[id];
      this.t = 0;
      this.held = false;
      this.result = null;
      this.loseText = this.text.lose ? pick(this.text.lose) : '';
      this.sound = null;
      this.flash = null; // { good, t }
    }
    press() {}
    update(dt) {
      if (this.result) return;
      this.t += dt;
      this.tick(dt);
      if (!this.result && this.cfg.timeLimit && this.t >= this.cfg.timeLimit) {
        this.lose(this.text.timeLose && pick(this.text.timeLose));
      }
    }
    mark(good) { this.flash = { good, t: this.t }; this.sound = good ? 'good' : 'bad'; }
    win() { this.result = 'win'; }
    lose(text) { this.result = 'lose'; if (text) this.loseText = text; }
  }

  class Cards extends Base {
    constructor() {
      super('cards');
      this.hits = 0;
      this.untilBed = 2;
      this.card = null;
      this.prev = null;
      this.deal();
    }
    deal() {
      this.prev = this.card;
      this.cardT = 0;
      if (this.untilBed <= 0) {
        this.card = { bed: true, text: this.text.bedCard };
        this.untilBed = 1 + Math.floor(Math.random() * 3);
      } else {
        const options = this.text.decoys.filter((d) => !this.prev || d !== this.prev.text);
        this.card = { bed: false, text: pick(options.length ? options : this.text.decoys) };
        this.untilBed--;
      }
    }
    press() {
      if (this.result || (this.lockUntil && this.t < this.lockUntil)) return;
      // A tap just after the moon card changed still counts
      const late = this.prev && this.prev.bed && this.cardT < this.cfg.grace;
      if (this.card.bed || late) {
        this.hits++;
        this.mark(true);
        this.lockUntil = this.t + 0.3;
        if (this.hits >= this.cfg.hits) { this.win(); return; }
        if (late) this.prev = null; else { this.deal(); this.prev = null; }
      } else {
        this.mark(false);
        this.lose();
      }
    }
    tick(dt) {
      this.cardT += dt;
      if (this.cardT >= this.cfg.cardTime) { this.deal(); this.sound = 'tick'; }
    }
  }

  class Dance extends Base {
    constructor() {
      super('dance');
      this.pos = this.cfg.start;
      this.notes = [];
      for (let i = 0; i < this.cfg.notes; i++) {
        this.notes.push({ at: 1.6 + i * this.cfg.beat, side: Math.random() < 0.5 ? 'left' : 'right', done: null });
      }
      this.nextBeat = 1.6;
    }
    move(good) {
      this.mark(good);
      this.pos += good ? 1 : -1;
      if (this.pos >= this.cfg.goal) this.win();
      else if (this.pos <= 0) this.lose();
    }
    press(side) {
      if (this.result || !side) return;
      const note = this.notes.find((n) => !n.done && Math.abs(n.at - this.t) <= this.cfg.window);
      if (!note) {
        // Ignore taps before the first arrow arrives
        if (this.t > this.notes[0].at - this.cfg.window) this.move(false);
        return;
      }
      const good = note.side === side;
      note.done = good ? 'hit' : 'miss';
      this.move(good);
    }
    tick() {
      if (this.t >= this.nextBeat) {
        this.nextBeat += this.cfg.beat;
        if (!this.sound) this.sound = 'beat';
      }
      for (const n of this.notes) {
        if (!n.done && this.t > n.at + this.cfg.window) {
          n.done = 'miss';
          this.move(false);
          if (this.result) return;
        }
      }
      if (this.notes.every((n) => n.done)) this.lose();
    }
  }

  class Doom extends Base {
    constructor() {
      super('ai');
      this.value = 50;
      this.v = 0;
      this.good = 0;
      this.quote = pick(this.text.quotes);
      this.quoteAt = 0;
      this.drift = 0;
    }
    get inZone() { return this.value >= this.cfg.low && this.value <= this.cfg.high; }
    tick(dt) {
      if (this.t - this.quoteAt > 2.2) {
        this.quoteAt = this.t;
        const others = this.text.quotes.filter((q) => q !== this.quote);
        if (others.length) this.quote = pick(others);
        this.drift = (Math.random() - 0.5) * 16;
        this.sound = 'tick';
      }
      const want = (this.held ? this.cfg.rise : -this.cfg.fall) + this.drift;
      this.v += (want - this.v) * Math.min(1, dt * 6);
      this.value = clamp(this.value + this.v * dt, 0, 100);
      if (this.inZone) this.good += dt;
      if (this.good >= this.cfg.hold) this.win();
      else if (this.value <= 0) this.lose(pick(this.text.lowLose));
      else if (this.value >= 100) this.lose(pick(this.text.highLose));
    }
  }

  class Drink extends Base {
    constructor() {
      super('drink');
      this.level = 1;
      this.phase = 'away'; // away → warn → look
      this.left = 1.8;
      this.caught = 0;
    }
    tick(dt) {
      this.left -= dt;
      if (this.left <= 0) {
        if (this.phase === 'away') { this.phase = 'warn'; this.left = this.cfg.warn; this.sound = 'warn'; }
        else if (this.phase === 'warn') { this.phase = 'look'; this.left = 0.8 + Math.random() * 0.6; this.caught = 0; }
        else { this.phase = 'away'; this.left = 1.1 + Math.random() * 1.1; }
      }
      this.pouring = this.held;
      if (!this.held) { this.caught = 0; return; }
      if (this.phase === 'look') {
        this.caught += dt;
        if (this.caught > this.cfg.grace) { this.mark(false); this.lose(); }
        return;
      }
      this.level = Math.max(0, this.level - dt / this.cfg.pourTime);
      if (this.level <= 0) this.win();
    }
  }

  const FEELINGS = ['surprised', 'sad', 'excited'];
  class Talk extends Base {
    constructor() {
      super('talk');
      this.right = 0;
      this.wrong = 0;
      this.deck = [];
      this.next();
    }
    next() {
      if (!this.deck.length) this.deck = [...this.text.lines].sort(() => Math.random() - 0.5);
      this.line = this.deck.pop();
      this.lineT = 0;
      this.answer = null; // { choice, good } while showing feedback
    }
    press(side, choice) {
      if (this.result || this.answer || choice == null) return;
      this.reply(choice);
    }
    reply(choice) {
      const good = FEELINGS[choice] === this.line.feel;
      this.answer = { choice, good };
      this.lineT = 0;
      this.mark(good);
      if (good) this.right++; else this.wrong++;
    }
    tick(dt) {
      this.lineT += dt;
      if (!this.answer) {
        if (this.lineT >= this.cfg.lineTime) this.reply(null); // too slow counts as wrong
        return;
      }
      if (this.lineT < this.cfg.pause) return;
      if (this.right >= this.cfg.right) this.win();
      else if (this.wrong >= this.cfg.wrong) this.lose();
      else this.next();
    }
  }

  // The fryer shoots snacks at you in 3 lanes. Catch toothbrushes as an excuse.
  class Fryer extends Base {
    constructor() {
      super('fryer');
      this.lane = 1;
      this.x = 1; // drawn position, glides to the lane
      this.face = 1;
      this.items = []; // { lane, kind: 'snack' | 'brush', type, from, at, hit, done }
      this.free = 1; // this lane never has a snack in the current row
      this.nextRow = 0.4;
      this.sinceBrush = 0;
      this.brushes = 0;
      this.snacks = 0;
    }
    press(side) {
      if (this.result || !side) return;
      this.face = side === 'left' ? -1 : 1;
      this.lane = clamp(this.lane + this.face, 0, 2);
    }
    addRow(k) {
      // The free lane usually moves one step, and sometimes two later on
      const options = [0, 1, 2].filter((l) => {
        const d = Math.abs(l - this.free);
        return d === 1 || (d === 2 && k > 0.5 && Math.random() < 0.4) || (d === 0 && Math.random() < 0.3);
      });
      this.free = pick(options);
      const fall = this.cfg.fallFrom + (this.cfg.fallTo - this.cfg.fallFrom) * k;
      const add = (lane, kind) => this.items.push({
        lane, kind, type: Math.floor(Math.random() * 3), from: this.t, at: this.t + fall, hit: false, done: false,
      });
      const others = [0, 1, 2].filter((l) => l !== this.free);
      if (Math.random() < 0.5 + 0.4 * k) others.forEach((l) => add(l, 'snack'));
      else add(pick(others), 'snack');
      this.sinceBrush++;
      if (this.sinceBrush >= 3 || Math.random() < 0.35) { add(this.free, 'brush'); this.sinceBrush = 0; }
    }
    tick(dt) {
      const k = Math.min(1, this.t / this.cfg.ramp);
      this.x += (this.lane - this.x) * Math.min(1, dt * 20);
      if (this.t >= this.nextRow) {
        this.addRow(k);
        this.nextRow += this.cfg.gapFrom + (this.cfg.gapTo - this.cfg.gapFrom) * k;
      }
      for (const it of this.items) {
        if (it.done || this.t < it.at) continue;
        it.done = true;
        if (it.lane !== this.lane) continue;
        it.hit = true;
        if (it.kind === 'brush') this.brushes++; else this.snacks++;
        this.mark(it.kind === 'brush');
      }
      this.items = this.items.filter((it) => !it.hit && this.t < it.at + 0.2);
      if (this.snacks >= this.cfg.snacks) this.lose();
      else if (this.brushes >= this.cfg.brushes) this.win();
    }
  }

  SD.minigames = {
    cards: () => new Cards(),
    dance: () => new Dance(),
    ai: () => new Doom(),
    drink: () => new Drink(),
    talk: () => new Talk(),
    fryer: () => new Fryer(),
  };
  SD.FEELINGS = FEELINGS;
  SD.pick = pick;
  SD.MiniBase = Base;
})();

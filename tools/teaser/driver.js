// Plays a scripted run of the game for the teaser video. Loaded into the game
// page by make.js. Each call of teaserFrame() moves the game on by 1/30 s and
// returns the canvas as a JPEG data URL, or null when the teaser is over.
(() => {
  const G = SD.game, g = G.g, L = SD.level;
  const cv = document.getElementById('game'), ctx = cv.getContext('2d');
  const overlay = document.getElementById('overlay');
  const key = (code, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  const STEP = 1 / 120, PER_FRAME = 4; // 30 frames per second

  // Same level every time: standard room order, a version per room, forks at every doorway
  function level() {
    G.start();
    L.setOrder([0, 1, 2, 3, 4, 5], [2, 1, 0, 1, 2, 1, 0]);
    L.makeForks(5);
    const pairs = [['clock', 'stars'], ['stars', 'clock'], ['clock', 'stars'], ['stars', 'clock'], ['clock', 'stars']];
    L.forks.forEach((f, i) => { [f.low, f.high] = pairs[i]; });
    overlay.hidden = true;
  }

  // Runs right and jumps over furniture and puddles
  let jumpUntil = 0;
  function runBot(t) {
    const p = g.player;
    if (g.state !== 'run') return;
    key('ArrowRight', true);
    const ahead = p.x + p.w;
    const wall = L.blocks.some((b) => b.x > ahead - 4 && b.x < ahead + 70 && b.y > L.GROUND - 130 && b.y + b.h > L.GROUND - 40);
    const puddle = L.puddles.some((q) => q.x > ahead && q.x < ahead + 40);
    if ((wall || puddle) && p.ground && t > jumpUntil) { key('Space', true); jumpUntil = t + 0.35; }
    if (t > jumpUntil) key('Space', false);
  }
  // Starts the minigame straight away when someone catches you (no instructions in a teaser)
  function skipIntro(id) {
    if (g.state === 'intro') { overlay.hidden = true; G.playMini(id || SD.families[g.event.id][0]); }
  }

  const scenes = [
    { // 1. Dance floor: dancers everywhere, you get caught
      len: 4.2, start: 1.6, // the video starts here, and this first frame is also the still picture (teaser.jpg)
      setup() { level(); g.player.x = 3150; g.t = 1.3; },
      tick(t) { runBot(t); skipIntro('dance'); },
    },
    { // 2. Fußbus with the karaoke lyrics, then lost: the clock races ahead
      len: 2.9,
      setup() { if (g.state !== 'mini') { overlay.hidden = true; G.playMini('dance'); } },
      tick(t) {
        const m = g.mini;
        if (!m) return;
        const want = m.laneAt(m.t - 0.15);
        if (want !== m.lane && m.t - (m.botTap ?? -1) > 0.15) { m.press(want < m.lane ? 'left' : 'right'); m.botTap = m.t; }
        if (t > 2.8) m.result = 'lose';
      },
    },
    { len: 2.2, setup() {}, tick() {} }, // 3. "Verloren!", then "+1 Stunde"
    { // 4. Sternbild oder nicht?
      len: 2.2,
      setup() { overlay.hidden = true; G.playMini('stars'); g.minutes = 23 * 60 + 46; },
      tick() { const m = g.mini; if (m && !m.answer && m.real && m.wordT > 0.6) m.press(); },
    },
    { // 5. Kitchen: counters and air fryer clouds
      len: 2.1,
      setup() { level(); g.player.x = 14180; g.minutes = 25 * 60 + 5; g.t = 2; },
      tick(t) { runBot(t); skipIntro(); },
    },
    { // 6. The exit: through the front door, then across the yard and into bed (the "z")
      len: 5.4,
      setup() { level(); g.player.x = L.DOOR_X - 560; g.minutes = 25 * 60 + 41; g.t = 3; this.home = false; },
      tick(t) {
        runBot(t);
        // Skip most of the walk across the yard, so you see the bed soon
        if (g.state === 'end' && !this.home) { this.home = true; g.stateT = 5.6; }
      },
    },
  ];

  let i = -1, t = 0, scene = null;
  function next() {
    for (const code of ['ArrowRight', 'Space']) key(code, false);
    i++; t = 0; jumpUntil = 0;
    scene = scenes[i] || null;
    if (scene) scene.setup();
  }

  let first = true;
  window.teaserFrame = () => {
    if (i < 0) {
      next();
      // Play the first scene up to its start without recording
      while (t < scene.start - 1 / 30) { scene.tick(t); G.step(STEP); t += STEP; }
    }
    if (!scene) return null;
    for (let k = 0; k < PER_FRAME; k++) { scene.tick(t); G.step(STEP); t += STEP; }
    overlay.hidden = true;
    G.draw();
    // Short fade between scenes
    const k = Math.min(1, i === 0 ? 1 : t / 0.12, (scene.len - t) / 0.12); // no fade-in at the very start
    if (k < 1) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - Math.max(0, k);
      ctx.fillStyle = '#1a1430'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();
    }
    const url = cv.toDataURL('image/jpeg', 0.92);
    // The still picture for the game list (before the video starts)
    window.teaserPoster = first;
    first = false;
    if (t >= scene.len) next();
    return url;
  };
  window.teaserInfo = () => ({ scene: i, state: g.state, w: cv.width, h: cv.height });
})();

// Game flow, input and screen layout.
globalThis.SD = globalThis.SD || {};

(() => {
  const Rn = SD.runner, T = SD.tuning, C = SD.content, U = C.ui, view = SD.render.view;
  const $ = (id) => document.getElementById(id);
  const app = $('app'), stage = $('stage'), canvas = $('game');
  const overlay = $('overlay'), toast = $('toast');
  const ctx = canvas.getContext('2d');
  const fmt = SD.render.clockText;
  // Fills in placeholders such as {time}
  const fill = (str, values) => str.replace(/\{(\w+)\}/g, (all, k) => values[k] ?? all);

  // state: title > run > intro > mini > (lapse if lost) > run > exit > end
  // The dev menu starts minigames directly (g.dev) and comes back afterwards.
  const fresh = () => ({
    t: 0, minutes: T.startMinutes, paused: false, player: Rn.newPlayer(), track: Rn.newTrack(),
    mini: null, lapse: null, npc: null, grace: 0, won: 0, lost: 0, bumps: 0, lostTo: new Set(),
    roomT: 0, turnedOnce: false, dev: false, ghost: false,
  });
  const g = { state: 'title', stateT: 0, ...fresh() };

  // ── Input ────────────────────────────────────────────────────
  const miniHeld = new Set();
  let swipe = null; // finger on the screen while running: { id, x0, y0, done }
  const SWIPE = 28; // how far (in CSS pixels) a finger moves for a swipe

  function releaseAll() {
    miniHeld.clear();
    swipe = null;
  }

  // Running: left/right = change lane or take a turn, up = jump, down = slide
  const MOVES = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'slide', KeyS: 'slide',
  };
  const SIDES = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  const CHOICES = { ArrowLeft: 0, KeyA: 0, Digit1: 0, Numpad1: 0, ArrowUp: 1, ArrowDown: 1, KeyW: 1, KeyS: 1, Digit2: 1, Numpad2: 1, ArrowRight: 2, KeyD: 2, Digit3: 2, Numpad3: 2 };

  function move(what) {
    if (g.state !== 'run' || g.paused) return;
    Rn.press(g.player, g.track, what);
  }

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey) return;
    const onButton = e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.code === 'Enter');
    if (onButton) return; // let the focused button handle it
    if (MOVES[e.code]) e.preventDefault();
    if (e.repeat) return;
    SD.audio.unlock();
    if (e.code === 'KeyP' || e.code === 'Escape') { setPaused(!g.paused); return; }
    if (e.code === 'KeyM') { toggleMute(); return; }
    if (!overlay.hidden) {
      if (e.code === 'Space' || e.code === 'Enter') pressPrimary();
      return;
    }
    if (g.state === 'mini') {
      const side = SIDES[e.code] ?? null;
      const choice = CHOICES[e.code];
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp' || e.code === 'KeyW') miniHeld.add(e.code);
      if (side || choice !== undefined || e.code === 'Space' || e.code === 'Enter') g.mini.press(side, choice ?? null);
      return;
    }
    if (MOVES[e.code]) move(MOVES[e.code]);
  });
  addEventListener('keyup', (e) => { miniHeld.delete(e.code); });

  // Swipe anywhere while running. In minigames the whole screen is the button.
  app.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') document.body.classList.add('touch');
    SD.audio.unlock();
    if (g.paused || !overlay.hidden || e.target.closest('button, a')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (g.state === 'run') {
      e.preventDefault();
      swipe = { id: e.pointerId, x0: e.clientX, y0: e.clientY, done: false };
      try { app.setPointerCapture(e.pointerId); } catch { /* not supported */ }
      return;
    }
    if (g.state !== 'mini') return;
    e.preventDefault();
    miniHeld.add('p' + e.pointerId);
    const box = stage.getBoundingClientRect();
    const k = (e.clientX - box.left) / box.width;
    g.mini.press(k < 0.5 ? 'left' : 'right', Math.max(0, Math.min(2, Math.floor(k * 3))));
  });
  app.addEventListener('pointermove', (e) => {
    if (!swipe || e.pointerId !== swipe.id || swipe.done) return;
    const dx = e.clientX - swipe.x0, dy = e.clientY - swipe.y0;
    if (Math.hypot(dx, dy) < SWIPE) return;
    swipe.done = true;
    move(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'jump' : 'slide'));
  });
  for (const type of ['pointerup', 'pointercancel']) {
    addEventListener(type, (e) => {
      miniHeld.delete('p' + e.pointerId);
      // A short tap without swiping jumps
      if (swipe && e.pointerId === swipe.id) { if (!swipe.done && type === 'pointerup') move('jump'); swipe = null; }
    });
  }
  addEventListener('contextmenu', (e) => { if (e.target.closest('#app')) e.preventDefault(); });
  addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });

  // ── Overlay screens ──────────────────────────────────────────
  let overlayAt = 0;
  let primary = null;

  function button(label, fn, cls) {
    const b = document.createElement('button');
    b.textContent = label;
    if (cls) b.className = cls;
    // Short delay so a late tap doesn't skip the screen
    b.addEventListener('click', () => { if (performance.now() - overlayAt > 400) { SD.audio.unlock(); fn(b); } });
    return b;
  }

  // parts: [tag, text, className], buttons: [label, fn]
  function showOverlay(kind, parts, buttons) {
    overlay.className = kind;
    const card = $('card');
    card.replaceChildren();
    for (const [tag, str, cls] of parts) {
      if (!str) continue;
      const el = document.createElement(tag);
      el.textContent = str;
      if (cls) el.className = cls;
      card.append(el);
    }
    const row = document.createElement('div');
    row.className = 'buttons';
    buttons.forEach(([label, fn], i) => row.append(button(label, fn, i === 0 ? 'primary' : '')));
    card.append(row);
    primary = row.querySelector('.primary');
    overlay.hidden = false;
    overlayAt = performance.now();
    card.scrollTop = 0;
    return card;
  }
  const hideOverlay = () => { overlay.hidden = true; primary = null; };
  const pressPrimary = () => { if (primary) primary.click(); };

  let toastTimer = 0;
  function showToast(str) {
    toast.textContent = str;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
  }

  // ── Game flow ────────────────────────────────────────────────
  function setState(s) {
    g.state = s;
    g.stateT = 0;
    app.dataset.state = s;
    releaseAll();
  }

  const getBest = () => { try { const b = parseFloat(localStorage.getItem('sd-best-v4')); return Number.isFinite(b) ? b : null; } catch { return null; } };

  function title() {
    setState('title');
    const best = getBest();
    const card = showOverlay('title', [
      ['h1', C.title],
      ['p', C.tagline],
      ['p', C.intro, 'small'],
      ['p', U.controls, 'small keys'],
      ['p', U.touchControls, 'small touchonly'],
      ['p', best !== null ? fill(U.best, { time: fmt(best) }) : '', 'best'],
    ], [[U.start, () => start()]]);
    // Link to the workshop gallery, and the dev mode
    const links = document.createElement('div');
    links.className = 'links';
    const link = document.createElement('a');
    link.href = 'https://mariofuest.github.io/krea-vibe/';
    link.textContent = U.allGames;
    link.className = 'gallery';
    links.append(link, button(U.dev, devMenu, 'gallery'));
    card.append(links);
  }

  function start(ghost = false) {
    Object.assign(g, fresh(), { ghost });
    toast.hidden = true;
    hideOverlay();
    setState('run');
    g.roomT = 0;
    if (getBest() === null) showToast(U.firstHint);
  }

  // Dev mode: every minigame as a button
  function devMenu(_, note) {
    setState('dev');
    Object.assign(g, { dev: true, mini: null, minutes: T.startMinutes });
    const card = showOverlay('dev', [['h2', U.devTitle], ['p', note || U.devText, note ? 'best' : 'small']],
      [[U.devWalk, () => start(true)], [U.devBack, title]]);
    const list = document.createElement('div');
    list.className = 'devlist';
    for (const [fam, ids] of Object.entries(SD.families)) {
      const row = document.createElement('div');
      row.className = 'buttons';
      for (const id of ids) row.append(button(C.events[id].title, () => { hideOverlay(); playMini(id); }));
      list.append(row);
    }
    card.insertBefore(list, card.querySelector('.buttons'));
  }

  function playMini(id) {
    g.mini = SD.minigames[id]();
    $('how').textContent = g.mini.text.how;
    setState('mini');
  }

  function caught(n) {
    g.npc = n;
    const id = SD.pick(SD.families[n.fam]);
    setState('intro');
    SD.audio.play('caught');
    const txt = C.events[id], invites = txt.invites || C.events[n.fam].invites;
    toast.hidden = true;
    showOverlay('intro', [
      ['h2', txt.title],
      ['p', `„${SD.pick(invites)}“`, 'quote'],
      ['p', txt.how],
      ['p', txt.keys, 'small keys'],
    ], [[U.startMini, () => { hideOverlay(); playMini(id); }]]);
  }

  function afterMini() {
    g.player.v = T.runner.speedAfterMini;
    g.grace = T.graceSeconds;
    setState('run');
  }

  function miniDone() {
    const m = g.mini;
    if (g.dev && !g.npc) {
      SD.audio.play(m.result === 'win' ? 'win' : 'lose');
      g.mini = null;
      devMenu(null, fill(m.result === 'win' ? U.devWon : U.devLost, { name: m.text.title }));
      return;
    }
    const n = g.npc;
    n.state = 'done';
    g.npc = null;
    if (m.result === 'win') {
      SD.audio.play('win');
      g.won++;
      g.mini = null;
      afterMini();
      showToast(m.text.win);
      return;
    }
    // Lost: the clock races ahead while you stay, then you carry on from here.
    SD.audio.play('lose');
    g.lost++;
    g.lostTo.add(n.i);
    g.lapse = { id: m.id, text: m.loseText, from: g.minutes, nextTick: 0.5 };
    g.mini = null;
    setState('lapse');
  }

  function stepLapse() {
    const l = g.lapse, k = Math.min(1, g.stateT / T.lapseSeconds);
    g.minutes = l.from + T.lapseMinutes * k * k * (3 - 2 * k); // slow, fast, slow
    if (g.stateT >= l.nextTick) {
      l.nextTick += l.id.startsWith('dance') ? 0.4 : 0.2;
      SD.audio.play(l.id.startsWith('dance') ? 'beat' : 'tick');
    }
    if (k < 1) return;
    g.lapse = null;
    afterMini();
    showToast(fill(U.keepGoing, { time: fmt(g.minutes) }));
  }

  function endingFor(minutes) {
    const abs = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); const v = h * 60 + m; return v < 12 * 60 ? v + 1440 : v; };
    return C.endings.find((e) => !e.before || minutes < abs(e.before)) || C.endings[C.endings.length - 1];
  }

  function finish() {
    setState('end');
    SD.audio.play('end');
    const best = getBest();
    const counts = !g.ghost;
    const isBest = counts && (best === null || g.minutes < best);
    if (isBest) { try { localStorage.setItem('sd-best-v4', String(g.minutes)); } catch { /* storage unavailable */ } }
    const ending = endingFor(g.minutes);
    showOverlay('end', [
      ['p', U.exitAt, 'small'],
      ['h1', fmt(g.minutes), 'time'],
      ['h2', ending.title],
      ['p', ending.text],
      ['p', fill(U.stats, { dodged: g.track.things.filter((o) => o.state === 'passed').length, won: g.won, lost: g.lost, bumps: g.bumps }), 'small'],
      ['p', isBest ? U.newBest : best !== null ? fill(U.best, { time: fmt(best) }) : '', 'best'],
    ], [[U.again, () => start()], [U.share, (b) => share(b, ending)]]);
  }

  async function share(btn, ending) {
    let str = fill(C.share, { time: fmt(g.minutes), ending: ending.title });
    if (location.protocol.startsWith('http')) str += ' ' + location.href;
    try {
      if (navigator.share && document.body.classList.contains('touch')) { await navigator.share({ text: str }); return; }
      await navigator.clipboard.writeText(str);
      btn.textContent = U.copied;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      prompt(U.copyPrompt, str);
    }
  }

  // The pause screen only appears while the clock is running
  function setPaused(on) {
    if (on === g.paused || (on && !['run', 'mini', 'lapse'].includes(g.state))) return;
    g.paused = on;
    releaseAll();
    if (on) {
      const back = g.dev && !g.npc && g.state === 'mini';
      showOverlay('pause', [['h2', U.pause], ['p', fill(U.pausedAt, { time: fmt(g.minutes) })]],
        [[U.resume, () => setPaused(false)], [back ? U.devBack : U.restart, () => { g.paused = false; if (back) devMenu(); else start(g.ghost); }]]);
    } else hideOverlay();
  }

  function toggleMute() { $('mute').textContent = SD.audio.toggle() ? U.soundOff : U.soundOn; }
  $('mute').textContent = SD.audio.muted ? U.soundOff : U.soundOn;
  $('pause').textContent = U.pause;
  $('taphere').textContent = U.tapHere;
    $('mute').addEventListener('click', (e) => { toggleMute(); e.currentTarget.blur(); });
  $('pause').addEventListener('click', (e) => { setPaused(!g.paused); e.currentTarget.blur(); });

  // ── Loop ─────────────────────────────────────────────────────
  function step(dt) {
    g.stateT += dt;
    g.t += dt;
    if (g.state === 'title') return;
    if (g.state === 'run') {
      g.minutes += dt * T.minutesPerSecond;
      g.grace = Math.max(0, g.grace - dt);
      g.roomT += dt;
      const R = T.runner;
      for (const ev of Rn.step(g.player, g.track, dt, g.grace > 0 || g.ghost)) {
        if (ev.room !== undefined) g.roomT = 0;
        if (ev.turned) { g.turnedOnce = true; SD.audio.play('good'); }
        if (ev.bump) {
          const extra = ev.bump === 'wall' ? R.wallMinutes : R.stumbleMinutes;
          g.minutes += extra;
          g.bumps++;
          SD.audio.play('bad');
          showToast(fill(C.runner.bump[ev.bump], { min: extra }));
        }
        if (ev.hit) { caught(ev.hit); return; }
        if (ev.bed) { setState('exit'); SD.audio.play('win'); return; }
      }
    } else if (g.state === 'mini') {
      g.minutes += dt * T.minutesPerSecond;
      const m = g.mini;
      m.held = miniHeld.size > 0;
      m.update(dt);
      if (m.sound) { SD.audio.play(m.sound); m.sound = null; }
      if (m.result) miniDone();
    } else if (g.state === 'lapse') stepLapse();
    else if (g.state === 'exit' && g.stateT > 1.6) finish();
  }

  let last = 0, acc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= Rn.STEP) {
      acc -= Rn.STEP;
      if (!g.paused) step(Rn.STEP);
    }
    draw();
  }
  function draw() {
    ctx.setTransform(canvas.width / view.W, 0, 0, canvas.height / view.H, 0, 0);
    SD.render.frame(ctx, g);
  }

  // Landscape fills the screen. Portrait puts the scene on top and leaves room below for your thumb.
  function resize() {
    const cs = getComputedStyle(app);
    const w = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = app.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (w <= 0 || h <= 0) return;
    const portrait = h > w;
    app.classList.toggle('portrait', portrait);
    view.portrait = portrait;
    view.W = portrait ? 640 : Math.round(Math.max(640, Math.min(1200, (w / h) * view.H)));
    const scale = Math.min(w / view.W, (portrait ? h - 190 : h) / view.H);
    view.right = portrait ? 20 : 185 / scale;
    const cw = Math.floor(view.W * scale), ch = Math.floor(view.H * scale);
    stage.style.width = cw + 'px';
    stage.style.height = ch + 'px';
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    draw();
  }
  addEventListener('resize', resize);
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');

  SD.game = { g, start, caught, miniDone, finish, step, draw, resize, devMenu, playMini };
  title();
  resize();
  if (new URLSearchParams(location.search).has('dev')) devMenu();
  if (document.fonts) {
    document.fonts.load('20px "Jersey 20"', 'Aő').then(draw, () => {});
  }
  requestAnimationFrame((now) => { last = now; loop(now); });
})();

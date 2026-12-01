// Game flow, input and screen layout.
globalThis.SD = globalThis.SD || {};

(() => {
  const L = SD.level, T = SD.tuning, C = SD.content, U = C.ui, view = SD.render.view;
  const $ = (id) => document.getElementById(id);
  const app = $('app'), stage = $('stage'), canvas = $('game'), controls = $('controls');
  const overlay = $('overlay'), toast = $('toast');
  const ctx = canvas.getContext('2d');
  const fmt = SD.render.clockText;
  // Fills in placeholders such as {time}
  const fill = (str, values) => str.replace(/\{(\w+)\}/g, (all, k) => values[k] ?? all);

  // state: title > run > intro > mini > (lapse if lost) > run > exit > end
  // Minigame mode: title > games > mini > games (g.free is true)
  const g = {
    state: 'title', stateT: 0, t: 0, minutes: T.startMinutes, paused: false,
    player: L.newPlayer(), cleared: new Set(), lost: new Set(), mini: null, lapse: null, event: null, free: false,
  };

  // ── Input ────────────────────────────────────────────────────
  const held = { left: new Set(), right: new Set(), jump: new Set() };
  const miniHeld = new Set();
  let jumpPressed = false;

  function releaseAll() {
    for (const k in held) held[k].clear();
    miniHeld.clear();
    jumpPressed = false;
    document.querySelectorAll('#controls button').forEach((b) => b.classList.remove('down'));
  }
  function hold(action, source, down) {
    if (!down) { held[action].delete(source); return; }
    if (action === 'jump' && g.state === 'run' && !g.paused) jumpPressed = true;
    held[action].add(source);
  }

  const KEYS = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  };
  const CHOICES = { ArrowLeft: 0, Digit1: 0, Numpad1: 0, ArrowUp: 1, ArrowDown: 1, Digit2: 1, Numpad2: 1, ArrowRight: 2, Digit3: 2, Numpad3: 2 };

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target instanceof HTMLInputElement) return; // typing a name for the high score list
    const onButton = e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.code === 'Enter');
    if (onButton) return; // let the focused button handle it
    if (KEYS[e.code] || e.code === 'ArrowDown') e.preventDefault();
    if (e.repeat) return;
    SD.audio.unlock();
    if (e.code === 'KeyP' || e.code === 'Escape') { setPaused(!g.paused); return; }
    if (e.code === 'KeyM') { toggleMute(); return; }
    if (!overlay.hidden) {
      if (e.code === 'Space' || e.code === 'Enter') pressPrimary();
      return;
    }
    if (g.state === 'mini') {
      const action = KEYS[e.code];
      const choice = CHOICES[e.code];
      if (action === 'jump' || e.code === 'Enter') miniHeld.add(e.code);
      if (action || choice !== undefined || e.code === 'Enter') {
        g.mini.press(action === 'left' || action === 'right' ? action : null, choice ?? null);
      }
      return;
    }
    if (KEYS[e.code]) hold(KEYS[e.code], e.code, true);
  });
  addEventListener('keyup', (e) => {
    miniHeld.delete(e.code);
    if (KEYS[e.code]) hold(KEYS[e.code], e.code, false);
  });

  // On-screen buttons. Fingers can slide between ← and →.
  const touching = new Map(); // pointerId → button
  function setTouch(id, btn) {
    const old = touching.get(id);
    if (old === btn) return;
    if (old) {
      hold(old.dataset.act, 'p' + id, false);
      if (![...touching].some(([k, b]) => k !== id && b === old)) old.classList.remove('down');
    }
    if (btn) { touching.set(id, btn); hold(btn.dataset.act, 'p' + id, true); btn.classList.add('down'); } else touching.delete(id);
  }
  controls.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('button');
    if (!btn || g.state !== 'run') return;
    e.preventDefault();
    SD.audio.unlock();
    try { controls.setPointerCapture(e.pointerId); } catch { /* not supported */ }
    setTouch(e.pointerId, btn);
  });
  controls.addEventListener('pointermove', (e) => {
    const old = touching.get(e.pointerId);
    if (!old || old.dataset.act === 'jump') return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const btn = el && el.closest('#controls button');
    if (btn && btn.dataset.act !== 'jump') setTouch(e.pointerId, btn);
  });

  // In minigames, the whole screen is the button
  app.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') document.body.classList.add('touch');
    SD.audio.unlock();
    if (g.state !== 'mini' || g.paused || !overlay.hidden || e.target.closest('button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    miniHeld.add('p' + e.pointerId);
    const box = stage.getBoundingClientRect();
    const k = (e.clientX - box.left) / box.width;
    g.mini.press(k < 0.5 ? 'left' : 'right', Math.max(0, Math.min(2, Math.floor(k * 3))));
  });
  for (const type of ['pointerup', 'pointercancel']) {
    addEventListener(type, (e) => { miniHeld.delete('p' + e.pointerId); setTouch(e.pointerId, null); });
  }
  addEventListener('contextmenu', (e) => { if (e.target.closest('#app')) e.preventDefault(); });
  addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });

  // ── Overlay screens ──────────────────────────────────────────
  let overlayAt = 0;
  let primary = null;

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
  function button(label, fn, cls) {
    const b = document.createElement('button');
    b.textContent = label;
    if (cls) b.className = cls;
    // Short delay so a late jump tap doesn't skip the screen
    b.addEventListener('click', () => { if (performance.now() - overlayAt > 400) { SD.audio.unlock(); fn(b); } });
    return b;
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
    touching.clear();
    releaseAll();
  }

  const getBest = () => { try { const b = parseFloat(localStorage.getItem('sd-best-v2')); return Number.isFinite(b) ? b : null; } catch { return null; } };

  // Minigame mode and gallery link: only while developing on this computer
  const DEV = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

  function title() {
    setState('title');
    const best = getBest();
    g.free = false;
    const card = showOverlay('title', [
      ['h1', C.title],
      ['p', C.tagline],
      ['p', C.intro, 'small'],
      ['p', U.controls, 'small keys'],
      ['p', best !== null ? fill(U.best, { time: fmt(best) }) : '', 'best'],
    ], [[U.start, start], [U.scoresTitle, board], ...(DEV ? [[U.games, () => games()]] : [])]);
    if (!DEV) return;
    // Link to the workshop gallery
    const link = document.createElement('a');
    link.href = 'https://mariofuest.github.io/krea-vibe/';
    link.textContent = U.allGames;
    link.className = 'gallery';
    card.append(link);
  }

  // The high score list, opened from the title screen
  function board() {
    SD.scores.board(showOverlay('board', [['h2', U.scoresTitle]], [[U.gamesBack, title]]));
  }

  // Minigame mode: play any minigame directly, then come back to this list
  function games(note) {
    setState('games');
    Object.assign(g, { free: true, mini: null, minutes: T.startMinutes });
    const ids = Object.values(SD.families).flat();
    const card = showOverlay('games', [['h2', U.gamesTitle], ['p', note || U.gamesText, note ? 'best' : 'small']],
      [[U.gamesRandom, () => { hideOverlay(); playMini(SD.pick(ids)); }], [U.gamesBack, title]]);
    const list = document.createElement('div');
    list.className = 'devlist';
    for (const fam of Object.keys(SD.families)) {
      const row = document.createElement('div');
      row.className = 'buttons';
      for (const id of SD.families[fam]) row.append(button(C.events[id].title, () => { hideOverlay(); playMini(id); }));
      list.append(row);
    }
    card.insertBefore(list, card.querySelector('.buttons'));
  }

  function playMini(id) {
    g.mini = SD.minigames[id]();
    $('how').textContent = g.mini.text.how;
    setState('mini');
  }

  function start() {
    SD.scores?.countRun(); // attempts in the high score list (the tests run without it)
    L.shuffleRooms();
    Object.assign(g, {
      t: 0, minutes: T.startMinutes, paused: false, player: L.newPlayer(),
      cleared: new Set(), lost: new Set(), mini: null, lapse: null, event: null, free: false,
    });
    toast.hidden = true;
    hideOverlay();
    setState('run');
  }

  // Caught: one of the event's minigame versions, picked at random.
  // fork: you picked it at the fork. Its room is removed once the minigame covers the level.
  function caught(e, fork = false) {
    g.event = e;
    setState('intro');
    SD.audio.play('caught');
    const id = SD.pick(SD.families[e.id]);
    const txt = C.events[id], invites = txt.invites || C.events[e.id].invites;
    toast.hidden = true;
    showOverlay('intro', [
      ['h2', txt.title],
      ['p', `\u201e${SD.pick(invites)}\u201c`, 'quote'],
      ['p', txt.how],
      ['p', txt.keys, 'small keys'],
    ], [[U.startMini, () => { hideOverlay(); playMini(id); if (fork) L.removeRoom(e.id); }]]);
  }

  function miniDone() {
    const m = g.mini;
    if (g.free) {
      SD.audio.play(m.result === 'win' ? 'win' : 'lose');
      g.mini = null;
      games(fill(m.result === 'win' ? U.gamesWon : U.gamesLost, { name: m.text.title }));
      return;
    }
    if (m.result === 'win') {
      SD.audio.play('win');
      g.cleared.add(m.family);
      g.mini = null;
      Object.assign(g.player, { vx: 0, buffer: 0 });
      setState('run');
      showToast(m.text.win);
      return;
    }
    // Lost: the clock races ahead while you stay, then you carry on from here.
    // The event is over for the night, so it can't catch you again.
    SD.audio.play('lose');
    g.lapse = { id: m.id, fam: m.family, text: m.loseText, from: g.minutes, nextTick: 0.5 };
    g.mini = null;
    setState('lapse');
  }

  function stepLapse() {
    const l = g.lapse, k = Math.min(1, g.stateT / T.lapseSeconds);
    g.minutes = l.from + T.lapseMinutes * k * k * (3 - 2 * k); // slow, fast, slow
    if (g.stateT >= l.nextTick) {
      l.nextTick += l.fam === 'dance' ? 0.4 : 0.2;
      SD.audio.play(l.fam === 'dance' ? 'beat' : 'tick');
    }
    if (k < 1) return;
    g.cleared.add(l.fam);
    g.lost.add(l.fam);
    g.lapse = null;
    Object.assign(g.player, { vx: 0, buffer: 0 });
    setState('run');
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
    const isBest = best === null || g.minutes < best;
    if (isBest) { try { localStorage.setItem('sd-best-v2', String(g.minutes)); } catch { /* storage unavailable */ } }
    const ending = endingFor(g.minutes);
    const lost = g.lost.size, won = g.cleared.size - lost, dodged = L.events.filter((e) => !g.cleared.has(e.id)).length;
    showOverlay('end', [
      ['p', U.exitAt, 'small'],
      ['h1', fmt(g.minutes), 'time'],
      ['h2', ending.title],
      ['p', ending.text],
      ['p', fill(U.stats, { dodged, won, lost }), 'small'],
      ['p', isBest ? U.newBest : fill(U.best, { time: fmt(best) }), 'best'],
    ], [[U.again, start], [U.share, (b) => share(b, ending)]]);
    SD.scores.show($('card'), g.minutes);
  }

  async function share(button, ending) {
    let str = fill(C.share, { time: fmt(g.minutes), ending: ending.title });
    if (location.protocol.startsWith('http')) str += ' ' + location.href;
    try {
      if (navigator.share && document.body.classList.contains('touch')) { await navigator.share({ text: str }); return; }
      await navigator.clipboard.writeText(str);
      button.textContent = U.copied;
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
    touching.clear();
    if (on) {
      showOverlay('pause', [['h2', U.pause], ['p', fill(U.pausedAt, { time: fmt(g.minutes) })]],
        [[U.resume, () => setPaused(false)], g.free
          ? [U.gamesBack, () => { g.paused = false; games(); }]
          : [U.restart, () => { g.paused = false; start(); }]]);
    } else hideOverlay();
  }

  function toggleMute() { $('mute').textContent = SD.audio.toggle() ? U.soundOff : U.soundOn; }
  $('mute').textContent = SD.audio.muted ? U.soundOff : U.soundOn;
  $('pause').textContent = U.pause;
  $('taphere').textContent = U.tapHere;
  controls.querySelector('[data-act=jump]').textContent = U.jump;
  controls.querySelector('[data-act=left]').setAttribute('aria-label', U.left);
  controls.querySelector('[data-act=right]').setAttribute('aria-label', U.right);
  $('mute').addEventListener('click', (e) => { toggleMute(); e.currentTarget.blur(); });
  $('pause').addEventListener('click', (e) => { setPaused(!g.paused); e.currentTarget.blur(); });

  // ── Loop ─────────────────────────────────────────────────────
  function step(dt) {
    g.stateT += dt;
    if (g.state === 'title' || g.state === 'end' || g.state === 'games') { g.t += dt; return; }
    if (g.state === 'run') {
      g.t += dt;
      g.minutes += dt * T.minutesPerSecond;
      const p = g.player;
      const input = { left: held.left.size > 0, right: held.right.size > 0, jump: held.jump.size > 0, jumpPressed };
      jumpPressed = false;
      const x0 = p.x;
      if (L.stepPlayer(p, input, dt)) SD.audio.play('jump');
      // The fork: the side you pass on picks the minigame, and that minigame's room is removed
      const f = L.forkCrossed(p, x0, p.x);
      if (f) {
        f.done = true;
        f.took = L.forkSide(p);
        caught({ id: f[f.took] }, true);
        return;
      }
      if (p.x >= L.DOOR_X + 30) { p.vx = 0; setState('exit'); SD.audio.play('win'); return; }
      const e = L.caughtBy(p, g.t, g.cleared);
      if (e) caught(e);
    } else if (g.state === 'mini') {
      g.minutes += dt * T.minutesPerSecond;
      const m = g.mini;
      m.held = miniHeld.size > 0;
      m.update(dt);
      if (m.sound) { SD.audio.play(m.sound); m.sound = null; }
      if (m.result) miniDone();
    } else if (g.state === 'lapse') stepLapse();
    else if (g.state === 'exit' && g.stateT > 1.4) finish();
  }

  let last = 0, acc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= L.STEP) {
      acc -= L.STEP;
      if (!g.paused) step(L.STEP);
    }
    draw();
  }
  function draw() {
    ctx.setTransform(canvas.width / view.W, 0, 0, canvas.height / view.H, 0, 0);
    SD.render.frame(ctx, g);
  }

  // Landscape fills the screen. Portrait puts the scene on top and the buttons below.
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

  SD.game = { g, start, caught, miniDone, finish, step, draw, resize, games, playMini };
  title();
  resize();
  if (DEV && new URLSearchParams(location.search).has('games')) games();
  if (document.fonts) {
    document.fonts.load('20px "Jersey 20"', 'A\u0151').then(draw, () => {});
  }
  requestAnimationFrame((now) => { last = now; loop(now); });
})();

// Drawing for the minigames in minigames2.js, and their lost-hour animations.
// The scene is 540 high, W wide (640 to 1200). Keep y 490–540 free for the instructions.
globalThis.SD = globalThis.SD || {};

(() => {
  const D = SD.draw;
  const { R, text, wrapped, panel, bar, person, PLAYER, CAST, pips, INK, CREAM, AMBER, GREEN, RED, BLUE } = D;
  const H = 540;
  let c;
  const ease = (k) => k * k * (3 - 2 * k);
  const CARD_COLORS = [RED, GREEN, BLUE, AMBER];

  // Arrow for the dance steps. lane 0 = left, 1 = down, 2 = up, 3 = right
  const LANE_COLORS = [BLUE, GREEN, AMBER, RED];
  function stepArrow(x, y, lane, col, s) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.rotate([Math.PI, Math.PI / 2, -Math.PI / 2, 0][lane]);
    c.scale(s, s);
    const shape = [[-26, -9], [2, -9], [2, -24], [28, 0], [2, 24], [2, 9], [-26, 9]];
    for (const [w, fill] of [[6, INK], [0, col]]) {
      c.fillStyle = fill;
      c.beginPath();
      shape.forEach(([a, b], i) => { const px = a + Math.sign(a) * w, py = b + Math.sign(b) * w; if (i) c.lineTo(px, py); else c.moveTo(px, py); });
      c.closePath(); c.fill();
    }
    c.restore();
  }

  // The player dancing the steps: ← step left, → step right, ↑ arms up, ↓ squat.
  // Two at once are combined. After a mistake: stumbling.
  function dancer(g, W) {
    const x0 = W / 2, feet = 340, s = 2.4;
    const since = g.t - g.move.at, k = since < 0.35 ? 1 - since / 0.35 : 0;
    const has = (l) => k > 0 && g.move.lanes.includes(l);
    c.globalAlpha = 0.35; R(x0 - 40, feet - 4, 80, 10, INK); c.globalAlpha = 1;
    if (g.t - g.oopsAt < 0.6) {
      const w = Math.sin(g.t * 26) * 0.3;
      person(x0 + Math.sin(g.t * 13) * 10, feet, { ...PLAYER, scale: s, rot: w, pose: 'reach', face: w > 0 ? 1 : -1 });
      text(g.text.oops, x0, feet - 190, 36, RED, { bold: true });
      [0, 1, 2].forEach((i) => { const a = g.t * 7 + i * 2.1; text('*', x0 + Math.cos(a) * 46, feet - 170 + Math.sin(a) * 10, 30, AMBER, { bold: true }); });
      return;
    }
    const dx = ((has(3) ? 1 : 0) - (has(0) ? 1 : 0)) * 34 * k;
    const hop = has(2) ? 24 * k : Math.abs(Math.sin(g.t * 8)) * 4;
    const squat = has(1) ? 1 - 0.28 * k : 1;
    const pose = has(2) ? 'up' : has(0) || has(3) ? 'reach' : Math.floor(g.t * 3) % 2 ? 'up' : undefined;
    c.save();
    c.translate(x0 + dx, feet - hop);
    c.scale(1, squat);
    person(0, 0, { ...PLAYER, scale: s, pose, face: has(0) ? -1 : 1, walk: k > 0, t: g.t });
    c.restore();
  }

  function scoreRow(g, W, y = 98) {
    pips(g.right, g.cfg.right, 30, y, GREEN);
    pips(g.wrong, g.cfg.wrong, W - 30 - g.cfg.wrong * 32 + 14, y, RED);
  }

  function nightSky(W, t, h = 420) {
    R(0, 0, W, h, '#141a45');
    R(0, h * 0.55, W, h * 0.45, '#1b2357');
    for (let k = 0; k < 70; k++) {
      const x = (k * k * 37 + k * 211) % W, y = (k * k * 53 + k * 97) % (h - 40);
      R(x, y, k % 7 === 0 ? 4 : 2, k % 7 === 0 ? 4 : 2, Math.sin(t * 2 + k) > -0.7 ? CREAM : '#4a528f');
    }
  }

  // Simple big head for the clocktower players. look: null | 'eyes' | 'twitch'
  function head(x, y, o, look, demon) {
    const dx = look === 'twitch' ? Math.sin(Date.now() / 30) * 4 : 0;
    x += dx;
    R(x - 52, y + 40, 104, 70, INK); R(x - 48, y + 44, 96, 66, o.shirt);
    panel(x - 38, y - 38, 76, 78, o.skin, INK, 5);
    R(x - 38, y - 38, 76, 20, o.hair); R(x - 38, y - 18, 10, 20, o.hair); R(x + 28, y - 18, 10, 20, o.hair);
    if (look === 'eyes') { R(x - 22, y - 6, 14, 12, CREAM); R(x + 8, y - 6, 14, 12, CREAM); R(x - 18, y - 3, 7, 7, RED); R(x + 12, y - 3, 7, 7, RED); }
    else { R(x - 22, y, 14, 4, INK); R(x + 8, y, 14, 4, INK); }
    R(x - 10, y + 20, 20, 4, INK);
    if (demon) { R(x - 36, y - 56, 12, 20, RED); R(x + 24, y - 56, 12, 20, RED); R(x - 32, y - 64, 6, 10, RED); R(x + 26, y - 64, 6, 10, RED); }
  }

  function unoCard(x, y, w, h, card, edge = INK, lift = 0) {
    panel(x, y - lift, w, h, CARD_COLORS[card.color], edge, 6);
    panel(x + 12, y + 14 - lift, w - 24, h - 28, CREAM, INK, 4);
    text(String(card.num), x + w / 2, y + h / 2 - lift, h * 0.5, CARD_COLORS[card.color], { bold: true });
  }

  Object.assign(D.DRAW, {
    cards2(g, W) {
      R(0, 0, W, H, '#256b4b');
      for (let x = 0; x < W; x += 60) for (let y = 0; y < H; y += 60) R(x + 28, y + 28, 4, 4, '#2f8059');
      scoreRow(g, W);
      text(g.text.pile, W / 2, 96, 22, CREAM, { bold: true });
      unoCard(W / 2 - 60, 114, 120, 160, g.pile);
      if (!g.answer) bar(W / 2 - 60, 288, 120, 8, 1 - g.cardT / g.cfg.cardTime, AMBER);
      ['left', 'right'].forEach((side, i) => {
        const x = W / 2 + (i ? 60 : -210), a = g.answer;
        const edge = a && (a.side === side || (!a.ok && g.goodSide === side)) ? (g.goodSide === side ? GREEN : RED) : INK;
        unoCard(x, 312, 150, 166, g.hand[i], edge, a && a.side === side && a.ok ? 20 : 0);
        D.arrow(i ? x + 182 : x - 32, 395, side, CREAM);
      });
    },
    dance(g, W) {
      R(0, 0, W, H, '#33245f');
      for (let k = 0; k < 5; k++) { c.globalAlpha = 0.14; R((W / 5) * k + Math.sin(g.t * 2 + k) * 30, 0, W / 9, H, [RED, AMBER, GREEN, BLUE, '#c774e8'][k]); }
      c.globalAlpha = 1;
      // Score: hits as a bar, mistakes as pips
      bar(30, 100, Math.min(260, W * 0.35), 12, g.hits / g.cfg.goal, GREEN);
      pips(g.misses, g.cfg.wrong, W - 30 - g.cfg.wrong * 32 + 14, 106, RED);
      dancer(g, W);
      // 4 columns, one per screen quarter (that's where you tap on a phone)
      const line = 400, speed = 230, cw = W / 4;
      for (let i = 0; i < 4; i++) {
        const x = cw * (i + 0.5), lit = g.t - g.lit[i] < 0.15;
        c.globalAlpha = 0.45; R(x - Math.min(46, cw * 0.4), 130, Math.min(92, cw * 0.8), 310, INK); c.globalAlpha = 1;
        stepArrow(x, line, i, lit ? CREAM : '#6d5aa8', 1);
      }
      R(W * 0.06, line - 38, W * 0.88, 4, AMBER); R(W * 0.06, line + 34, W * 0.88, 4, AMBER);
      for (const n of g.notes) {
        const y = line - (n.at - g.t) * speed;
        if (n.done === 'hit' || y < 120 || y > 470) continue;
        // Arrows that come together are linked by a bar
        const pair = g.notes.find((m) => m !== n && m.at === n.at);
        if (pair && n.lane < pair.lane && !n.done) { c.globalAlpha = 0.6; R(cw * (n.lane + 0.5), y - 4, cw * (pair.lane - n.lane), 8, CREAM); c.globalAlpha = 1; }
        stepArrow(cw * (n.lane + 0.5), y, n.lane, n.done === 'miss' ? '#57507a' : LANE_COLORS[n.lane], 1);
      }
    },
    dance2(g, W) {
      R(0, 0, W, H, '#241c45');
      // Dance floor tiles move down, so the line seems to move forward
      const step = 60, shift = (g.t * 120) % step, lx = (l) => W / 2 + (l - 2) * Math.min(110, W * 0.15);
      for (let y = 120 - step + shift, r = Math.floor(g.t * 2); y < 490; y += step, r--) {
        for (let l = 0; l < 5; l++) R(lx(l) - Math.min(52, W * 0.07), y, Math.min(104, W * 0.14), step - 6, (l + r) % 2 ? '#33245f' : '#3d2c70');
      }
      for (let k = 0; k < 4; k++) { c.globalAlpha = 0.12; R((W / 4) * k + Math.sin(g.t * 1.5 + k) * 40, 0, W / 10, 490, [RED, AMBER, GREEN, BLUE][k]); }
      c.globalAlpha = 1;
      pips(g.misses, g.cfg.wrong, W - 30 - g.cfg.wrong * 32 + 14, 170, RED);
      // The line: the people further ahead show where it goes next
      const n = 6, gap = g.cfg.gap, at = (k) => ({ x: lx(g.xAt(g.t + k * gap)), y: 430 - k * 48, s: 1.6 - k * 0.12 });
      for (let k = n; k >= 1; k--) {
        const a = at(k), b = at(k - 1);
        if (k > 1) { c.strokeStyle = CAST[(k + 1) % 4].shirt; c.lineWidth = 6 * b.s; c.beginPath(); c.moveTo(b.x, b.y - 36 * b.s); c.lineTo(a.x, a.y - 34 * a.s); c.stroke(); }
        person(a.x, a.y, { ...CAST[k % 4], scale: a.s, back: true, walk: true, t: g.t + k * 0.3, pose: k === n ? 'up' : undefined });
      }
      // Lyrics, karaoke style: the words light up one after the other
      const lines = g.text.lyrics, lt = g.text.lineTime, li = Math.floor(g.t / lt);
      const words = lines[li % lines.length].split(' '), lit = Math.floor(((g.t % lt) / lt) * words.length);
      c.font = `700 30px ${D.FONT}`;
      const space = c.measureText(' ').width, widths = words.map((w) => c.measureText(w).width);
      let lx0 = W / 2 - (widths.reduce((a, b) => a + b, 0) + space * (words.length - 1)) / 2;
      panel(lx0 - 16, 72, W - 2 * lx0 + 32, 44, 'rgba(26,20,48,.75)', INK, 3);
      words.forEach((w, i) => { text(w, lx0, 95 - (i === lit ? 3 : 0), 30, i <= lit ? AMBER : '#8e7cc9', { align: 'left', bold: true }); lx0 += widths[i] + space; });

      // You at the end, arms out to the person in front
      const me = { x: lx(g.x), y: 430 }, front = at(1), slip = g.t - g.slipAt < 0.7;
      const stretch = Math.min(1, g.off / g.cfg.grip);
      if (!slip) {
        c.strokeStyle = stretch > 0.05 ? D.mix('#fff3d6', '#ff6b6b', stretch) : CREAM; c.lineWidth = 9;
        c.beginPath(); c.moveTo(me.x, me.y - 60); c.lineTo(front.x, front.y - 34 * front.s); c.stroke();
      }
      person(me.x, me.y + 40, { ...PLAYER, scale: 1.8, back: true, walk: true, t: g.t, pose: slip ? 'up' : 'reach', rot: slip ? Math.sin(g.t * 20) * 0.25 : 0 });
      if (slip) text(g.text.slip, me.x, me.y - 140, 40, RED, { bold: true });
      else if (stretch > 0.3) text('!', me.x + 50, me.y - 110, 44, RED, { bold: true });
    },
    ai2(g, W) {
      R(0, 0, W, H, '#2f4c54'); R(0, 280, W, 260, '#263d44');
      scoreRow(g, W);
      person(W * 0.12, 270, { ...CAST[3], scale: 2, pose: 'reach' });
      panel(W * 0.24, 130, W * 0.72, 90, CREAM, INK, 5);
      wrapped(g.quote, W * 0.24 + W * 0.36, 175, 26, INK, W * 0.7 - 24, true);
      if (!g.answer) bar(W * 0.24, 236, W * 0.72, 8, 1 - g.roundT / g.cfg.roundTime, AMBER);
      g.options.forEach((opt, i) => {
        const w = W / 3 - 20, x = (W / 3) * i + 10, a = g.answer;
        const col = a ? (opt === g.exit ? GREEN : a.choice === i ? RED : '#6f9aa3') : '#8cc0c8';
        panel(x, 290, w, 170, col, INK, 5);
        wrapped(opt, x + w / 2, 375, 25, INK, w - 20, true);
      });
    },
    drink2(g, W) {
      R(0, 0, W, H, '#8a5f3f'); R(0, 300, W, 190, '#6b4733');
      R(W / 2 - 300, 400, 600, 20, INK); R(W / 2 - 296, 402, 592, 14, '#c98d52');
      scoreRow(g, W);
      person(W / 2, 290, { ...CAST[0], scale: 1.8, pose: g.phase === 'shuffle' ? 'reach' : undefined });
      const slotX = (s) => W / 2 + (s - 1) * 170;
      for (let cup = 0; cup < 3; cup++) {
        let x = slotX(g.slots[cup]), y = 400, lift = 0;
        if (g.swap && (g.swap.a === cup || g.swap.b === cup)) {
          const from = g.slots[cup], to = g.swap.a === cup ? g.slots[g.swap.b] : g.slots[g.swap.a], k = ease(Math.min(1, g.swap.t));
          x = slotX(from) + (slotX(to) - slotX(from)) * k;
          y += Math.sin(k * Math.PI) * 40 * (g.swap.a === cup === g.swap.up ? -1 : 1);
        }
        const show = g.phase === 'show' && cup === g.water;
        const reveal = g.phase === 'reveal' && (cup === g.water || g.cupAt(g.answer.choice) === cup);
        if (show || reveal) lift = 90;
        // What's under the cup
        if (lift) {
          if (cup === g.water) { R(x - 24, y - 50, 48, 50, INK); R(x - 20, y - 46, 40, 44, '#cfeaff'); R(x - 20, y - 30, 40, 28, '#4d8fd1'); }
          else D.beer(x, y, 1.3);
        }
        R(x - 44, y - 104 - lift, 88, 104, INK); R(x - 38, y - 98 - lift, 76, 92, RED); R(x - 38, y - 98 - lift, 76, 12, CREAM); R(x - 26, y - 78 - lift, 10, 60, '#ff9a9a');
        if (g.phase === 'choose') text(String(g.slots[cup] + 1), x, y - 50, 40, CREAM, { bold: true });
      }
      if (g.phase === 'show') text(g.text.water, slotX(g.slots[g.water]), 210, 26, CREAM, { bold: true });
      if (g.phase === 'choose') bar(W / 2 - 120, 452, 240, 8, 1 - g.phaseT / g.cfg.chooseTime, AMBER);
    },
    talk2(g, W) {
      R(0, 0, W, H, '#374167'); R(0, 300, W, 190, '#2b3354'); R(0, 300, W, 4, INK);
      scoreRow(g, W);
      person(W * 0.16, 440, { ...CAST[1], scale: 2.6, pose: g.pause ? undefined : 'reach' });
      const nod = g.nodded && g.t - g.nodT < 0.4 ? 8 : 0;
      person(W * 0.84, 440 + nod, { ...PLAYER, scale: 2.6, face: -1 });
      const bx = W * 0.08, bw = W * 0.84;
      panel(bx, 140, bw, 120, g.interrupt && g.t - g.interrupt < 0.4 ? '#ffd0d0' : CREAM, INK, 5);
      const words = g.words.slice(0, g.shown).join(' ');
      wrapped(words + (g.pause ? '' : ' …'), bx + bw / 2, 200, 30, INK, bw - 30, true);
      if (g.pause && g.nodded === null) {
        c.globalAlpha = 0.5 + 0.5 * Math.sin(g.t * 12);
        text('?', W * 0.84, 250, 50, AMBER, { bold: true });
        c.globalAlpha = 1;
      }
      if (g.nodded) panel(W * 0.84 - 50, 270, 100, 40, GREEN, INK, 4), text(g.text.nod, W * 0.84, 290, 26, INK, { bold: true });
    },
    fryer2(g, W) {
      R(0, 0, W, H, '#738a7c'); R(0, 340, W, 150, '#a7b0a2');
      R(60, 330, W - 120, 24, INK); R(64, 332, W - 128, 18, '#c98d52');
      scoreRow(g, W);
      const sides = { left: W * 0.17, right: W * 0.83 };
      ['left', 'right'].forEach((side, i) => {
        const calling = !g.answer && g.want === side;
        person(sides[side], 330, { ...CAST[i + 1], scale: 2.1, face: i ? -1 : 1, pose: calling ? 'up' : undefined });
        if (calling) D.speech(g.text.call, sides[side], 150, 100);
      });
      person(W / 2, 330, { ...PLAYER, scale: 2.1 });
      // The plate: in front of you, or flying to a side
      let px = W / 2, py = 300;
      if (g.answer && g.answer.side) { const k = Math.min(1, g.plateT / 0.3); px += (sides[g.answer.side] - W / 2) * k; py -= Math.sin(k * Math.PI) * 50; }
      R(px - 50, py, 100, 16, INK); R(px - 46, py + 2, 92, 10, CREAM);
      if (g.kind === 0) for (let k = 0; k < 5; k++) R(px - 30 + k * 12, py - 24 + (k % 2) * 6, 8, 26, AMBER);
      else if (g.kind === 1) { R(px - 24, py - 18, 48, 20, '#c9822f'); R(px - 16, py - 26, 32, 10, '#c9822f'); }
      else { R(px - 28, py - 20, 56, 22, '#e0a044'); R(px - 12, py - 14, 24, 10, INK); }
      if (!g.answer) bar(W / 2 - 100, 380, 200, 10, 1 - g.plateT / g.limit, AMBER);
      D.arrow(46, 440, 'left', CREAM); D.arrow(W - 46, 440, 'right', CREAM);
    },
    stars(g, W) {
      nightSky(W, g.t);
      R(0, 420, W, 70, '#2a2148'); R(0, 400, W, 6, '#8a5a34');
      for (let x = 10; x < W; x += 26) R(x, 404, 5, 30, '#8a5a34');
      scoreRow(g, W);
      // Three stargazers on deckchairs, one per third of the screen
      g.who.forEach((p, i) => {
        const x = W * (i + 0.5) / 3, y = 380;
        R(x - 50, y - 8, 100, 12, '#c2703d'); R(x - 46, y + 4, 8, 30, INK); R(x + 38, y + 4, 8, 30, INK);
        const look = p.state === 'look', yawn = p.state === 'yawn', point = p.state === 'point';
        person(x, y, { ...CAST[i], scale: 1.9, sit: true, back: !(look || yawn), sleepy: p.yawns > 0, pose: point ? 'up' : yawn ? 'up' : undefined, face: i === 2 ? -1 : 1 });
        if (look) { D.speech(g.text.ask[i % g.text.ask.length], x, y - 170, 200); bar(x - 40, y - 140, 80, 6, 1 - (g.t - p.at) / (p.until - p.at), AMBER); }
        if (point) text(g.text.point, x, y - 160, 26, '#8e9ad6', { bold: true, maxW: W / 3 - 20 });
        if (yawn) text(g.text.yawn, x, y - 160, 30, AMBER, { bold: true, maxW: W / 3 - 20 });
        if (p.tired && !yawn) text('z', x + 34, y - 130 - ((g.t * 14 + i * 9) % 20), 22, CREAM, { bold: true });
        if (g.t - g.oopsAt < 0.6 && g.oopsWho === i) text('?!', x, y - 200, 36, RED, { bold: true });
      });
      // You yawn too
      if (g.t - g.yawnAt < 0.8) text(g.text.yawn, W / 2, 140, 44, CREAM, { bold: true });
    },
    stars2(g, W) {
      nightSky(W, g.t, 300);
      R(0, 300, W, 190, '#2a2148'); R(0, 296, W, 6, '#8a5a34');
      scoreRow({ right: g.share, wrong: g.wrong, cfg: { right: g.cfg.goal, wrong: g.cfg.wrong } }, W);
      // Bench with three people, you in the middle
      const cx = W / 2, gap = Math.min(190, W * 0.24), seat = 400;
      R(cx - gap - 90, seat, gap * 2 + 180, 16, '#8a5a34'); R(cx - gap - 80, seat + 16, 10, 60, INK); R(cx + gap + 70, seat + 16, 10, 60, INK);
      const shiver = (side) => g.active.some((u) => u.side === side && g.t - u.at < g.cfg.warn);
      const ppl = [['left', cx - gap, CAST[0]], [null, cx, PLAYER], ['right', cx + gap, CAST[3]]];
      for (const [side, x, look] of ppl) {
        const jig = side && shiver(side) ? Math.sin(g.t * 50) * 3 : 0;
        person(x + jig, seat, { ...look, scale: 1.9, sit: true, sleepy: !side });
        if (side && shiver(side)) text(g.text.brr, x, seat - 170, 30, BLUE, { bold: true });
      }
      // The blanket: it slides towards whoever is winning. Your share decides its middle.
      let pull = 0;
      for (const u of g.active) pull += (u.side === 'left' ? -1 : 1) * g.tugK(u);
      const mid = cx + (pull * 0.5) * gap * 0.6, w = gap * 1.3 + (g.share / g.cfg.goal) * gap * 0.9;
      R(mid - w / 2 - 4, seat - 70, w + 8, 92, INK);
      R(mid - w / 2, seat - 66, w, 84, '#d95d5d');
      for (let k = 0; k < w; k += 28) R(mid - w / 2 + k, seat - 66, 10, 84, '#b84a4a');
      R(mid - w / 2, seat - 40, w, 8, '#f3a712');
      // Arrows show who tugs
      for (const u of g.active) D.arrow(u.side === 'left' ? 46 : W - 46, 230, u.side, g.t - u.at < g.cfg.warn ? AMBER : RED);
      if (g.t - g.oopsAt < 0.8) D.speech(g.text.hey, cx, seat - 190, 220);
      if (g.t - g.gotAt < 0.4) text('+', cx, seat - 160, 40, GREEN, { bold: true });
    },
    stars3(g, W) {
      nightSky(W, g.t);
      R(0, 420, W, 70, '#2a2148'); R(0, 400, W, 6, '#8a5a34');
      for (let x = 10; x < W; x += 26) R(x, 404, 5, 30, '#8a5a34');
      scoreRow(g, W);
      const m = W / 2, a = g.answer, span = Math.min(420, W - 160);
      const col = !a ? CREAM : a.ok ? GREEN : RED;
      // The stars are only joined up once it's clear that the word is a constellation
      const at = g.dots.map((p) => ({ x: m + (p.x - 0.5) * span, y: 142 + p.y * 52 }));
      if (a && g.real) {
        c.strokeStyle = col; c.lineWidth = 4; c.beginPath();
        at.forEach((p, i) => { if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); });
        c.stroke();
      }
      at.forEach((p) => { R(p.x - 8, p.y - 2, 16, 4, AMBER); R(p.x - 2, p.y - 8, 4, 16, AMBER); R(p.x - 4, p.y - 4, 8, 8, CREAM); });
      panel(m - (span + 60) / 2, 216, span + 60, 74, INK, col, 4);
      text(g.word, m, 254, 58, col, { bold: true, maxW: span + 30 });
      if (!a) bar(m - 100, 310, 200, 8, 1 - g.wordT / g.limit, AMBER);
      else if (a.tapped || !a.ok) text(g.real ? g.text.isReal : g.text.isFake, m, 318, 34, col, { bold: true });
      // Two stargazers and you, seen from behind. You point when you tap.
      [-130, 130].forEach((dx, i) => person(m + dx, 470, { ...CAST[i ? 3 : 2], scale: 1.8, back: true, face: i ? -1 : 1 }));
      person(m, 470, { ...PLAYER, scale: 1.8, back: true, pose: a && a.tapped ? 'up' : undefined });
    },
    clock(g, W) {
      const night = g.phase === 'night';
      R(0, 0, W, H, night ? '#1a1430' : '#5c4b63');
      c.fillStyle = night ? '#f7ecc0' : '#ffd98a'; c.beginPath(); c.arc(W - 110, 100, 30, 0, Math.PI * 2); c.fill();
      if (night) { c.fillStyle = '#1a1430'; c.beginPath(); c.arc(W - 96, 92, 28, 0, Math.PI * 2); c.fill(); }
      scoreRow(g, W);
      text(night ? g.text.night : g.text.day, W / 2, 140, 34, night ? '#8e9ad6' : AMBER, { bold: true, maxW: W - 60 });
      const xs = [W * 0.2, W * 0.5, W * 0.8];
      xs.forEach((x, i) => {
        const look = g.look(i), shown = g.phase === 'reveal' && i === g.demon;
        head(x, 280, CAST[i], look, shown);
        const a = g.answer, col = a && (a.choice === i || shown) ? (i === g.demon ? GREEN : RED) : CREAM;
        panel(x - 70, 410, 140, 34, col, INK, 4);
        text(g.text.roles[i], x, 427, 22, INK, { bold: true, maxW: 130 });
      });
      if (g.phase === 'day') bar(W / 2 - 120, 462, 240, 8, 1 - g.phaseT / g.cfg.chooseTime, AMBER);
    },
    clock2(g, W) {
      R(0, 0, W, H, '#5c2340');
      scoreRow(g, W);
      const cx = W / 2, cy = 268, r = 128;
      c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, r + 14, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f6ead0'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
      // Your window at the bottom
      const win = g.cfg.window * g.speed;
      c.fillStyle = 'rgba(123,216,143,.55)'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, Math.PI / 2 - win, Math.PI / 2 + win); c.closePath(); c.fill();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 2, x = cx + Math.cos(a) * (r + 46), y = cy + Math.sin(a) * (r + 40);
        if (k === 0) { panel(x - 30, y - 20, 60, 40, AMBER, INK, 4); text(g.text.you, x, y, 24, INK, { bold: true }); }
        else { R(x - 14, y - 14, 28, 28, INK); R(x - 11, y - 11, 22, 22, CAST[k % 4].skin); R(x - 11, y - 11, 22, 7, CAST[k % 4].hair); }
      }
      c.save(); c.translate(cx, cy); c.rotate(g.a - Math.PI / 2);
      R(-5, -10, 10, r - 10, INK); R(-12, r - 30, 24, 20, RED);
      c.restore();
      R(cx - 12, cy - 12, 24, 24, INK);
    },
    cuddle(g, W) {
      R(0, 0, W, H, '#3a3f63');
      const edge = 450, top = 140, x0 = 40, x1 = W - 160;
      // The mattress heap and the floor you want to reach
      panel(x0, top, x1 - x0, edge - top, '#f7a1c4', INK, 6);
      R(x0, edge - 16, x1 - x0, 16, '#e77aa8');
      for (let k = 0; k < 4; k++) R(x0 + 30 + k * (x1 - x0 - 120) / 3, top + 14, 60, 26, CREAM);
      R(x1 + 6, edge - 10, W - x1 - 6, 10, '#2a2e57');
      text(g.text.goal, (x1 + W) / 2, edge - 40, 22, CREAM, { bold: true, maxW: W - x1 - 20 });
      // Noise meter
      text(g.text.noise, 30, 92, 20, CREAM, { align: 'left' });
      bar(30, 106, Math.min(260, W * 0.35), 12, g.noise, g.noise > 0.7 ? RED : g.noise > 0.4 ? AMBER : GREEN);
      pips(g.wrong, g.cfg.wrong, W - 30 - g.cfg.wrong * 32 + 14, 106, RED);
      // Sleepers. The one who twitches (warn) and then looks (watch)
      const spots = [[0.16, 0.42, 0], [0.42, 0.3, 1], [0.3, 0.75, 2], [0.62, 0.62, 3]];
      spots.forEach(([fx, fy, k]) => {
        const x = x0 + (x1 - x0) * fx, y = top + (edge - top) * fy;
        const me = g.who === k, warn = me && g.phase === 'warn', look = me && g.phase === 'watch';
        const jig = warn ? Math.sin(g.t * 40) * 3 : 0;
        person(x + jig, y + 50, { ...CAST[k], rot: k % 2 ? Math.PI / 2 : -Math.PI / 2, scale: 1.4, sleepy: !look, face: k % 2 ? -1 : 1 });
        if (warn) text('?', x, y - 40, 30, AMBER, { bold: true });
        if (look) text('!', x, y - 44, 40, RED, { bold: true });
        else if (!warn) text('z', x + 30, y - 30 - ((g.t * 12 + k * 7) % 14), 20, CREAM, { bold: true });
      });
      // You, crawling to the edge
      const px = x0 + 60 + (x1 + 50 - x0 - 60) * Math.min(1, g.pos / g.cfg.distance), py = top + (edge - top) * 0.52;
      const caught = g.t - g.strikeAt < 0.9;
      person(px, py + 50 + (g.held ? Math.sin(g.t * 14) * 2 : 0), { ...PLAYER, rot: -Math.PI / 2, scale: 1.4, walk: g.held, t: g.t });
      if (caught) D.speech(g.strikeKind === 'seen' ? g.text.seen : g.text.heard, px, py - 40, 230);
    },
    cuddle2(g, W) {
      R(0, 0, W, H, '#1f2244');
      R(0, 360, W, 130, '#2a2e57');
      panel(W / 2 - 260, 360, 520, 70, '#f7a1c4', INK, 5);
      person(W / 2 - 80, 420, { ...CAST[3], rot: -Math.PI / 2, scale: 1.6, sleepy: true });
      person(W / 2 + 60, 420, { ...PLAYER, rot: -Math.PI / 2, scale: 1.6 });
      const r0 = 40, r1 = 120, k = ease(g.k), r = g.inhale ? r0 + (r1 - r0) * k : r1 - (r1 - r0) * k;
      c.fillStyle = g.held === g.inhale ? 'rgba(123,216,143,.35)' : 'rgba(255,107,107,.35)';
      c.beginPath(); c.arc(W / 2, 210, r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = CREAM; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, 210, r, 0, Math.PI * 2); c.stroke();
      text(g.inhale ? g.text.inhale : g.text.exhale, W / 2, 210, 32, CREAM, { bold: true });
      text(g.text.sleep, 90, 84, 20, CREAM, { bold: true }); bar(30, 100, 120, 12, g.sleep, GREEN);
      text(g.text.doubt, W - 90, 84, 20, CREAM, { bold: true }); bar(W - 150, 100, 120, 12, g.doubt, RED);
      if (g.sleep > 0.3) [0, 1, 2].forEach((i) => text('z', W / 2 - 60 + i * 16, 340 - i * 14 + Math.sin(g.t * 2 + i) * 3, 18 + i * 5, CREAM, { bold: true }));
    },
  });

  // ── Lost-hour animations. F = floor height ───────────────────
  const F = 430;
  Object.assign(D.LAPSE, {
    stars(t, k, W) {
      R(0, 0, W, F, D.mix('#141a45', '#3a4a8a', k));
      for (let i = 0; i < 50; i++) R((i * i * 37 + i * 211) % W, (i * i * 53 + i * 97) % 300, 3, 3, CREAM);
      const q = (t * 0.7) % 1; c.globalAlpha = 1 - q; R(W * 0.2 + q * W * 0.4, 60 + q * 80, 10, 5, AMBER); c.globalAlpha = 1;
      R(0, F - 20, W, 20, '#8a5a34');
      R(W / 2 - 140, F - 40, 280, 20, INK); R(W / 2 - 136, F - 38, 272, 14, '#f1ead8');
      person(W / 2 - 40, F - 30, { ...CAST[2], rot: -Math.PI / 2, scale: 1.8, pose: Math.floor(t) % 2 ? 'up' : undefined });
      person(W / 2 + 90, F - 30, { ...PLAYER, rot: -Math.PI / 2, scale: 1.8 });
      [0, 1, 2].forEach((i) => text('z', W / 2 + 140 + i * 18, F - 90 - i * 20 + Math.sin(t * 2 + i) * 4, 22 + i * 6, CREAM, { bold: true }));
    },
    clock(t, k, W) {
      const m = W / 2;
      c.fillStyle = '#5c2340'; c.beginPath(); c.ellipse(m, F - 10, 260, 40, 0, 0, Math.PI * 2); c.fill();
      [-2, -1, 1, 2].forEach((p, i) => person(m + p * 110, F, { ...CAST[i], scale: 1.8, face: p < 0 ? 1 : -1, pose: Math.floor(t * 2 + i) % 3 === 0 ? 'up' : 'reach' }));
      person(m, F, { ...PLAYER, scale: 1.8, pose: Math.floor(t * 3) % 2 ? 'up' : undefined });
      text(`Tag ${1 + Math.floor(k * 6)}`, m, 190, 40, AMBER, { bold: true });
      D.speech(['Ich bin die Wäscherin!', 'Lüge!', 'Wer hat genickt?', 'Hinrichten!'][Math.floor(t * 1.5) % 4], m + (Math.floor(t * 1.5) % 2 ? -150 : 150), 260, 220);
    },
    cuddle(t, k, W) {
      const m = W / 2;
      R(m - 260, F - 50, 520, 50, INK); R(m - 256, F - 46, 512, 42, '#f7a1c4');
      for (let i = 0; i < 4; i++) person(m - 210 + i * 130, F - 30, { ...CAST[i], rot: -Math.PI / 2, scale: 1.6, sleepy: true });
      person(m - 10, F - 40, { ...PLAYER, rot: -Math.PI / 2, scale: 1.6 });
      R(m - 250, F - 34, 500, 18, '#c774e8');
      for (let i = 0; i < 6; i++) text('z', m - 200 + i * 80, F - 90 - ((t * 20 + i * 13) % 50), 22, CREAM, { bold: true });
      for (let i = 0; i < 3; i++) { const hy = 200 + Math.sin(t * 2 + i) * 10; R(m - 120 + i * 120, hy, 10, 10, RED); R(m - 106 + i * 120, hy, 10, 10, RED); R(m - 120 + i * 120, hy + 6, 24, 10, RED); }
    },
  });

  // Keep the context in sync with render.js
  const draw = D.DRAW;
  for (const id of Object.keys(draw)) {
    const f = draw[id];
    draw[id] = (g, W) => { c = D.c; f(g, W); };
  }
  const lapse = D.LAPSE;
  for (const id of Object.keys(lapse)) {
    const f = lapse[id];
    lapse[id] = (t, k, W) => { c = D.c; f(t, k, W); };
  }
})();

// Drawing for the minigames in minigames2.js, and their lost-hour animations.
// The scene is 540 high, W wide (640 to 1200). Keep y 490–540 free for the instructions.
globalThis.SD = globalThis.SD || {};

(() => {
  const D = SD.draw;
  const { R, text, wrapped, panel, bar, person, PLAYER, CAST, ANNIKA, pips, INK, CREAM, AMBER, GREEN, RED, BLUE } = D;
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
    ai(g, W) {
      R(0, 0, W, H, '#2f4c54'); R(0, 236, W, 304, '#263d44'); R(0, 236, W, 4, INK);
      scoreRow(g, W);
      const a = g.answer, cfg = g.cfg, m = W / 2, bx = W * 0.23, bw = W * 0.54;
      person(W * 0.12, 236, { ...CAST[3], scale: 1.6, pose: a ? undefined : 'reach' });
      person(W * 0.88, 236, { ...PLAYER, scale: 1.6, face: -1, pose: g.shown > cfg.high ? 'up' : undefined });
      if (g.shown > cfg.high) text('!!', W * 0.8, 150, 36, RED, { bold: true });
      if (g.shown < cfg.low) text('zzz', W * 0.8, 150, 30, BLUE, { bold: true });
      panel(bx, 128, bw, 66, CREAM, INK, 5);
      wrapped(g.quote, m, 161, 25, INK, bw - 20, true);
      if (a) text(a.note, m, 217, 26, a.ok ? GREEN : RED, { bold: true, maxW: bw });
      else bar(bx, 212, bw, 8, 1 - g.roundT / cfg.roundTime, AMBER);
      // How worried you are
      const x = 60, w = W - 120, y = 260, at = (v) => x + (w * v) / 100;
      panel(x, y, w, 28, RED, INK, 4);
      R(x, y, at(cfg.low) - x, 28, BLUE);
      R(at(cfg.low), y, at(cfg.high) - at(cfg.low), 28, GREEN);
      text(g.text.zones.low, (x + at(cfg.low)) / 2, y + 14, 18, INK, { maxW: at(cfg.low) - x - 10 });
      text(g.text.zones.good, at((cfg.low + cfg.high) / 2), y + 14, 20, INK, { bold: true, maxW: at(cfg.high) - at(cfg.low) - 10 });
      text(g.text.zones.high, (at(cfg.high) + x + w) / 2, y + 14, 18, INK, { maxW: at(cfg.low) - x - 10 });
      R(at(g.shown) - 7, y - 11, 14, 50, INK); R(at(g.shown) - 3, y - 7, 6, 42, CREAM);
      g.options.forEach((opt, i) => {
        const ow = W / 3 - 20, ox = (W / 3) * i + 10;
        // After your answer, every box shows what it does: ← calmer, → more worried, two arrows = a lot
        const col = !a ? '#8cc0c8' : a.choice === i ? (a.ok ? GREEN : RED) : '#6f9aa3';
        panel(ox, 316, ow, 160, col, INK, 5);
        wrapped(opt.text, ox + ow / 2, 388, 25, INK, ow - 16, true);
        if (a) {
          const n = opt.kind.endsWith('2') ? 2 : 1, calm = opt.shift < 0;
          for (let k = 0; k < n; k++) stepArrow(ox + ow / 2 + (k - (n - 1) / 2) * 40, 452, calm ? 0 : 3, calm ? BLUE : AMBER, 0.5);
        }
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
      R(0, 420, W, 70, '#2a2148'); R(0, 404, W, 6, '#8a5a34');
      for (let x = 10; x < W; x += 26) R(x, 408, 5, 26, '#8a5a34');
      scoreRow(g, W);
      const m = W / 2, a = g.answer, span = Math.min(420, W - 160);
      const col = !a ? CREAM : a.ok ? GREEN : RED;
      // The real shape, as big as fits. The lines only appear after your answer. Bright stars are bigger.
      const { s, l } = g.shape, w = Math.max(...s.map((p) => p[0])), h = Math.max(...s.map((p) => p[1]));
      const k = Math.min(Math.min(420, W - 370) / w, 200 / h);
      const at = s.map(([x, y]) => ({ x: m + (x - w / 2) * k, y: 162 + (y - h / 2) * k }));
      if (a) {
        c.strokeStyle = col; c.lineWidth = 3; c.lineJoin = 'round';
        for (const line of l) {
          c.beginPath();
          line.forEach((n, i) => { if (i) c.lineTo(at[n].x, at[n].y); else c.moveTo(at[n].x, at[n].y); });
          c.stroke();
        }
      }
      at.forEach((p, i) => {
        const b = Math.max(2, Math.min(5, Math.round(6.2 - s[i][2]))); // half the star's size
        if (b >= 3) { R(p.x - b * 2, p.y - 1, b * 4, 2, AMBER); R(p.x - 1, p.y - b * 2, 2, b * 4, AMBER); }
        R(p.x - b, p.y - b, b * 2, b * 2, CREAM);
      });
      panel(m - (span + 60) / 2, 284, span + 60, 62, INK, col, 4);
      text(g.word, m, 316, 52, col, { bold: true, maxW: span + 30 });
      if (!a) bar(m - 100, 366, 200, 8, 1 - g.wordT / g.limit, AMBER);
      else if (a.tapped || !a.ok) text(g.real ? g.text.isReal : g.text.isFake, m, 372, 30, col, { bold: true });
      // Two stargazers and you, seen from behind. You point when you tap.
      [-110, 110].forEach((dx, i) => person(m + dx, 482, { ...CAST[i ? 3 : 2], scale: 1.4, back: true, face: i ? -1 : 1 }));
      person(m, 482, { ...PLAYER, scale: 1.4, back: true, pose: a && a.tapped ? 'up' : undefined });
    },
    clock(g, W) {
      R(0, 0, W, H, '#4a1f2f'); R(0, 280, W, 210, '#351522'); R(0, 280, W, 4, INK);
      scoreRow(g, W);
      const a = g.answer, bx = W * 0.23, bw = W * 0.54, m = W / 2;
      // Annika on the left, you on the right, the village in between.
      // The more bad defences, the more hands go up.
      person(W * 0.11, 280, { ...ANNIKA, scale: 2, pose: 'reach' });
      person(W * 0.89, 280, { ...PLAYER, scale: 2, face: -1, pose: a && a.choice != null ? 'up' : undefined });
      for (let i = 0; i < 4; i++) person(m + (i - 1.5) * 64, 280, { ...CAST[[2, 0, 1, 2][i]], scale: 0.8, face: i < 2 ? 1 : -1, pose: i < g.wrong * 2 ? 'up' : undefined });
      panel(bx, 92, bw, 94, CREAM, INK, 5);
      text(g.text.accuser, m, 108, 20, RED, { bold: true });
      wrapped(g.say, m, 148, 25, INK, bw - 20, true);
      if (a) text(a.crowd, m, 209, 26, a.ok ? GREEN : RED, { bold: true, maxW: bw });
      else bar(bx, 202, bw, 8, 1 - g.roundT / g.cfg.roundTime, AMBER);
      g.options.forEach((opt, i) => {
        const w = W / 3 - 20, x = (W / 3) * i + 10;
        const col = a ? (opt === g.best ? GREEN : a.choice === i ? RED : '#8a6070') : '#e8c4ce';
        panel(x, 300, w, 176, col, INK, 5);
        wrapped(opt, x + w / 2, 388, 25, INK, w - 16, true);
      });
    },
    cuddle(g, W) {
      // Seen from above: you crawl up, the rows of sleepers come down
      R(0, 0, W, H, '#3a3f63');
      const half = Math.min(400, W / 2 - 60), x0 = W / 2 - half, full = half * 2, X = (v) => x0 + full * v;
      const meY = 420, Y = (at) => meY - (at - g.pos) * 130;
      R(x0 - 6, 0, full + 12, H, INK); R(x0, 0, full, H, '#f7a1c4');
      for (let y = ((g.pos * 130) % 80) - 80; y < H; y += 80) R(x0, y, full, 6, '#f08fb6');
      // The edge of the mattress
      const gy = Y(g.goal);
      if (gy > -20) { R(x0, 0, full, gy, '#2a2e57'); R(x0, gy - 6, full, 6, INK); text(g.text.goal, W / 2, gy - 34, 34, GREEN, { bold: true }); }
      for (const row of g.rows) {
        const y = Y(row.at);
        if (y < -60 || y > 560) continue;
        const mid = g.gapAt(row, g.t), awake = g.woken && g.woken.row === row && g.t - g.wokeAt < 1.2 ? g.woken.side : null;
        for (const side of ['left', 'right']) {
          const d = side === 'left' ? 1 : -1, look = CAST[(row.i * 2 + (d > 0 ? 0 : 1)) % 4];
          // Body under a blanket (doesn't move), then an arm or a leg up to the gap (moves)
          const wall = side === 'left' ? x0 : x0 + full;
          const tip = X(mid - (d * row.gap) / 2);
          const bodyEnd = X(row.base - d * (row.gap / 2 + row.sway)) - d * 46;
          const box = (a, b, yy, h, col) => R(Math.min(a, b), yy, Math.abs(b - a), h, col);
          const leg = (row.i + (d > 0 ? 0 : 1)) % 2 === 0, limb = leg ? look.pants : look.shirt, end = leg ? CREAM : look.skin;
          const from = d * (bodyEnd - wall) > 0 ? bodyEnd : wall;
          box(from, tip, y - 15, 30, INK); box(from, tip - d * 4, y - 11, 22, limb);
          box(tip - d * 4, tip - d * 24, y - 11, 22, end);
          if (leg) { box(tip, tip - d * 20, y - 26, 41, INK); box(tip - d * 4, tip - d * 16, y - 22, 33, end); } // foot with a sock
          else for (let k = 0; k < 2; k++) box(tip - d * 4, tip - d * 14, y - 4 + k * 7, 2, INK); // fingers
          const blen = d * (bodyEnd - wall);
          if (blen > 0) {
            box(wall, bodyEnd + d * 4, y - 34, 68, INK); box(wall, bodyEnd, y - 30, 60, ['#c774e8', '#5fad8c', '#7c8fd9', '#e0a044'][(row.i + (d > 0 ? 0 : 2)) % 4]);
            box(wall, bodyEnd, y - 30, 8, CREAM);
          }
          // Head on a pillow next to the mattress, never in the way
          const hx = wall - d * 30;
          panel(hx - 22, y - 22, 44, 44, look.skin, INK, 4); R(hx - 22, y - 22, 44, 14, look.hair);
          if (awake === side) { R(hx - 14, y - 4, 10, 10, CREAM); R(hx + 4, y - 4, 10, 10, CREAM); R(hx - 11, y - 1, 5, 5, INK); R(hx + 7, y - 1, 5, 5, INK); }
          else {
            R(hx - 14, y + 2, 10, 3, INK); R(hx + 4, y + 2, 10, 3, INK);
            text('z', hx, y - 36 - ((g.t * 12 + row.i * 7) % 14), 20, CREAM, { bold: true });
          }
        }
      }
      // You
      const mx = X(g.x), pulled = g.pull > 0;
      person(mx, meY + 38, { ...PLAYER, scale: 1.25, back: true, walk: !pulled, t: g.t, pose: pulled || Math.floor(g.t * 4) % 2 ? 'up' : undefined });
      if (g.woken && g.t - g.wokeAt < 1.2) D.speech(g.woken.say, Math.max(x0 + 120, Math.min(x0 + full - 120, mx)), meY - 68, 220);
      D.arrow(46, 450, 'left', CREAM); D.arrow(W - 46, 450, 'right', CREAM);
      R(0, 0, W, 126, '#2a2e57'); R(0, 126, W, 5, INK); // the score stays readable
      scoreRow(g, W);
    },
    cuddle2(g, W) {
      R(0, 0, W, H, '#2a2e57');
      const m = W / 2, look = g.phase === 'look', warn = g.phase === 'warn', who = CAST[3];
      panel(m - 290, 200, 580, 186, '#f7a1c4', INK, 6); R(m - 290, 372, 580, 14, '#e77aa8');
      pips(g.wrong, g.cfg.wrong, W - 30 - g.cfg.wrong * 32 + 14, 98, RED);
      text(g.text.you, 30, 88, 18, CREAM, { align: 'left' }); bar(30, 100, 110, 10, g.out / 100, GREEN);
      text(g.text.pillow, 30, 124, 18, CREAM, { align: 'left' }); bar(30, 136, 110, 10, g.pillow / 100, AMBER);
      // The sleeper: body, then you and the pillow, then the arms around you
      R(m - 92, 196, 184, 192, INK); R(m - 88, 200, 176, 184, who.shirt);
      const jig = warn ? Math.sin(g.t * 40) * 3 : 0, hx = m + jig;
      panel(hx - 46, 104, 92, 92, who.skin, INK, 5); R(hx - 46, 104, 92, 24, who.hair);
      R(hx - 46, 128, 12, 30, who.hair); R(hx + 34, 128, 12, 30, who.hair);
      if (look) { for (const e of [-27, 9]) { R(hx + e, 140, 18, 18, CREAM); R(hx + e + 5, 145, 9, 9, INK); } R(hx - 8, 174, 16, 8, INK); }
      else { R(hx - 27, 150, 18, 4, INK); R(hx + 9, 150, 18, 4, INK); R(hx - 10, 174, 20, 4, INK); }
      // The pillow slides in from the right, you slide out to the left
      const px = m + 190 * (1 - g.pillow / 100), yx = m - 200 * (g.out / 100);
      panel(px - 34, 262, 68, 96, CREAM, INK, 5); R(px - 26, 270, 52, 4, '#d8c9a5'); R(px - 26, 346, 52, 4, '#d8c9a5');
      person(yx, 378, { ...PLAYER, scale: 1.8, face: -1 });
      for (const [sx, y, len] of [[m - 124, 300, 1], [m + 124, 330, -1]]) { // arms
        R(sx - 17, 206, 34, y - 180, INK); R(sx - 13, 210, 26, y - 188, who.shirt);
        R(Math.min(sx, sx + len * 150) - 4, y - 4, 158, 30, INK); R(Math.min(sx, sx + len * 150), y, 150, 22, who.shirt);
        R(sx + len * 150 - (len > 0 ? 24 : 0), y, 24, 22, who.skin);
      }
      if (look) { text('!', hx + 72, 140, 52, RED, { bold: true }); panel(m - 100, 206, 200, 38, INK, RED, 4); text(g.text.still, m, 225, 34, RED, { bold: true }); }
      else if (warn) text('?', hx + 72, 140, 46, AMBER, { bold: true });
      else [0, 1].forEach((k) => text('z', hx + 70 + k * 18, 140 - k * 20 + Math.sin(g.t * 2 + k) * 4, 24 + k * 6, CREAM, { bold: true }));
      if (g.t - g.oopsAt < 0.8 && g.oopsKind !== 'seen') { panel(m - 100, 206, 200, 38, INK, RED, 4); text(g.text[g.oopsKind], m, 225, 34, RED, { bold: true }); }
      // Balance: the needle has to stay out of the red ends
      const bw = Math.min(360, W - 260), bx = m - bw / 2, by = 428;
      panel(bx, by, bw, 24, RED, INK, 4); R(bx + bw * 0.14, by, bw * 0.72, 24, AMBER); R(bx + bw * 0.28, by, bw * 0.44, 24, GREEN);
      const nx = m + Math.max(-1, Math.min(1, g.balance)) * (bw / 2);
      R(nx - 6, by - 8, 12, 40, INK); R(nx - 2, by - 5, 4, 34, CREAM);
      text(g.text.empty, bx, 472, 20, CREAM, { align: 'left' }); text(g.text.tight, bx + bw, 472, 20, CREAM, { align: 'right' });
      const tap = look ? '#57507a' : CREAM;
      D.arrow(56, 430, 'left', tap); D.arrow(W - 56, 430, 'right', tap);
      text(g.text.you, 56, 474, 18, tap, { maxW: 100 }); text(g.text.pillow, W - 56, 474, 18, tap, { maxW: 100 });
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

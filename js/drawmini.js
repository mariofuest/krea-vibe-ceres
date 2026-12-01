// Drawing for the minigames in minigames2.js, and their lost-hour animations.
// The scene is 540 high, W wide (640 to 1200). Keep y 490–540 free for the instructions.
globalThis.SD = globalThis.SD || {};

(() => {
  const D = SD.draw;
  const { R, text, wrapped, panel, bar, person, PLAYER, CAST, ACCUSER, pips, INK, CREAM, AMBER, GREEN, RED, BLUE } = D;
  const H = 540;
  let c;
  const ease = (k) => k * k * (3 - 2 * k);

  // Arrow, for example after an answer in the AI game. lane 0 = left, 1 = down, 2 = up, 3 = right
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

  Object.assign(D.DRAW, {
    dance(g, W) {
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
    drink(g, W) {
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
      // The accuser on the left, you on the right, the village in between.
      // The more bad defences, the more hands go up.
      person(W * 0.11, 280, { ...ACCUSER, scale: 2, pose: 'reach' });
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

// Draws the jump and run level: rooms, furniture, events and the player.
// Every room has 3 versions (see VERSIONS in js/level.js): colours, floor,
// lights and wall decoration change here, positions change in level.js.
globalThis.SD = globalThis.SD || {};

(() => {
  const L = SD.level, D = SD.draw, G = L.GROUND, H = D.H;
  const { R, text, panel, bar, person, PLAYER, CAST, beer, seated, speech, cloud, windowAt, THEMES, INK, CREAM, AMBER, GREEN, RED, BLUE } = D;
  const view = D.view;
  let c;

  // Colours per room and version. Version 0 is the original look.
  // floor: planks, tiles or carpet. lights: string lights, lamps or bunting.
  // decor: what hangs on the wall, from left to right (repeats).
  const LOOKS = [
    [ // Aufenthaltsraum
      { ...THEMES[0], floor2: 'planks', lights: 'string', decor: ['window', 'poster'] },
      { wall: '#7a5a3c', low: '#5e4430', floor: '#6b4a3a', line: '#563a2d', floor2: 'carpet', lights: 'lamps', decor: ['poster', 'window', 'plant'] },
      { wall: '#4f5f7a', low: '#3d4a61', floor: '#8a6a50', line: '#70553f', floor2: 'tiles', lights: 'bunting', decor: ['clock', 'window', 'shelf'] },
    ],
    [ // Tanzfläche
      { ...THEMES[1], floor2: 'planks', lights: 'disco', decor: ['window', 'poster'] },
      { wall: '#1f1a3a', low: '#151229', floor: '#2b2350', line: '#c774e8', floor2: 'tiles', lights: 'disco', decor: ['poster', 'poster', 'window'] },
      { wall: '#4a1f4f', low: '#36163a', floor: '#3a2a5a', line: '#7cc6fe', floor2: 'tiles', lights: 'bunting', decor: ['window', 'speakerbox', 'poster'] },
    ],
    [ // Lounge
      { ...THEMES[2], floor2: 'planks', lights: 'string', decor: ['window', 'poster'] },
      { wall: '#2f5a52', low: '#244640', floor: '#5a4a3a', line: '#46392d', floor2: 'carpet', lights: 'lamps', decor: ['shelf', 'window', 'plant'] },
      { wall: '#5a6b8a', low: '#46546d', floor: '#7a6a5a', line: '#62554a', floor2: 'planks', lights: 'lamps', decor: ['window', 'clock', 'poster'] },
    ],
    [ // Sitzecke
      { ...THEMES[3], floor2: 'planks', lights: 'string', decor: ['window', 'lamp'] },
      { wall: '#6a3f3a', low: '#52302c', floor: '#5f4a3a', line: '#4a392d', floor2: 'carpet', lights: 'string', decor: ['lamp', 'window', 'plant'] },
      { wall: '#3f5a3f', low: '#304630', floor: '#8a6a4a', line: '#70553a', floor2: 'planks', lights: 'bunting', decor: ['window', 'poster', 'lamp'] },
    ],
    [ // Besinnungsraum
      { ...THEMES[4], floor2: 'planks', lights: 'string', decor: ['window', 'poster'] },
      { wall: '#3a3f5c', low: '#2c3047', floor: '#5a4f6a', line: '#463d54', floor2: 'carpet', lights: 'lamps', decor: ['plant', 'window', 'clock'] },
      { wall: '#5f5a7a', low: '#4a4661', floor: '#6a5a4a', line: '#56483a', floor2: 'carpet', lights: 'none', decor: ['window', 'shelf', 'plant'] },
    ],
    [ // Küche
      { ...THEMES[5], floor2: 'planks', lights: 'string', decor: ['window', 'cupboard'] },
      { wall: '#d9d2b8', low: '#5f8a8a', floor: '#c9c2b0', line: '#3a3f5c', floor2: 'tiles', lights: 'lamps', decor: ['cupboard', 'window', 'clock'] },
      { wall: '#8aa6b8', low: '#f1ead8', floor: '#a7b0a2', line: '#d95d5d', floor2: 'tiles', lights: 'lamps', decor: ['window', 'cupboard', 'cupboard'] },
    ],
    [ // Ausgang
      { ...THEMES[6], floor2: 'planks', lights: 'string', decor: ['window', 'poster'] },
      { wall: '#4a3a52', low: '#382b3f', floor: '#6a5040', line: '#553f32', floor2: 'tiles', lights: 'lamps', decor: ['poster', 'window'] },
      { wall: '#3a4a5a', low: '#2c3946', floor: '#77604a', line: '#5f4c3a', floor2: 'carpet', lights: 'string', decor: ['clock', 'window'] },
    ],
  ];

  // One wall decoration, kind from LOOKS[..].decor
  function decor(kind, x, i, k, th, minutes, t) {
    switch (kind) {
      case 'window': windowAt(x, 140, 120, 130, minutes); break;
      case 'cupboard':
        panel(x, 140, 150, 80, '#c98d52', INK, 5); R(x + 72, 140, 6, 80, INK); R(x + 58, 175, 8, 12, INK); R(x + 84, 175, 8, 12, INK); break;
      case 'lamp': // framed picture and a floor lamp
        panel(x, 165, 110, 76, CREAM, INK, 5); R(x + 10, 205, 90, 30, GREEN); R(x + 66, 178, 18, 18, AMBER);
        c.globalAlpha = 0.18; R(x + 130, 250, 110, G - 250, AMBER); c.globalAlpha = 1;
        R(x + 183, 270, 5, G - 270, INK); R(x + 168, G - 6, 35, 6, INK); R(x + 158, 232, 55, 40, INK); R(x + 162, 236, 47, 32, AMBER); break;
      case 'plant':
        panel(x + 36, G - 52, 38, 46, '#c2703d', INK, 4);
        for (let l = 0; l < 5; l++) R(x + 22 + l * 14, G - 110 + (l % 2) * 18, 12, 60 - (l % 2) * 18, l % 2 ? '#3f6e3c' : '#5f9a5b');
        break;
      case 'clock': {
        panel(x + 20, 160, 70, 70, CREAM, INK, 5);
        const a = t * 0.3;
        c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 55, 195); c.lineTo(x + 55 + Math.cos(a) * 24, 195 + Math.sin(a) * 24); c.moveTo(x + 55, 195); c.lineTo(x + 55, 175); c.stroke();
        break;
      }
      case 'shelf':
        R(x, 190, 160, 8, INK); R(x, 250, 160, 8, INK);
        for (let b = 0; b < 9; b++) R(x + 6 + b * 17, 160 + (b % 3) * 4, 12, 30 - (b % 3) * 4, [RED, AMBER, GREEN, BLUE][(b + k) % 4]);
        for (let b = 0; b < 3; b++) R(x + 20 + b * 46, 226, 24, 24, [CREAM, '#c2703d', BLUE][b]);
        break;
      case 'speakerbox':
        panel(x + 10, 150, 90, 120, '#2a2148', INK, 5);
        for (const yy of [170, 220]) { R(x + 35, yy, 40, 40, INK); R(x + 45 + Math.sin(t * 12) * 2, yy + 10, 20, 20, '#8e7cc9'); }
        break;
      default: // poster
        panel(x, 150, 90, 110, [CREAM, AMBER, GREEN, BLUE][(i + k) % 4], INK, 4);
        R(x + 20, 172, 50, 40, th.low); R(x + 16, 226, 58, 6, INK); R(x + 26, 240, 38, 6, INK);
    }
  }

  function drawRoom(room, t, minutes) {
    const i = room.id, v = room.version || 0, x0 = room.x0, x1 = room.x1 === L.END_X ? L.END_X + 600 : room.x1;
    const th = LOOKS[i][v];
    R(x0, 0, x1 - x0, G, th.wall);
    R(x0, G - 96, x1 - x0, 96, th.low);
    R(x0, G - 102, x1 - x0, 6, INK);
    R(x0, G, x1 - x0, H - G, th.floor);
    R(x0, G, x1 - x0, 6, INK);
    // Floor
    if (th.floor2 === 'tiles') {
      c.globalAlpha = 0.55;
      for (let x = x0, k = 0; x < x1; x += 55, k++) { R(x, G + 6, 3, H - G, th.line); if (k % 2) R(x + 3, G + 6, 52, 52, th.line); else R(x + 3, G + 58, 52, 52, th.line); }
      c.globalAlpha = 1;
    } else if (th.floor2 === 'carpet') {
      R(x0, G + 20, x1 - x0, 6, th.line); R(x0, G + 90, x1 - x0, 6, th.line);
      for (let x = x0 + 20; x < x1; x += 46) R(x, G + 50, 8, 8, th.line);
    } else {
      for (let x = x0; x < x1; x += 80) { R(x, G + 6, 4, 44, th.line); R(x + 40, G + 50, 4, 60, th.line); }
      R(x0, G + 48, x1 - x0, 4, th.line);
    }

    // Lights
    if (th.lights === 'string' || th.lights === 'disco') {
      for (let x = x0 + 30, k = 0; x < x1 - 20; x += 60, k++) {
        const y = 84 + (k % 2) * 10;
        R(x - 30, 80, 60, 3, INK);
        const on = th.lights !== 'disco' || Math.floor(t * 4 + k) % 3 === 0;
        R(x - 5, y, 10, 12, on ? (th.lights === 'disco' ? [AMBER, RED, BLUE, GREEN][k % 4] : AMBER) : '#5d4796');
      }
    } else if (th.lights === 'lamps') {
      for (let x = x0 + 200; x < x1 - 100; x += 400) {
        R(x - 2, 0, 4, 70, INK); R(x - 26, 70, 52, 20, INK); R(x - 22, 74, 44, 14, CREAM);
        c.globalAlpha = 0.1; c.fillStyle = AMBER; c.beginPath(); c.moveTo(x - 22, 90); c.lineTo(x + 22, 90); c.lineTo(x + 120, G); c.lineTo(x - 120, G); c.fill(); c.globalAlpha = 1;
      }
    } else if (th.lights === 'bunting') {
      for (let x = x0 + 10, k = 0; x < x1 - 30; x += 36, k++) {
        const y = 78 + Math.round(Math.sin(k * 0.6) * 6);
        R(x, y - 2, 36, 3, INK);
        c.fillStyle = [RED, AMBER, GREEN, BLUE, CREAM][(k + i) % 5];
        c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + 32, y); c.lineTo(x + 18, y + 26); c.fill();
      }
    }
    // Wall decoration
    const start = x0 + 330 + v * 140;
    for (let x = start, k = 0; x < x1 - 200; x += 520, k++) decor(th.decor[k % th.decor.length], x, i, k, th, minutes, t);

    // Doorway and room sign
    if (x0 > 0) { R(x0 - 14, 110, 28, G - 110, INK); R(x0 - 8, 110, 16, G - 110, '#b07a4f'); }
    const sx = x0 + [190, 260, 220][v]; // right of a fork's little house in the doorway
    panel(sx, 122, 190, 34, CREAM, INK, 4);
    text(SD.content.rooms[i] || '', sx + 95, 139, 22, INK, { maxW: 180, bold: true });
  }

  function drawSolid(s) {
    const { x, y, w, h } = s;
    switch (s.kind) {
      case 'backpack':
        panel(x + 4, y + 4, w - 8, h - 4, '#e4572e', INK, 4); R(x + 12, y + 20, w - 24, 14, '#b53f1d'); R(x + w / 2 - 8, y - 4, 16, 5, INK); break;
      case 'sofa':
        R(x, y, w, h, INK); R(x + 4, y + 4, w - 8, 30, '#4f9d8a'); R(x + 4, y + 34, w - 8, 18, '#6cc2ad'); R(x + w / 2 - 2, y + 4, 4, 48, INK); R(x + 10, y + h - 10, 14, 10, '#8a5a44'); R(x + w - 24, y + h - 10, 14, 10, '#8a5a44'); break;
      case 'cardtable':
        R(x, y, w, 12, INK); R(x + 4, y + 2, w - 8, 7, '#3f9b63'); R(x + 14, y + 12, 10, h - 12, '#8a5a44'); R(x + w - 24, y + 12, 10, h - 12, '#8a5a44');
        R(x + 30, y - 4, 14, 6, CREAM); R(x + 52, y - 6, 18, 8, RED); R(x + 78, y - 4, 14, 6, CREAM); break;
      case 'speaker':
        R(x, y, w, h, INK); R(x + 4, y + 4, w - 8, h - 8, '#3b3358');
        for (let yy = y + 12; yy + 24 < y + h; yy += 32) { R(x + w / 2 - 12, yy, 24, 24, INK); R(x + w / 2 - 6, yy + 6, 12, 12, '#8e7cc9'); } break;
      case 'beanbag':
        R(x + 10, y, w - 20, 12, INK); R(x, y + 10, w, h - 10, INK); R(x + 14, y + 4, w - 28, 10, '#f7a1c4'); R(x + 4, y + 14, w - 8, h - 18, '#e77aa8'); break;
      case 'bookshelf':
        R(x, y, w, h, INK); R(x + 4, y + 4, w - 8, h - 8, '#8a5a44');
        for (let row = 0; row < 2; row++) {
          R(x + 8, y + 10 + row * 42, w - 16, 34, '#3f2a22');
          for (let b = 0; b < (w - 24) / 11; b++) R(x + 11 + b * 11, y + 14 + row * 42 + (b % 3) * 3, 8, 30 - (b % 3) * 3, [RED, AMBER, GREEN, BLUE][(b + row) % 4]);
        } break;
      case 'crate':
        R(x, y, w, h, INK); R(x + 4, y + 4, w - 8, h - 8, '#c98d52');
        for (let yy = y + 20; yy < y + h - 6; yy += 20) R(x + 4, yy, w - 8, 4, '#8a5a34'); break;
      case 'counter':
        R(x, y, w, h, INK); R(x, y + 2, w, 10, '#f1ead8'); R(x + 4, y + 16, w - 8, h - 20, '#b8664b'); R(x + w / 2 - 2, y + 16, 4, h - 20, INK);
        R(x + w / 2 - 16, y + 28, 8, 14, AMBER); R(x + w / 2 + 8, y + 28, 8, 14, AMBER); break;
      case 'shoerack':
        R(x, y, w, h, INK); R(x + 4, y + 4, w - 8, h - 8, '#8a5a44');
        for (let k = 0; k < 4; k++) { R(x + 10 + k * 27, y + 22, 20, 12, [RED, BLUE, AMBER, GREEN][k]); R(x + 10 + k * 27, y + 14, 9, 10, [RED, BLUE, AMBER, GREEN][k]); } break;
      case 'suitcase':
        R(x + w / 2 - 12, y, 24, 14, INK); R(x, y + 10, w, h - 10, INK); R(x + 4, y + 14, w - 8, h - 20, '#4d8fd1'); R(x + 14, y + 14, 5, h - 20, '#2f6aa5'); R(x + w - 19, y + 14, 5, h - 20, '#2f6aa5'); break;
    }
  }

  // Floor mat marking where an event starts and ends
  function mat(x0, x1, col) {
    R(x0, G + 6, x1 - x0, 14, col);
    for (let x = x0; x < x1; x += 24) R(x, G + 6, 12, 14, 'rgba(26,20,48,.28)');
  }


  function drawEvent(e, t0, done, minutes) {
    const hz = done ? [] : e.hazards(t0);
    const t = t0 + e.off; // this room's version can run its people a bit ahead
    const say = SD.content.events[e.id].invites[0];
    if (!done) mat(e.x0, e.x1, { cards: '#f3a712', dance: '#c774e8', ai: '#7cc6fe', drink: '#ff8c69', talk: '#8fb3ff', fryer: '#e2b84d' }[e.id]);
    const wave = done ? 'up' : undefined;

    if (e.id === 'cards') {
      const ph = done ? 'done' : L.cardPhase(t);
      hz.forEach((h) => {
        c.globalAlpha = 0.34; R(h.x, h.y, h.w, h.h, '#ff6b6b'); c.globalAlpha = 1;
        R(h.x, h.y, 4, h.h, RED); R(h.x + h.w - 4, h.y, 4, h.h, RED);
      });
      [[e.x0 + 86, 1, 0], [e.x0 + 274, -1, 1]].forEach(([x, face, k]) => {
        person(x, G, { ...CAST[k], face, pose: ph === 'done' ? 'up' : 'reach', back: ph === 'play' });
        if (ph === 'warn') text('?', x, G - 84, 38, AMBER, { bold: true });
        if (ph === 'look') text('!', x, G - 84, 38, CREAM, { bold: true });
      });
      if (ph === 'look') speech(say, e.x0 + 180, G - 150, 260);
    }

    if (e.id === 'dance') {
      c.save(); c.globalAlpha = 0.16;
      for (let k = 0; k < 4; k++) R(e.x0 + 40 + k * 300 + Math.sin(t * 1.3 + k) * 50, 100, 90, G - 100, [RED, AMBER, GREEN, BLUE][k]);
      c.restore();
      if (done) L.DANCERS.forEach((d, k) => person(d.x, G, { ...CAST[k], pose: wave }));
      hz.forEach((h, k) => {
        const cx = h.x + h.w / 2;
        if (h.kind === 'breaker') person(cx, G + 2, { ...CAST[k], rot: Math.PI / 2, pose: 'up', walk: true, t: t * 1.5, face: Math.floor(t * 4) % 2 ? 1 : -1 });
        else {
          c.globalAlpha = 0.35; R(cx - 24, G - 2, 48, 5, INK); c.globalAlpha = 1;
          person(cx, h.y + h.h, { ...CAST[k], scale: 1.5, pose: 'up', walk: true, t });
        }
      });
    }

    if (e.id === 'ai') {
      person(L.DOOM.x0 - 30, G, { ...CAST[2], pose: wave || 'reach' });
      person(L.DOOM.x1, G, { ...CAST[3], face: -1, pose: wave || 'reach' });
      const words = SD.content.events.ai.bubbles;
      hz.forEach((h) => {
        c.globalAlpha = Math.max(0, h.harmless ? h.fade * 0.5 : 1);
        panel(h.x + 4, h.y + 4, h.w - 8, h.h - 8, h.low ? '#ffd6d6' : CREAM, INK, 4);
        text(words[h.word % words.length], h.x + h.w / 2, h.y + h.h / 2, 20, INK, { maxW: h.w - 14, bold: true });
        c.globalAlpha = 1;
      });
    }

    if (e.id === 'drink') {
      const call = SD.content.events.drink.call;
      const cushions = ['#e77aa8', '#4f9d8a', '#4d8fd1', '#c774e8', '#f3a712'];
      L.BEER.sitters.forEach((s, k) => {
        const ph = done ? 'done' : L.beerPhase(s, t), who = { ...CAST[k % CAST.length], face: -1 };
        // Set back a little, so it's clear you can run past
        const back = G - 10, sx = s.x + 30;
        if (ph === 'offer' && !s.low) {
          R(sx - 26, back - 18, 46, 18, INK); R(sx - 23, back - 15, 40, 12, cushions[k]);
          person(s.x + 8, G, { ...who, scale: 1.6, pose: 'reach' });
          beer(s.x - 36, G - 44, 1.1);
        } else {
          seated(sx, back, { ...who, pose: ph === 'done' ? 'up' : ph === 'rest' ? undefined : 'reach' }, 1, cushions[k]);
          if (ph === 'offer') { R(s.x - 2, G - 34, 22, 8, who.shirt); beer(s.x - 4, G, 1.4); }
          else if (ph !== 'done') beer(sx + 34, back, 0.8);
        }
        if (ph === 'warn') speech(call, s.x + 10, G - (s.low ? 96 : 120), 120);
      });
    }
    if (e.id === 'talk') {
      if (done) person((L.TALK.from + L.TALK.to) / 2 - 130, G, { ...CAST[1], pose: wave });
    }

    if (e.id === 'fryer') {
      // The fryer sits on the last counter
      const fx = e.x0 + 1060, fy = G - 70;
      panel(fx - 30, fy - 60, 60, 56, '#3b3358', INK, 4);
      R(fx - 18, fy - 34, 36, 22, done ? '#57507a' : AMBER); R(fx - 5, fy - 24, 10, 6, INK); R(fx + 8, fy - 52, 12, 8, done ? GREEN : RED);
      if (!done && Math.floor(t * 0.5) % 2 === 0) speech(minutes < 24 * 60 ? SD.content.events.fryer.early : say, fx, fy - 100, 220);
      hz.forEach((h) => {
        if (h.kind === 'aroma') cloud(h.x, h.y, h.w, h.h, '#e2b84d', t);
        else cloud(h.x, h.y, h.w, h.h, '#ffd98a', t + h.x);
      });
    }
  }

  // Drawn after the furniture, so the person walks in front of the shelf
  function drawTalker(e, t) {
    // e.hazards() already adds the room's time shift
    for (const h of e.hazards(t)) {
      if (h.kind === 'sight') {
        const near = h.face > 0 ? h.x : h.x + h.w;
        c.globalAlpha = 0.45; R(h.x, h.y, h.w, h.h, AMBER); c.globalAlpha = 1;
        R(near + h.face * h.w - 2, h.y, 4, h.h, AMBER);
      } else {
        person(h.x + h.w / 2, G, { ...CAST[1], face: h.face, pose: 'reach', walk: true, t: t * 0.7 });
        if (Math.floor(t / 2) % 2 === 0) speech(SD.content.events.talk.invites[0], h.x + h.w / 2, G - 92, 250);
      }
    }
  }

  function frontDoor(open) {
    const x = L.DOOR_X + 20;
    panel(x - 70, 168, 240, 44, '#2f8f5b', INK, 4);
    text(SD.content.exitSign, x + 50, 190, 24, CREAM, { maxW: 226, bold: true });
    R(x - 10, G - 180, 120, 180, INK);
    R(x, G - 170, 100, 170, open ? '#141a45' : '#c2703d');
    if (open) { R(x, G - 170, 16, 170, '#8a4b25'); R(x + 60, G - 140, 18, 18, '#f7ecc0'); }
    else { R(x + 14, G - 156, 72, 60, '#141a45'); R(x + 80, G - 84, 10, 10, AMBER); }
  }

  function drawLevel(g) {
    c = D.c;
    const { W } = view;
    const cam = Math.max(0, Math.min(L.END_X - W, g.player.x - W * (view.portrait ? 0.2 : 0.34)));
    const seen = (x0, x1, pad = 250) => x1 > cam - pad && x0 < cam + W + pad;
    c.save();
    c.translate(-Math.round(cam), 0);
    L.ROOMS.forEach((room) => { if (seen(room.x0, room.x1)) drawRoom(room, g.t, g.minutes); });
    L.puddles.forEach((p) => { if (seen(p.x, p.x + p.w)) { R(p.x + 8, G + 2, p.w - 16, 14, '#8bd450'); R(p.x, G + 5, p.w, 8, '#8bd450'); R(p.x + 20, G + 5, 30, 3, CREAM); } });
    if (seen(0, 300)) { person(50, G, { ...CAST[3], pose: 'up' }); }
    if (seen(L.DOOR_X - 100, L.END_X)) frontDoor(g.state === 'exit' || g.state === 'end');
    L.events.forEach((e) => { if (seen(e.x0, e.x1)) drawEvent(e, g.t, g.cleared.has(e.id), g.minutes); });
    L.solids.forEach((s) => { if (seen(s.x, s.x + s.w)) drawSolid(s); });
    const talk = L.events.find((e) => e.id === 'talk');
    if (!g.cleared.has('talk') && seen(talk.x0, talk.x1)) drawTalker(talk, g.t);

    for (const f of L.forks) if (seen(f.x - 200, f.x + 200)) drawFork(f, g);

    const p = g.player;
    if (g.state === 'exit') c.globalAlpha = Math.max(0, 1 - g.stateT / 0.9);
    person(p.x + p.w / 2, p.y, { ...PLAYER, face: p.face, walk: Math.abs(p.vx) > 20 || !p.ground, t: p.ground ? g.t : 0.1 });
    c.globalAlpha = 1;
    c.restore();
  }

  // ── Forks: two small rooms, one above the other, each with its own look ──
  const FORK_LOOK = {
    cards: { shirt: '#e4572e', hair: '#231815', skin: '#c98d62', pants: '#2c3e63' },
    clock: { shirt: '#8b1e3f', hair: '#171320', skin: '#f0c5a0', pants: '#2a2148' },
    dance: { shirt: '#c774e8', hair: '#d9a441', skin: '#f2c9a5', pants: '#243b53' },
    drink: { shirt: '#f3a712', hair: '#b5652b', skin: '#f0c5a0', pants: '#4b2e5c' },
    fryer: { shirt: '#f1ead8', hair: '#4a2c1a', skin: '#8d5a3b', pants: '#3a3157' },
    ai: { shirt: '#5fad8c', hair: '#171320', skin: '#8d5a3b', pants: '#3a3157' },
    talk: { shirt: '#7cc6fe', hair: '#6b4226', skin: '#e8b48c', pants: '#39406b' },
    stars: { shirt: '#3d5a99', hair: '#d9a441', skin: '#f2c9a5', pants: '#1f2a4d' },
    cuddle: { shirt: '#f5a3b5', stripes: '#e77aa8', hair: '#4a2c1a', skin: '#c98d62', pants: '#f5a3b5' },
  };
  // Back wall colour of each little room
  const FORK_WALL = {
    cards: '#2f5a43', clock: '#4a1f2f', dance: '#33245f', drink: '#7a5230', fryer: '#b8c4b0',
    ai: '#2f4c54', talk: '#46527c', stars: '#141a45', cuddle: '#b8607f',
  };
  // Things in each little room. x0..x1 is the room, top..bottom its height (bottom = its floor)
  function forkProps(fam, x0, x1, top, bottom, t) {
    const w = x1 - x0;
    switch (fam) {
      case 'stars':
        for (let k = 0; k < 14; k++) R(x0 + ((k * 53) % w), top + 6 + ((k * 31) % (bottom - top - 30)), 3, 3, Math.sin(t * 2 + k) > -0.5 ? CREAM : '#4a528f');
        R(x0 + 40, bottom - 40, 26, 8, INK); R(x0 + 50, bottom - 34, 4, 34, INK); R(x0 + 30, bottom - 52, 34, 10, '#c5bfe0'); break;
      case 'cuddle':
        R(x0 + 10, bottom - 18, w - 20, 18, '#f7a1c4'); R(x0 + 20, bottom - 28, 40, 14, CREAM); R(x1 - 70, bottom - 28, 40, 14, CREAM);
        for (let k = 0; k < 6; k++) R(x0 + 24 + k * (w - 50) / 5, top + 14 + (k % 2) * 8, 8, 8, '#ffd0e0'); break;
      case 'clock':
        R(x0 + 30, bottom - 30, 70, 8, INK); R(x0 + 60, bottom - 22, 8, 22, INK); R(x0 + 50, bottom - 46, 6, 16, CREAM); R(x0 + 51, bottom - 52, 4, 6, AMBER);
        panel(x1 - 70, top + 14, 44, 44, CREAM, INK, 3); R(x1 - 49, top + 22, 3, 16, INK); break;
      case 'cards':
        R(x0 + 30, bottom - 30, 80, 8, INK); R(x0 + 34, bottom - 29, 72, 5, '#3f9b63'); R(x0 + 40, bottom - 22, 6, 22, '#8a5a44'); R(x0 + 94, bottom - 22, 6, 22, '#8a5a44');
        R(x0 + 50, bottom - 36, 10, 6, CREAM); R(x0 + 70, bottom - 37, 10, 7, RED); break;
      case 'dance':
        for (let k = 0; k < 4; k++) { c.globalAlpha = 0.25; R(x0 + 20 + k * (w - 40) / 4 + Math.sin(t * 2 + k) * 14, top, 24, bottom - top, [RED, AMBER, GREEN, BLUE][k]); }
        c.globalAlpha = 1; R(x0 + w / 2 - 2, top, 4, 14, INK); R(x0 + w / 2 - 10, top + 14, 20, 20, '#c5bfe0'); break;
      case 'ai':
        panel(x0 + 24, top + 12, 90, 50, CREAM, INK, 3); text('p(doom)', x0 + 69, top + 37, 18, INK, { bold: true });
        R(x1 - 80, bottom - 24, 44, 6, INK); R(x1 - 74, bottom - 42, 32, 18, '#7cc6fe'); break;
      case 'drink':
        for (let k = 0; k < 3; k++) { R(x0 + 20 + k * 40, bottom - 30, 34, 30, '#c98d52'); R(x0 + 20 + k * 40, bottom - 30, 34, 4, INK); }
        beer(x1 - 50, bottom, 0.8); beer(x1 - 30, bottom, 0.8, 0.4); break;
      case 'talk':
        R(x0 + 20, bottom - 30, 110, 30, INK); R(x0 + 24, bottom - 26, 102, 14, '#4f9d8a'); R(x0 + 24, bottom - 12, 102, 8, '#6cc2ad');
        R(x1 - 40, bottom - 70, 4, 70, INK); R(x1 - 54, bottom - 82, 32, 16, AMBER); break;
      case 'fryer':
        R(x0 + 10, bottom - 34, 120, 34, '#b8664b'); R(x0 + 10, bottom - 38, 120, 6, '#f1ead8');
        panel(x0 + 50, bottom - 72, 40, 32, '#3b3358', INK, 3); R(x0 + 58, bottom - 60, 24, 12, AMBER); break;
    }
  }

  const mix2 = (minutes) => D.mix('#141a45', '#ffb37a', D.dawn(minutes));
  function drawFork(f, g) {
    const F = L.FORK, x0 = f.x - F.half, x1 = f.x + F.half, names = SD.content.forkRooms;
    const top = G - F.ceiling - 14;
    const off = (fam) => g.cleared.has(fam); // already had that minigame: its person waves you through
    // Rooms: [family, top, bottom]
    const rooms = [[f.high, G - F.ceiling, G - F.floor], [f.low, G - F.under, G]];
    for (const [fam, t0, t1] of rooms) {
      R(x0, t0, x1 - x0, t1 - t0, FORK_WALL[fam]);
      forkProps(fam, x0, x1, t0, t1, g.t);
      const busy = !f.done && !off(fam);
      person(f.x + 6, t1, { ...FORK_LOOK[fam], face: -1, pose: busy ? 'reach' : 'up' });
      panel(x0 + 8, t0 + 4, 112, 20, CREAM, INK, 2);
      text(names[fam], x0 + 64, t0 + 14, 16, INK, { bold: true, maxW: 106 });
    }
    // Floor between them and the ceiling above the upper room
    R(x0 - 4, G - F.floor, x1 - x0 + 8, F.floor - F.under, INK); R(x0, G - F.floor + 3, x1 - x0, F.floor - F.under - 6, '#b07a4f');
    R(x0 - 4, top, x1 - x0 + 8, 14, INK); R(x0, top + 3, x1 - x0, 8, '#b07a4f');
    // Above: the little house's wall goes up to the ceiling, with a window and a lamp
    R(x0 - 4, 0, x1 - x0 + 8, top, INK); R(x0, 0, x1 - x0, top - 3, '#6a4a5a');
    for (let y = 18; y < top - 10; y += 22) for (let x = x0 + ((y / 22) % 2 ? 0 : 22); x < x1 - 10; x += 44) R(x + 2, y, 40, 3, '#5a3d4c');
    panel(f.x - 30, top - 110, 60, 70, mix2(g.minutes), INK, 4); R(f.x - 2, top - 110, 4, 70, INK); R(f.x - 30, top - 77, 60, 4, INK);
    // Who's calling you
    if (!f.done && Math.floor(g.t / 2) % 2 === 0 && Math.abs(g.player.x - f.x) < 560) {
      const [fam, , t1] = rooms[Math.floor(g.t / 4) % 2];
      if (!off(fam)) speech(SD.content.events[fam].invites[0], f.x, t1 - 78, 230);
    }
  }

  // Clock and progress bar: red = still waiting for you, green = done, grey = lost an hour there
  function hud(g) {
    panel(20, 16, 100, 40, INK, AMBER, 3);
    text(SD.render.clockText(g.minutes), 70, 37, 34, AMBER, { bold: true });
    if (g.state === 'title' || g.state === 'games') return;
    const x = 150, w = view.W - x - view.right - 20, at = (v) => x + (w * v) / L.DOOR_X;
    bar(x, 32, w, 8, g.player.x / L.DOOR_X, AMBER);
    L.events.forEach((e) => R(at((e.x0 + e.x1) / 2) - 5, 31, 10, 10, g.lost.has(e.id) ? '#a39bc4' : g.cleared.has(e.id) ? GREEN : RED));
    L.forks.forEach((f) => { R(at(f.x) - 3, 24, 6, 24, f.done ? '#a39bc4' : AMBER); });
    R(x + w, 22, 18, 28, '#c2703d'); R(x + w + 11, 36, 4, 4, AMBER);
    R(at(g.player.x) - 5, 26, 10, 20, CREAM);
  }

  SD.drawLevel = (g) => { drawLevel(g); hud(g); };
})();

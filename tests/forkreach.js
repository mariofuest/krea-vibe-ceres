// Used by tests/index.html: can a fork's room (side 'low' or 'high') be reached?
// Searches over button presses, starting a bit before the fork.
globalThis.SD = globalThis.SD || {};
function forkReach(L, f, side, maxT = 8) {
  const CHOICE = 0.1, N = Math.round(CHOICE / L.STEP);
  const ACTIONS = [{ right: true }, { right: true, jump: true }, {}, { left: true }, { jump: true }, { left: true, jump: true }];
  const p0 = { ...L.newPlayer(), x: f.x - L.FORK.half - 330 };
  while (L.blocks.some((b) => p0.x < b.x + b.w && p0.x + p0.w > b.x && b.y + b.h > L.GROUND - p0.h)) p0.x -= 8;
  let frontier = [{ p: p0, jump: false }];
  for (let i = 0; i * CHOICE < maxT; i++) {
    const next = new Map();
    for (const node of frontier) for (const a of ACTIONS) {
      const p = { ...node.p };
      let hit = null;
      for (let s = 0; s < N && !hit; s++) {
        const x0 = p.x;
        L.stepPlayer(p, { ...a, jumpPressed: s === 0 && a.jump && !node.jump }, L.STEP);
        if (L.forkCrossed(p, x0, p.x)) hit = L.forkSide(p);
      }
      if (hit === side) return true;
      if (hit) continue; // crossed on the other side
      const key = [Math.round(p.x / 8), Math.round(p.y / 8), Math.round(p.vy / 90), Math.round(p.vx / 90), !!a.jump, p.jumping].join();
      if (!next.has(key)) next.set(key, { p, jump: !!a.jump });
    }
    frontier = [...next.values()];
    if (frontier.length > 600) frontier = frontier.filter((_, k) => k % Math.ceil(frontier.length / 600) === 0);
  }
  return false;
}

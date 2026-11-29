// Small synthesised sound effects, so there are no audio files to load.
globalThis.SD = globalThis.SD || {};

(() => {
  let ctx = null;
  let muted = false;
  try { muted = localStorage.getItem('sd-muted') === '1'; } catch { /* storage unavailable */ }

  function tone(freq, at, dur, type = 'square', vol = 0.06, slide = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur);
  }

  const SOUNDS = {
    jump: () => tone(300, 0, 0.14, 'square', 0.04, 260),
    tick: () => tone(520, 0, 0.04, 'square', 0.025),
    beat: () => tone(110, 0, 0.16, 'triangle', 0.22, -60),
    warn: () => { tone(440, 0, 0.1); tone(440, 0.14, 0.1); },
    good: () => { tone(660, 0, 0.08); tone(880, 0.08, 0.12); },
    bad: () => tone(180, 0, 0.25, 'sawtooth', 0.06, -80),
    caught: () => { tone(520, 0, 0.1); tone(390, 0.1, 0.1); tone(310, 0.2, 0.2); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.14)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.14, 0.2, 'triangle', 0.12)),
    end: () => [392, 523, 659, 523, 440, 392].forEach((f, i) => tone(f, i * 0.28, 0.5, 'triangle', 0.1)),
  };

  SD.audio = {
    // Browsers only allow sound after a tap or key press
    unlock() {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
      } catch { ctx = null; }
    },
    play(name) {
      if (!muted && ctx && ctx.state === 'running' && SOUNDS[name]) SOUNDS[name]();
    },
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      try { localStorage.setItem('sd-muted', muted ? '1' : '0'); } catch { /* storage unavailable */ }
      return muted;
    },
  };
})();

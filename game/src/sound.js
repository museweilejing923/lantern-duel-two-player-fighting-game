// Lantern Duel: tiny WebAudio effects, no audio files. One clear job: a thock
// for a hit, a clink for a block, a chime for a lantern burst, a low boom for a KO.
export function createSound() {
  let ctx = null;
  function ensure() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') void ctx.resume();
    } catch { ctx = null; }
    return ctx;
  }
  function tone(freq, dur, type, vol, slide) {
    const ac = ensure(); if (!ac) return;
    try {
      const o = ac.createOscillator(); const g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, ac.currentTime);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, ac.currentTime + dur);
      g.gain.setValueAtTime(vol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
    } catch { /* sound is garnish: never break the fight */ }
  }
  return {
    hit: (heavy) => tone(heavy ? 140 : 220, 0.09, 'square', 0.12, 70),
    block: () => tone(880, 0.06, 'triangle', 0.1, 660),
    super: () => { tone(523, 0.22, 'sine', 0.14); tone(784, 0.3, 'sine', 0.12); },
    ko: () => tone(90, 0.5, 'sawtooth', 0.16, 40),
    unlock: () => ensure(),
  };
}

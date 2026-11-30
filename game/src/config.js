// Lantern Duel: tuning, fighters and moves. One clear job: every number the
// fight runs on lives here, so a match-up change is one edit, not a hunt.
export const STEP = 1 / 60;
export const FIELD = { width: 1280, height: 720, groundY: 620 };
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const BEST_KEY = 'lantern-duel-best';

// Moves: reach in px, damage, and how long each phase lasts (seconds).
// Jab is short and safe, kick reaches further, heavy reaches furthest and
// hurts most but is slow to recover, so a whiffed heavy gets punished.
export const MOVES = {
  jab: { reach: 78, damage: 6, startup: 0.08, active: 0.08, recovery: 0.16, knock: 120, meter: 9, hitstop: 0.06 },
  kick: { reach: 108, damage: 9, startup: 0.13, active: 0.09, recovery: 0.24, knock: 220, meter: 12, hitstop: 0.08 },
  heavy: { reach: 138, damage: 14, startup: 0.22, active: 0.1, recovery: 0.42, knock: 380, meter: 16, hitstop: 0.12 },
  super: { reach: 175, damage: 24, startup: 0.18, active: 0.14, recovery: 0.5, knock: 620, meter: 0, hitstop: 0.16 },
};

// Rin the kite-maker: tall and quick, long light attacks, light hits.
// Bram the smith: broad and slow, short jab, a hammer heavy that ends rounds.
export const FIGHTERS = [
  {
    id: 'rin', name: 'RIN', title: 'the Kite-Maker', color: '#2fd6c8', dark: '#0e7d74',
    accent: '#ffe9a8', speed: 330, jumpV: 980, width: 62, height: 168,
    moves: { jab: { ...MOVES.jab, reach: 92 }, kick: { ...MOVES.kick, reach: 128 }, heavy: { ...MOVES.heavy, reach: 150, damage: 12 }, super: MOVES.super },
  },
  {
    id: 'bram', name: 'BRAM', title: 'the Smith', color: '#ff9a3d', dark: '#a34d12',
    accent: '#ffd23d', speed: 265, jumpV: 900, width: 84, height: 178,
    moves: { jab: { ...MOVES.jab, reach: 70 }, kick: { ...MOVES.kick, reach: 100 }, heavy: { ...MOVES.heavy, reach: 148, damage: 18 }, super: MOVES.super },
  },
];

export const GRAVITY = 2600;
export const BLOCK_CHIP = 2;
export const SUPER_COST = 100;

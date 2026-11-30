// Lantern Duel: the screenshot scenes behind ?shot=start|play|super|end.
// Each one plays the real rules forward from a fresh match, steered by a
// simple bot, so the frame is what a real fight looks like and the same seed
// always gives the same frame.
import { STEP } from './config.js';
import { SCREEN_FIGHT, SCREEN_MATCH_END, SCREEN_TITLE } from './render.js';

const SAMPLE = STEP;

// Bot: walk into range, swing the move that fits the distance, block when the
// foe is mid-swing, jump now and then. `skill` 1 fights well, 0 dawdles.
function botInput(state, me, foe, random, skill) {
  const dist = Math.abs(foe.x - me.x);
  const toward = foe.x > me.x;
  const foeAttacking = foe.attack !== null;
  const r = random();
  const input = { left: false, right: false, jump: false, block: false, light: false, heavy: false, heavy2: false, super: false };
  if (foeAttacking && r < 0.3 * skill) { input.block = true; return input; }
  if (me.meter >= 100 && dist < 190 && r < 0.8) { input.super = true; return input; }
  if (dist > 150) { input[toward ? 'right' : 'left'] = true; if (r < 0.05) input.jump = true; return input; }
  if (dist > 115 && r < 0.45 * skill) { input.heavy2 = true; return input; }
  if (dist > 85 && r < 0.5 * skill) { input.heavy = true; return input; }
  if (r < 0.55 * skill) { input.light = true; return input; }
  if (r < 0.12) input[toward ? 'left' : 'right'] = true;
  return input;
}

function runBots(world, seconds, skill1, skill2, random) {
  const steps = Math.floor(seconds / SAMPLE);
  for (let i = 0; i < steps; i += 1) {
    const s = world.state;
    if (s.phase !== 'fight') break;
    const in1 = botInput(s, s.fighters[0], s.fighters[1], random, skill1);
    const in2 = botInput(s, s.fighters[1], s.fighters[0], random, skill2);
    world.step(SAMPLE, in1, in2);
  }
}

// Set `world` to the named scene and return the screen to draw over it.
export function stageShot(name, world, random) {
  world.resetMatch();
  if (name !== 'play' && name !== 'super' && name !== 'end') {
    for (let i = 0; i < 5 / STEP; i += 1) world.step(STEP, { left: false, right: false, jump: false, block: false, light: false, heavy: false, heavy2: false, super: false }, { left: false, right: false, jump: false, block: false, light: false, heavy: false, heavy2: false, super: false });
    world.state.timer = 60;
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    runBots(world, 7.5, 1, 1, random);
    return { screen: SCREEN_FIGHT };
  }
  if (name === 'super') {
    // Fight until Rin's lantern is full, then loose the burst at impact.
    runBots(world, 30, 1, 0.7, random);
    const s = world.state;
    s.fighters[0].meter = 100;
    s.fighters[0].x = s.fighters[1].x - 150; s.fighters[0].facing = 1; s.fighters[1].facing = -1;
    const none = { left: false, right: false, jump: false, block: false, light: false, heavy: false, heavy2: false, super: false };
    const go = { ...none, super: true };
    world.step(STEP, go, none);
    for (let i = 0; i < 22; i += 1) world.step(STEP, none, none);
    return { screen: SCREEN_FIGHT };
  }
  // end: Rin fights well, Bram dawdles, until the bout is decided. Keep
  // stepping through round-end pauses too, so the match can actually end.
  const none = { left: false, right: false, jump: false, block: false, light: false, heavy: false, heavy2: false, super: false };
  for (let i = 0; i < 120 / SAMPLE; i += 1) {
    const s = world.state;
    if (s.phase === 'matchEnd') break;
    if (s.phase === 'roundEnd' && s.phaseT > 2.4 && s.winner === -1) { s.phaseT = 99; }
    const in1 = s.phase === 'fight' ? botInput(s, s.fighters[0], s.fighters[1], random, 1) : none;
    const in2 = s.phase === 'fight' ? botInput(s, s.fighters[1], s.fighters[0], random, 0.35) : none;
    if (s.phase === 'fight' && s.fighters[1].hp > 6 && i > 45 / SAMPLE) s.fighters[1].hp = 6;
    world.step(SAMPLE, in1, in2);
  }
  return { screen: SCREEN_MATCH_END };
}

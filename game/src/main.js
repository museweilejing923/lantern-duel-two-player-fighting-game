// Lantern Duel: boot and the one loop. Input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there.
// The game moves between title, fight, paused and match-end screens.
// ?seed=N fixes the fight's randomness. ?shot=start|play|super|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BLOCK, EVENT_HIT, EVENT_KO, EVENT_SUPER } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_FIGHT, SCREEN_MATCH_END, SCREEN_PAUSED, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();
let clock = 0;

function runShot(name) {
  const scene = stageShot(name, world, createRandom(seed));
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, clock);
    clock += 1 / 60;
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  function announce(message) { status.textContent = message; }
  function startMatch() {
    world.resetMatch(); accumulator = 0; screen = SCREEN_FIGHT; sound.unlock();
    announce('Lantern Duel. Rin versus Bram, best of three rounds.');
  }
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    clock += 1 / 60;
    const actions = input.takeActions();
    if (actions & ACTION_RESTART && screen === SCREEN_FIGHT) startMatch();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_MATCH_END)) startMatch();
    else if (actions & ACTION_PAUSE && screen === SCREEN_FIGHT) { screen = SCREEN_PAUSED; announce('Paused.'); }
    else if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) { screen = SCREEN_FIGHT; announce('Playing.'); }
    if (screen === SCREEN_TITLE || screen === SCREEN_FIGHT) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_FIGHT)) {
        if (screen === SCREEN_TITLE) {
          world.step(STEP, { left: false, right: false, jump: false, block: false, light: false, heavy: false, heavy2: false, super: false }, { left: false, right: false, jump: false, block: false, light: false, heavy: false, heavy2: false, super: false });
        } else {
          const [in1, in2] = input.readBoth();
          const events = world.step(STEP, in1, in2);
          if (events & EVENT_HIT) sound.hit((events & EVENT_KO) !== 0);
          if (events & EVENT_BLOCK) sound.block();
          if (events & EVENT_SUPER) sound.super();
          if (events & EVENT_KO) { sound.ko(); announce(`${world.state.fighters[world.state.winner].def.name} takes the round.`); }
          if (world.state.phase === 'matchEnd') screen = SCREEN_MATCH_END;
        }
        accumulator -= STEP;
      }
    } else accumulator = 0;
    renderer.draw(world.state, screen, clock);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_FIGHT) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });
  announce('Lantern Duel. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

// Lantern Duel: keyboard and mouse input. One clear job: turn keys and clicks
// into fighter inputs and menu actions, with attack presses as edges so a
// held key does not queue a second swing by itself.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;

const P1_KEYS = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', light: 'KeyF', heavy: 'KeyG', heavy2: 'KeyH', super: 'KeyT' };
const P2_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', light: 'Comma', heavy: 'Period', heavy2: 'Slash', super: 'Quote' };

export function createInput(canvas) {
  const held = new Set();
  const edges = new Set();
  let actions = 0;
  function onDown(e) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) edges.add(e.code);
    held.add(e.code);
    if (e.code === 'Enter' || e.code === 'Space') actions |= ACTION_CONFIRM;
    if (e.code === 'KeyP' || e.code === 'Escape') actions |= ACTION_PAUSE;
    if (e.code === 'KeyR') actions |= ACTION_RESTART;
  }
  function onUp(e) { held.delete(e.code); }
  function onClick() { actions |= ACTION_CONFIRM; }
  window.addEventListener('keydown', onDown);
  window.addEventListener('keyup', onUp);
  canvas.addEventListener('mousedown', onClick);

  function read(map) {
    const out = { left: held.has(map.left), right: held.has(map.right), jump: edges.has(map.jump),
      block: held.has(map.block), light: edges.has(map.light), heavy: edges.has(map.heavy),
      heavy2: edges.has(map.heavy2), super: edges.has(map.super) };
    return out;
  }
  function readBoth() {
    const pair = [read(P1_KEYS), read(P2_KEYS)];
    edges.clear();
    return pair;
  }
  function takeActions() {
    const a = actions; actions = 0;
    return a;
  }
  return { readBoth, takeActions };
}

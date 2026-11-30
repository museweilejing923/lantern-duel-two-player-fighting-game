// Lantern Duel: the fight itself, no drawing and no browser in it. Two
// fighters, health and lantern meter, rounds and a best-of-three match.
// step() advances one fixed step and returns bit flags, so the caller can
// play a sound or announce without the world knowing about screens.
import { FIELD, FIGHTERS, GRAVITY, ROUND_TIME, ROUNDS_TO_WIN, STEP, BLOCK_CHIP, SUPER_COST } from './config.js';

export const EVENT_HIT = 1;
export const EVENT_BLOCK = 2;
export const EVENT_KO = 4;
export const EVENT_ROUND = 8;
export const EVENT_SUPER = 16;

function bodyOf(f) {
  return { x: f.x - f.def.width / 2, y: f.y - f.def.height, width: f.def.width, height: f.def.height };
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  function makeFighter(def, x, facing) {
    return { def, x, y: FIELD.groundY, vx: 0, vy: 0, facing, hp: 100, meter: 0,
      state: 'idle', stateT: 0, attack: null, attackT: 0, hitDone: false,
      blocking: false, onGround: true, wins: 0 };
  }
  const fighters = [makeFighter(FIGHTERS[0], 380, 1), makeFighter(FIGHTERS[1], 900, -1)];
  const state = { fighters, timer: ROUND_TIME, round: 1, phase: 'fight', phaseT: 0,
    winner: -1, matchWinner: -1, hitstop: 0, shake: 0, flash: 0,
    sparks: [], floats: [], roundText: '' };

  function resetRound() {
    fighters[0].x = 380; fighters[1].x = 900;
    for (const f of fighters) {
      f.y = FIELD.groundY; f.vx = 0; f.vy = 0; f.hp = 100; f.meter = f.meter >= SUPER_COST ? SUPER_COST : f.meter;
      f.state = 'idle'; f.stateT = 0; f.attack = null; f.blocking = false; f.onGround = true;
    }
    state.timer = ROUND_TIME; state.phase = 'fight'; state.phaseT = 0; state.winner = -1;
    state.hitstop = 0; state.shake = 0; state.flash = 0; state.sparks = []; state.floats = [];
  }

  function resetMatch() {
    for (const f of fighters) { f.wins = 0; f.meter = 0; }
    state.round = 1; state.matchWinner = -1; state.roundText = '';
    resetRound();
  }

  function spark(x, y, color, n) {
    for (let i = 0; i < n; i += 1) {
      state.sparks.push({ x, y, vx: (random() - 0.5) * 520, vy: -random() * 420, life: 0.28 + random() * 0.2, color });
    }
  }

  function startAttack(f, kind) {
    const move = f.def.moves[kind];
    if (kind === 'super' && f.meter < SUPER_COST) return false;
    if (kind === 'super') { f.meter = 0; state.flash = 0.22; }
    f.attack = kind; f.attackT = 0; f.hitDone = false; f.state = 'attack'; f.stateT = 0;
    return true;
  }

  function landHit(att, def, move) {
    const dir = att.facing;
    const hx = att.x + dir * (att.def.width / 2 + move.reach / 2);
    const hy = att.y - att.def.height * 0.55;
    const blocked = def.blocking && def.onGround && def.facing === -dir && def.state !== 'hit';
    if (blocked) {
      def.hp = Math.max(0, def.hp - BLOCK_CHIP);
      def.vx = dir * 140; def.state = 'block'; def.stateT = 0.18;
      spark(hx, hy, '#9fd8ff', 8); state.floats.push({ x: hx, y: hy - 30, text: 'BLOCK', life: 0.6, color: '#9fd8ff' });
      return EVENT_BLOCK;
    }
    def.hp = Math.max(0, def.hp - move.damage);
    def.vx = dir * move.knock; def.vy = def.onGround ? -60 : def.vy;
    def.state = 'hit'; def.stateT = move.damage >= 14 ? 0.35 : 0.22; def.attack = null;
    att.meter = Math.min(SUPER_COST, att.meter + move.meter);
    def.meter = Math.min(SUPER_COST, def.meter + 4);
    state.hitstop = move.hitstop; state.shake = move.damage >= 14 ? 9 : 5;
    spark(hx, hy, att.def.accent, 14);
    state.floats.push({ x: hx, y: hy - 34, text: `-${move.damage}`, life: 0.7, color: '#ffffff' });
    if (def.hp <= 0) return EVENT_HIT | EVENT_KO;
    return EVENT_HIT;
  }

  function endRound(winner) {
    state.winner = winner; state.phase = 'roundEnd'; state.phaseT = 0;
    fighters[winner].wins += 1;
    const loser = fighters[1 - winner];
    loser.state = 'ko'; loser.stateT = 0; loser.attack = null;
    state.roundText = fighters[winner].wins >= ROUNDS_TO_WIN ? `${fighters[winner].def.name} WINS THE BOUT` : `ROUND ${state.round} — ${fighters[winner].def.name} TAKES IT`;
    return EVENT_ROUND;
  }

  function stepFighter(f, foe, input, dt) {
    if (f.state === 'ko') return;
    if (f.stateT > 0) f.stateT -= dt;
    if (f.state === 'hit' && f.stateT <= 0) f.state = 'idle';
    if (f.state === 'block' && f.stateT <= 0) f.state = 'idle';
    f.blocking = Boolean(input.block) && f.onGround && f.state !== 'attack' && f.state !== 'hit';
    if (f.attack) {
      const move = f.def.moves[f.attack];
      f.attackT += dt;
      const total = move.startup + move.active + move.recovery;
      if (!f.hitDone && f.attackT >= move.startup && f.attackT <= move.startup + move.active) {
        const dir = f.facing;
        const box = { x: dir === 1 ? f.x + f.def.width / 2 : f.x - f.def.width / 2 - move.reach, y: f.y - f.def.height, width: move.reach, height: f.def.height };
        if (overlaps(box, bodyOf(foe))) { f.hitDone = true; return landHit(f, foe, move); }
      }
      if (f.attackT >= total) { f.attack = null; f.state = 'idle'; }
      return 0;
    }
    if (f.state === 'hit' || f.state === 'block') { /* stun: no control */ }
    else {
      if (input.jump && f.onGround) { f.vy = -f.def.jumpV; f.onGround = false; f.state = 'jump'; }
      if (input.light) startAttack(f, 'jab');
      else if (input.heavy) startAttack(f, 'kick');
      else if (input.super) { if (startAttack(f, 'super')) return EVENT_SUPER; }
      else if (input.heavy2) startAttack(f, 'heavy');
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (dir !== 0 && f.onGround && !f.blocking) { f.x += dir * f.def.speed * dt; f.state = 'walk'; }
      else if (f.onGround && f.state !== 'attack') f.state = f.blocking ? 'block' : 'idle';
    }
    f.vy += GRAVITY * dt;
    f.y += f.vy * dt;
    f.x += f.vx * dt;
    f.vx *= 0.82;
    if (f.y >= FIELD.groundY) { f.y = FIELD.groundY; f.vy = 0; f.onGround = true; if (f.state === 'jump') f.state = 'idle'; }
    f.x = Math.max(50, Math.min(FIELD.width - 50, f.x));
    // Face the foe whenever free to act.
    if (f.state !== 'attack' && f.state !== 'hit') f.facing = foe.x >= f.x ? 1 : -1;
    return 0;
  }

  function step(dt, in1, in2) {
    let events = 0;
    if (state.hitstop > 0) { state.hitstop -= dt; return 0; }
    if (state.flash > 0) state.flash -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 30);
    for (const s of state.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 900 * dt; s.life -= dt; }
    state.sparks = state.sparks.filter((s) => s.life > 0);
    for (const fl of state.floats) { fl.y -= 46 * dt; fl.life -= dt; }
    state.floats = state.floats.filter((fl) => fl.life > 0);
    if (state.phase === 'fight') {
      state.timer -= dt;
      events |= stepFighter(fighters[0], fighters[1], in1, dt);
      events |= stepFighter(fighters[1], fighters[0], in2, dt);
      if (fighters[0].hp <= 0 || fighters[1].hp <= 0) {
        events |= endRound(fighters[0].hp <= 0 ? 1 : 0);
      } else if (state.timer <= 0) {
        state.timer = 0;
        if (fighters[0].hp === fighters[1].hp) { state.roundText = 'DRAW — FIGHT AGAIN'; state.phase = 'roundEnd'; state.phaseT = 0; state.winner = -1; events |= EVENT_ROUND; }
        else events |= endRound(fighters[0].hp > fighters[1].hp ? 0 : 1);
      }
    } else if (state.phase === 'roundEnd') {
      state.phaseT += dt;
      if (state.phaseT > 2.4) {
        if (state.matchWinner >= 0 || fighters[0].wins >= ROUNDS_TO_WIN || fighters[1].wins >= ROUNDS_TO_WIN) {
          state.matchWinner = fighters[0].wins > fighters[1].wins ? 0 : 1;
          state.phase = 'matchEnd';
        } else if (state.winner === -1) { resetRound(); }
        else { state.round += 1; resetRound(); }
      }
    }
    return events;
  }

  resetMatch();
  return { state, resetMatch, resetRound, step };
}

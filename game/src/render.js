// Lantern Duel: everything the eye sees. One clear job: paint the night-market
// bridge, the two fighters, the HUD and the screens, from world state only.
import { FIELD, ROUND_TIME } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_FIGHT = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_MATCH_END = 3;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function bar(ctx, x, y, w, h, frac, color, dark, flip) {
  ctx.fillStyle = '#101018'; rr(ctx, x, y, w, h, 6); ctx.fill();
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  ctx.fillStyle = color;
  if (flip) { rr(ctx, x + w - 2 - fw, y + 2, fw, h - 4, 4); ctx.fill(); }
  else { rr(ctx, x + 2, y + 2, fw, h - 4, 4); ctx.fill(); }
  ctx.strokeStyle = dark; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 6); ctx.stroke();
}

function lantern(ctx, x, y, s, color, t) {
  const sway = Math.sin(t * 1.4 + x * 0.01) * 4;
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.lineTo(x + sway, y); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x + sway, y + 12, 13 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,180,0.85)';
  ctx.beginPath(); ctx.ellipse(x + sway, y + 10, 6 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a1f1f'; ctx.fillRect(x + sway - 5 * s, y - 8 * s, 10 * s, 5 * s);
  ctx.fillRect(x + sway - 5 * s, y + 26 * s, 10 * s, 5 * s);
}

function drawStage(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, '#1b1440'); sky.addColorStop(0.55, '#3d2358'); sky.addColorStop(1, '#7a3b4d');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(1080, 110, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.25)';
  ctx.beginPath(); ctx.arc(1080, 110, 78, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 40; i += 1) {
    const sx = (i * 173) % 1280, sy = (i * 97) % 220;
    ctx.fillRect(sx, sy, 2, 2);
  }
  // Market stalls, dark against the dusk, so the fighters always pop.
  ctx.fillStyle = '#241a33';
  for (const [x, w, h] of [[60, 220, 150], [340, 180, 120], [980, 200, 135], [1180, 160, 110]]) {
    ctx.fillRect(x, 470 - h, w, h);
    ctx.fillStyle = '#3a2440'; ctx.beginPath(); ctx.moveTo(x - 12, 470 - h); ctx.lineTo(x + w / 2, 470 - h - 46); ctx.lineTo(x + w + 12, 470 - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241a33';
  }
  // Lantern strings across the bridge.
  ctx.strokeStyle = '#2c1e14'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(640, 230, 1280, 150); ctx.stroke();
  for (let i = 0; i < 9; i += 1) lantern(ctx, 70 + i * 140, 185 + Math.sin(i * 0.8) * 12, 1, i % 2 ? '#ff5a4e' : '#ffb13d', t);
  // Wooden bridge planks.
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, FIELD.groundY, FIELD.width, 100);
  ctx.fillStyle = '#6d4729';
  for (let x = 0; x < FIELD.width; x += 86) ctx.fillRect(x, FIELD.groundY, 80, 100);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = 0; x < FIELD.width; x += 86) { ctx.beginPath(); ctx.moveTo(x, FIELD.groundY); ctx.lineTo(x, FIELD.height); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, FIELD.groundY, FIELD.width, 4);
}

function drawFighter(ctx, f, t) {
  const d = f.def;
  const flash = f.state === 'hit' && Math.floor(t * 20) % 2 === 0;
  const ko = f.state === 'ko';
  ctx.save();
  ctx.translate(f.x, f.y);
  if (ko) ctx.rotate(f.facing * 1.45);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
  const bob = f.state === 'walk' ? Math.sin(t * 12) * 3 : Math.sin(t * 2.4) * 2;
  ctx.translate(0, -bob);
  ctx.scale(f.facing, 1);
  const body = flash ? '#ffffff' : d.color;
  const dark = flash ? '#dddddd' : d.dark;
  // Legs, robe/apron, torso, head.
  ctx.fillStyle = dark; ctx.fillRect(-16, -62, 14, 62); ctx.fillRect(4, -62, 14, 62);
  ctx.fillStyle = body; rr(ctx, -30, -128, 60, 72, 12); ctx.fill();
  ctx.fillStyle = d.accent; ctx.fillRect(-30, -96, 60, 8);
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(4, -148, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a12'; ctx.beginPath(); ctx.arc(4, -152, 20, Math.PI, 0); ctx.fill();
  if (d.id === 'rin') {
    // Wide straw hat and the kite on her back.
    ctx.fillStyle = '#e8c96a'; ctx.beginPath(); ctx.ellipse(4, -160, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c96a'; ctx.fillRect(-8, -178, 24, 18);
    ctx.strokeStyle = d.accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-26, -120); ctx.lineTo(-58, -168); ctx.lineTo(-30, -186); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,233,168,0.9)'; ctx.beginPath(); ctx.moveTo(-26, -120); ctx.lineTo(-58, -168); ctx.lineTo(-30, -186); ctx.closePath(); ctx.fill();
  } else {
    // Smith's beard, apron and hammer resting on his shoulder.
    ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(8, -132, 13, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#3d2b1a'; rr(ctx, -24, -122, 48, 60, 8); ctx.fill();
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-20, -128); ctx.lineTo(-44, -176); ctx.stroke();
    ctx.fillStyle = '#c9c9c9'; ctx.fillRect(-56, -196, 26, 20);
  }
  // Arm + weapon: extended while attacking, guard up while blocking.
  const atk = f.attack;
  const reach = atk ? d.moves[atk].reach : 0;
  const ext = atk ? Math.min(1, f.attackT / d.moves[atk].startup) * reach : 0;
  ctx.strokeStyle = body; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, -112);
  if (f.blocking) { ctx.lineTo(52, -128); }
  else if (atk) { ctx.lineTo(22 + ext, -118); }
  else { ctx.lineTo(38, -96 + Math.sin(t * 2.4) * 3); }
  ctx.stroke();
  if (d.id === 'bram' && atk === 'heavy') {
    ctx.fillStyle = '#c9c9c9'; ctx.fillRect(14 + ext, -138, 30, 22);
  }
  if (d.id === 'rin' && atk) {
    ctx.strokeStyle = d.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(22 + ext, -118); ctx.lineTo(22 + ext + 26, -132); ctx.stroke();
  }
  // Block shield.
  if (f.blocking) {
    ctx.strokeStyle = 'rgba(159,216,255,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(56, -110, 34, -1.2, 1.2); ctx.stroke();
  }
  // Range arc: the reach of the move now out, faint so the eye reads it.
  if (atk) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(0, -90, reach + 34, -0.5, 0.5); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  // Lantern meter glow over a fighter whose burst is ready.
  if (f.meter >= 100 && f.state !== 'ko') {
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('✦ BURST READY ✦', f.x, f.y - f.def.height - 26);
  }
}

function drawHud(ctx, s, t) {
  const [a, b] = s.fighters;
  ctx.textAlign = 'left';
  bar(ctx, 36, 26, 480, 26, a.hp / 100, a.def.color, a.def.dark, false);
  bar(ctx, 764, 26, 480, 26, b.hp / 100, b.def.color, b.def.dark, true);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${a.def.name} · ${a.def.title}`, 36, 78);
  ctx.textAlign = 'right';
  ctx.fillText(`${b.def.name} · ${b.def.title}`, 1244, 78);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#101018'; rr(ctx, 596, 18, 88, 56, 10); ctx.fill();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; rr(ctx, 596, 18, 88, 56, 10); ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 30px sans-serif';
  ctx.fillText(String(Math.ceil(Math.max(0, s.timer))), 640, 58);
  // Round pips.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < a.wins ? a.def.color : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(52 + i * 26, 96, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < b.wins ? b.def.color : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1228 - i * 26, 96, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Lantern meters.
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8'; ctx.fillText('LANTERN', 36, 122);
  bar(ctx, 36, 128, 220, 12, a.meter / 100, '#ffb13d', '#7a4a12', false);
  ctx.textAlign = 'right'; ctx.fillText('LANTERN', 1244, 122);
  bar(ctx, 1024, 128, 220, 12, b.meter / 100, '#ffb13d', '#7a4a12', true);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '15px sans-serif';
  ctx.fillText('P1  A/D move · W jump · S block · F jab · G kick · H heavy · T lantern burst      P2  ←/→ move · ↑ jump · ↓ block · , jab · . kick · / heavy · \' burst', 640, 700);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state, screen, t) {
    canvas.width = FIELD.width; canvas.height = FIELD.height;
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    drawStage(ctx, t);
    for (const f of state.fighters) drawFighter(ctx, f, t);
    // Hit sparks and damage numbers.
    for (const s of state.sparks) {
      ctx.strokeStyle = s.color; ctx.lineWidth = 3; ctx.globalAlpha = Math.max(0, s.life * 3);
      ctx.beginPath(); ctx.moveTo(s.x - 8, s.y); ctx.lineTo(s.x + 8, s.y); ctx.moveTo(s.x, s.y - 8); ctx.lineTo(s.x, s.y + 8); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
    for (const fl of state.floats) {
      ctx.globalAlpha = Math.max(0, fl.life);
      ctx.fillStyle = fl.color; ctx.fillText(fl.text, fl.x, fl.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (state.flash > 0) { ctx.fillStyle = `rgba(255,233,168,${state.flash * 2})`; ctx.fillRect(0, 0, FIELD.width, FIELD.height); }
    drawHud(ctx, state, t);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(16,10,32,0.72)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 84px sans-serif';
      ctx.fillText('LANTERN DUEL', 640, 250);
      ctx.fillStyle = '#2fd6c8'; ctx.font = 'bold 34px sans-serif';
      ctx.fillText('RIN the Kite-Maker', 400, 330);
      ctx.fillStyle = '#ff9a3d';
      ctx.fillText('BRAM the Smith', 880, 330);
      ctx.fillStyle = '#ffffff'; ctx.font = '26px sans-serif';
      ctx.fillText('Two fighters · one bridge · best of three rounds', 640, 390);
      ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 24px sans-serif';
      ctx.fillText('Click or press Enter to fight — first to two rounds takes the bout', 640, 440);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '19px sans-serif';
      ctx.fillText('Land hits to light your lanterns. A full lantern unleashes a Lantern Burst.', 640, 490);
      ctx.fillText('Heavy moves reach furthest but recover slowly — whiff one and get punished.', 640, 522);
    }
    if (state.phase === 'roundEnd' && screen === SCREEN_FIGHT) {
      ctx.fillStyle = 'rgba(16,10,32,0.6)'; ctx.fillRect(0, 240, FIELD.width, 130);
      ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center'; ctx.font = 'bold 52px sans-serif';
      ctx.fillText(state.roundText || 'ROUND OVER', 640, 300);
      ctx.fillStyle = '#ffffff'; ctx.font = '22px sans-serif';
      ctx.fillText(state.matchWinner >= 0 ? '' : 'Next round begins shortly…', 640, 345);
    }
    if (screen === SCREEN_MATCH_END && state.matchWinner >= 0) {
      ctx.fillStyle = 'rgba(16,10,32,0.78)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      const w = state.fighters[state.matchWinner];
      ctx.textAlign = 'center';
      ctx.fillStyle = w.def.color; ctx.font = 'bold 72px sans-serif';
      ctx.fillText(`${w.def.name} WINS THE BOUT`, 640, 300);
      ctx.fillStyle = '#ffffff'; ctx.font = '26px sans-serif';
      ctx.fillText(`${w.def.name} ${w.def.title} · ${w.wins} — ${state.fighters[1 - state.matchWinner].wins}`, 640, 360);
      ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 24px sans-serif';
      ctx.fillText('Press Enter or click for a rematch', 640, 420);
    }
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(16,10,32,0.7)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = 'bold 56px sans-serif';
      ctx.fillText('PAUSED', 640, 360);
      ctx.font = '22px sans-serif'; ctx.fillText('P or Esc to resume', 640, 410);
    }
  }
  return { draw };
}

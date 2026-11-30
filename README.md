# Lantern Duel — Rin vs Bram

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/museweilejing923/lantern-duel-two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/museweilejing923/lantern-duel-two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A complete two-player fighting game on one screen: **Rin the Kite-Maker** (teal, tall, long light attacks) versus **Bram the Smith** (amber, broad, a hammer heavy that ends rounds), duelling on a night-market bridge under paper lanterns. Best of three rounds, 60-second timer, health bars, round pips and a winner's banner.

The twist is the **lantern meter**: every landed hit lights a paper lantern. A full lantern unleashes a **Lantern Burst** super — the longest reach in the game, a screen flash and a hard knockback. Moves have distinct reach and recovery on purpose: jab is short and safe, kick reaches further, heavy reaches furthest and hurts most but recovers slowly, so a whiffed heavy gets punished. Blocking reads (blue shield, chip damage only), hits freeze the action for a frame and throw sparks and damage numbers.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request: plain static files under `game/`, Node 22 standard library only for the hand-in (`main.ts`).

## Controls

- **Player 1 (Rin):** A/D move · W jump · S block · F jab · G kick · H heavy · T lantern burst
- **Player 2 (Bram):** ←/→ move · ↑ jump · ↓ block · , jab · . kick · / heavy · ' lantern burst
- Click or Enter to start, P / Esc to pause, R to restart a round, Enter for a rematch.

## Screenshots

`?shot=start|play|super|end&seed=1` stages each scene from the real rules, so every screenshot in `screenshots/` is a render of the game's own code: the title, a mid-fight clash with range arcs, a Lantern Burst at impact, and the KO that ends the bout.

## Layout

- `game/src/config.js` — tuning, fighters and moves
- `game/src/world.js` — the fight: physics, combat, rounds, match
- `game/src/render.js` — stage, fighters, HUD and screens
- `game/src/input.js` — keyboard and mouse
- `game/src/sound.js` — WebAudio effects, no audio files
- `game/src/shots.js` — screenshot scenes played by a bot
- `game/src/main.js` — boot and the game loop
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=quick-meteor-45-6995&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>

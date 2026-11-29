# Ember Clash — Kira vs Boru

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Ritwan007/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Ritwan007/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

A two-player fighting game, built for the [make.fun](https://make.fun) competition
"Make the best two-player fighting game". Two original fighters — **Kira, the Ember
Blade** and **Boru, the Stone Fist** — duel in a volcano valley arena. First to two
rounds takes the match.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network, no build step, no dependencies.

- **Player 1 (Kira):** A/D move · W jump · S block · F light · G heavy · H special
- **Player 2 (Boru):** ←/→ move · ↑ jump · ↓ block · , light · . heavy · / special
- **R** restarts the match; click or press Enter on the title screen to fight.

## The fighters

- **Kira** is fast and light: a quick Ember Jab, a long Flame Arc, and the Ember Dash
  Slash special that lunges across the arena.
- **Boru** is slow and heavy: a Stone Jab, a crushing Boulder Swing, and the Quake Slam
  special that shakes the ground.

Light is fast and short, heavy is slow and long, special is the signature move. Block
holds off damage (1 chip) when you face the attacker. Hits freeze the action for a
few frames (hit-stop), throw sparks, and shake the screen; the round ends on KO or
when the 60-second clock runs out, and the higher health wins.

## Layout

- `game/` — the playable game, plain static files: `index.html` plus `src/` modules,
  one clear job each (`config`, `fighter`, `input`, `combat`, `render`, `audio`,
  `shots`, `main`).
- `screenshots/` — three real renders of the game running in a browser.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with the kit's `vendor/makefun-game.ts`.
- `serve.ts` — a tiny local static server for play-testing.

## License

MIT — see [LICENSE](LICENSE).

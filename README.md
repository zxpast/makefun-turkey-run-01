# makefun-turkey-run-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zxpast/makefun-turkey-run-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zxpast/makefun-turkey-run-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash — The Great Thanksgiving Escape: a 2D auto-runner where turkey Giblet sprints 1,500 yards through Farmyard, Pumpkin Patch and Kitchen, dodging ovens, carving knives, rolling pins and boiling pots. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## The game

- **Three stages** — Farmyard, Pumpkin Patch, Kitchen: 1,500 yards to FREEDOM while Farmer Barnaby Brine closes in behind you.
- **Move** — double jump, slide under the rolling pin, hide in the haystack when the farmer gets too close.
- **Hazards** — hot ovens, flying carving knives, boiling pots; grab corn and feathers to buy distance.
- **Feel** — code-drawn art, WebAudio sounds, a live HUD (score, distance, lives, stage), title → run → caught → restart → escape flow.
- No network request: every file the game loads lives under `game/`.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
cd out/game
python3 -m http.server 8080
```

Then open http://localhost:8080. No build step; Node 22 standard library only.

## Controls

| Keys | Action |
| --- | --- |
| Space / ↑ / W (twice) | Jump / double jump |
| ↓ / S | Slide |
| H | Hide in the haystack |
| R | Restart |
| P | Pause |
| M | Mute |
| Click / tap | Jump |

---

<sub>Entered on [make.fun](https://make.fun/?ref=6hmpy1rq&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>

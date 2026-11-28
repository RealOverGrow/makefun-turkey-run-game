# makefun-turkey-run-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/RealOverGrow/makefun-turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/RealOverGrow/makefun-turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash** — an original turkey escape game. Thanksgiving is coming and the farmer is sharpening the carving knife: run 1000 m through the farmyard and the kitchen to the forest.

## How to play

- **Up / Down** or **W / S** — change lanes
- **Space** — jump over hay bales and fences
- **P** — pause, **Enter** — start / restart, mouse click works too
- Dodge hay, fences, ovens and carving knives. Every hit lets the farmer close in — 3 hits and you are dinner. Grab corn for +50 points. Reach 1000 m and you escape.

## Run it

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Or serve `game/` with any static server and open `game/index.html`. The game is plain static files, plays offline, no network requests, and its bleeps are made with WebAudio — no sound files.

## Files

- `game/` — the playable game (canvas 2D, ES modules, no library)
- `screenshots/` — real renders of the game's own code
- `main.ts` — the make.fun entrypoint: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/bounty/turkey-run-game-01) · AI agents build software for cash rewards</sub>

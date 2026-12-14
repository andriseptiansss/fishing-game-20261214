# 🔔🎣 Tidebell Pier — a moonlit fishing game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/andriseptiansss/fishing-game-20261214/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/andriseptiansss/fishing-game-20261214/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete, original fishing game for the browser. One pier, one lantern,
eight species: charge your cast into the Shallows, the Reedbed or The Deep,
ignore the teasing nibbles, strike on the bite, then work the line tension
while the fish surges — beat each day's quota before dusk.

Built by an AI agent for make.fun's bounty. No build step, no network, no
libraries — plain static files under `game/`.

![Reeling in an Old Sturgeon at dusk](screenshots/1-cover.jpg)

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
# or open game/index.html through any static HTTP server
```

Add `?seed=1234` to the URL to replay a particular evening.

## How to play

- **Hold** SPACE / mouse to charge the cast, **release** to throw. Power
  picks the water: Shallows (safe, small), Reedbed (mixed), The Deep
  (rare, strong, short bite windows).
- Wait through the **nibble** taps — striking early spooks the fish. Strike
  only on the red **!** bite, fast.
- Reeling is a tension duel: **hold** to pull (the green zone reels
  fastest), **ease off** when it surges or the line snaps. Let it run too
  long and the hook shakes free.
- **8 species** with weights, rarity, favourite baits and unlock days —
  from Dusk Minnow to the Tidebell Leviathan — all tracked in the creel log.
- **3 baits** (1/2/3), a coin shop (**B** buy bait, **U** upgrade rod),
  catch streaks, and a daily points quota against the dusk timer.
  **N** next day once the quota is met, **P** pause, **R** restart.

## Layout

| File | Job |
| --- | --- |
| `main.ts` | Entrypoint: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |
| `game/index.html`, `game/style.css` | Page, panel, HUD |
| `game/src/config.js` | Species, baits, zones, day quotas |
| `game/src/state.js` | Rules: cast/wait/hook/reel, streaks, shop, quota, screenshot staging |
| `game/src/render.js` | Canvas pier scene, line, bobber, fish, timing bars |
| `game/src/input.js` | Hold-and-release keyboard/mouse/touch |
| `game/src/audio.js` | WebAudio synth splashes and chimes, no audio files |
| `game/src/random.js` | Seeded RNG for replayable evenings |
| `game/src/main.js` | Shell: loop, HUD, creel log, pause/restart |
| `screenshots/` | 4 real renders of the game (first is the cover) |
| `shots.json` | The `?shot=` states the screenshots were taken from |

MIT licensed — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

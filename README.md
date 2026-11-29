# Lullock — a bedtime puzzle that dims you to sleep

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/aurorabelle788/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-v1/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/aurorabelle788/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-v1/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An entry for the make.fun bounty [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

Lullock is one slow rotating puzzle for winding down. A moon dial with three
petals turns under your hand — drag it, or hold an arrow key — until each petal
rests beside its star. As the dial nears its rest, the night scene gradually
dims and the soft hum gradually quiets. When the petals settle, a gentle chime
sounds and the session closes on three slow breaths: breathe in, breathe out,
and good night. There is no score, no timer, no fail state and no fast action.

## How to open it

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome — no install, no network:

```sh
node serve.ts
# then open http://localhost:8080
```

Play with mouse or keyboard. Press `M` to turn the sound on or off. Press
Space or click to begin, and again at the end to begin a new session whenever
you like.

## Layout

- `game/index.html` — the page; loads the game from `game/src/`.
- `game/src/config.js` — the pace: turn speed, dimming, breath timings.
- `game/src/puzzle.js` — the moon dial: rotation, settling, dimming.
- `game/src/render.js` — the night sky, the sleepy moon, the dial, the breathing cue.
- `game/src/audio.js` — the soft hum and the settle chime (WebAudio, made live).
- `game/src/input.js` — drag and arrow-key turning.
- `game/src/random.js` — the seeded star field.
- `game/src/shots.js` — the staged scenes for the screenshots.
- `game/src/main.js` — boot and the one loop: title, play, breathing cue.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored
  `vendor/makefun-game.ts` library.
- `screenshots/` — three real renders of the app: the title, the dial nearly
  settled in a dimmed scene, and the closing breathing cue.

## License

MIT — see [LICENSE](LICENSE).

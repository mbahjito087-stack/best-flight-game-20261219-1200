# Dusk Courier: Volcano Isles

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/mbahjito087-stack/best-flight-game-20261219-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/mbahjito087-stack/best-flight-game-20261219-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

You fly the last mail plane of the Ember Isles at sunset. Thread seven golden
courier rings over a chain of volcanic islands, drop the parcel by parachute
over Lantern Town, then land on the home strip before the light — and your
fuel — runs out.

## The game

- **Chase view over recognisable terrain**: a hand-rolled 3D projection draws a
  heightfield mesh of eight volcanic islands — crater bowls with glowing lava
  seams, jungle slopes, sand spits, a lagoon with sailboats, palm trees,
  Lantern Town's lit windows, a striped lighthouse with a rotating beam, and a
  runway with threshold bars, centreline dashes and pulsing edge lights.
- **The aircraft in frame, instruments lit**: a detailed mail plane (spinning
  prop, pilot with a fluttering scarf, nav lights, mail sacks) plus a full HUD —
  altitude, airspeed, climb rate, heading compass strip with a target bearing
  bug, attitude ball, throttle and fuel bars, mission card, score/combo, and a
  minimap of the Ember Isles with the courier route.
- **A complete mission**: 7 sequential rings (centre bonuses, combo multiplier),
  a parachute parcel drop scored by accuracy, then a graded landing. Fuel
  management, stall behaviour, speed/pitch energy trade, bird flocks, clouds,
  wingtip vapour, menu, pause, win and crash screens, best-score saving, and
  WebAudio engine/wind/chime sound that starts on first input.
- **Deterministic screenshot staging**: `?shot=start|play|sea|end&seed=1`
  poses the game for its screenshots.

## Controls

| Input | Action |
|---|---|
| A / D or ← / → | bank (turn) |
| W / S or ↑ / ↓ | climb / dive |
| Mouse | steer (move off-centre) |
| Shift / Ctrl | throttle up / down |
| Space | brake |
| F | drop the parcel |
| P or Esc | pause |
| M | mute |
| Enter / click | take off, fly again |

## Run it

The game is one static file with no libraries, assets or network requests:

```sh
python3 -m http.server -d game 8080
# open http://localhost:8080
```

`main.ts` (Node 22, standard library only) is the hand-in program: it copies
`game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR` locally) and
writes `dossier.json` with the vendored make.fun helper in
`vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the whole game (canvas 2D, inline code)
- `main.ts` — packaging / dossier hand-in
- `vendor/makefun-game.ts` — vendored make.fun dossier library (unchanged)
- `screenshots/` — real renders of the game (first is the cover)

## License

MIT — see [LICENSE](LICENSE).

---

Built for [make.fun](https://make.fun/bounty/best-flight-game-20261219-1200) ·
referral `2behakk4` (https://make.fun/r/2behakk4)

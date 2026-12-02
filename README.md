[![best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Poetra93/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Poetra93/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

# Kebon Lega — Taman Sunda

A complete, original gardening game that plays offline in a desktop browser from its own files. Seeds are always free — plant everything you have, as long as it's free. Sell the harvest, buy upgrades, and chase what each season rewards.

## Play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and visit http://localhost:8080).

- **Plant** — pick a free seed (keys 5–0) and click a tilled bed. Hoe (1) tills wild grass first.
- **Water** — the watering can (2) wets the soil; crops grow only on wet soil. Rain waters everything for free, and the well refills the can free (R or click the well).
- **Harvest** — ripe crops glow. Pick them (3) into your basket, then sell them all from the bottom bar.
- **Seasons** — four seasons of seven days. Each season doubles the value (and growth) of two crops: plant what the season loves.
- **Pests, compost, shop** — click pests to shoo them, feed crops with compost (4), and spend coins on a bigger can, a bamboo sprinkler, a scarecrow, and more beds.
- **End the day** (Space) to grow overnight and roll tomorrow's weather.

## Files

- `game/index.html` + `game/style.css` — page and HUD
- `game/src/main.js` — game loop, HUD, day flow
- `game/src/state.js` — garden state, economy, day cycle
- `game/src/crops.js` — the six crops and their schedules
- `game/src/weather.js` — seasons and weather
- `game/src/render.js` — all canvas art (plants drawn, never loaded)
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized WebAudio sounds and music
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

`?shot=cover|plant|harvest|rain` stages a complete garden for each screenshot.

## License

MIT — see [LICENSE](LICENSE).

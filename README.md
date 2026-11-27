[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/akbar9696/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/akbar9696/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash

A turkey escape game for make.fun's **turkey-run-game-01** bounty: run, jump,
hide and dash from the farmyard to the forest before the farmer catches you
for Thanksgiving dinner. Dodge fences, ovens and falling carving knives,
grab corn and golden feathers, and reach the forest gate at 1200m to escape.

## Play

Open `game/index.html` in desktop Chrome (or `node serve.ts`, then
http://localhost:8080). No network request, no build step, no libraries.

- **Jump:** Space / Up arrow / click
- **Hide in the hay:** Down arrow / S (the farmer searches, then moves on)
- **Dash:** Shift / double-click
- **Pause:** P · **Sound:** M · **Restart:** R

Three stages that get harder: **Farmyard** (under 600m), **Kitchen**
(600-1100m, ovens and falling knives), **Forest** (1100m and beyond).
Three lives; getting caught or hitting an obstacle costs one life and
12m of distance. Reach the forest gate at 1200m to escape (+500 points).

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.

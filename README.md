[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/TUHIN729/gardening-game-01/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/TUHIN729/gardening-game-01/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Skyroot Garden

A floating-island gardening game: tend a sky garden through a full year of 28
days and four seasons. Plant five original crops — Sunpepper, Moonmelon,
Starbean, Cloudberry and Snowturnip — each with a favourite season that grows
faster and pays double. Water your beds before nightfall or nothing grows,
squash aphids, snails and sky-moths before they eat your sprouts, and chain
same-crop harvests into combos for bonus coins. Rain waters the beds for free,
seasons change what is worth planting, and the year ends with a final score
and a gardener grade.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome — no build step, no network requests. For example:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080. Mouse to plant, water and harvest; keys
`1–5` pick seeds, `W` watering can, `H` harvest basket, `P` pest spray,
`B` buy a seed, `N` end the day, `R` restart, `M` mute.

Deterministic screenshot scenes: `?shot=start|water|pest|end&seed=7`.

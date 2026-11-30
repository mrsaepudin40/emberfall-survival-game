# EMBERFALL — Survive the Pine Forest

[![make.fun](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/c/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/mrsaepudin40/emberfall-survival-game/rank.svg)](https://make.fun/c/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/mrsaepudin40/emberfall-survival-game/reward.svg)](https://make.fun/c/best-survival-game-20261130-2200)

A 2D pine-forest survival game, built for the [make.fun best survival game bounty](https://make.fun/c/best-survival-game-20261130-2200). Pure canvas, no engine, no network — just you, one clearing, and the night.

## The loop

- **Day** — gather: chop pines for wood, mine rocks for stone, pick berries for food.
- **Dusk** — build: a campfire (light + warmth), log walls (wolves chew through them slowly), torches, a stone axe.
- **Night** — wolves spawn at the forest edge and stalk you. Firelight keeps them circling; walls hold them back; your axe answers the rest.
- **Dawn** — the night is survived, the counter ticks up, the berries grow back.

Hunger drains steadily; at zero hunger, health drains instead. Eat berries (F) or wolf meat to stay alive. Rest near the campfire to mend. How many nights can you survive?

## Controls

| Key | Action |
| --- | --- |
| WASD / arrows | Move |
| E (hold) | Chop, mine, pick |
| 1 / 2 / 3 / 4 | Craft campfire / log wall / torch / stone axe |
| Space | Attack |
| F | Eat |
| P | Pause |
| M | Mute |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` opens in any desktop browser. Screenshots in `screenshots/` are real renders of the game itself (`?shot=cover|gather|night|dawn` stages each scene).

## License

MIT — see [LICENSE](LICENSE).

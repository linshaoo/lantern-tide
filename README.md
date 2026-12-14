# Lantern Tide

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/linshaoo/lantern-tide/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/linshaoo/lantern-tide/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete, original fishing game for the
[make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).
It runs offline in a desktop browser from its own files — no build step, no
network requests, no external assets. Every fish, name, sound and pixel is
drawn or synthesized in code.

![Reeling in a Lantern Catfish at dawn](screenshots/1-reel.jpg)

## How to play

- **Aim** with the mouse; **hold** mouse or Space to charge the cast, release to throw.
  Farther, deeper water holds rarer fish.
- When the bobber plunges and **!** flashes, click fast to hook.
- **Hold to reel**, keeping the tension needle in the green SAFE zone.
  When the fish runs, ease off — the red end snaps the line; a slack line lets it escape.
- Land fish to fill the **catch log**, earn coins, finish the day's **goals**,
  and spend earnings in the **Lantern Shop** on rod, line, bait and lantern upgrades.
- Keys: Space cast/hook/reel · S shop · P pause · M mute · H help.

Eight original species swim the lake, from the Starbelly Minnow to the
Legendary Aurora Salmon, each with its own look, fight and value.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Requires Node.js 22.18 or later (only for the local server and the entry
program; the game itself is plain static files under `game/`).

Demo scenes used for the screenshots: `?scene=cast|reel|catch|shop&seed=7`.

## Layout

- `game/` — the game: `index.html` plus ES modules under `game/src/`
  (`config`, `world`, `fishing`, `render`, `ui`, `input`, `audio`, `random`)
- `screenshots/` — four real renders of the game (first by name is the cover)
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged
- `LICENSE` — MIT

## License

MIT — see [LICENSE](LICENSE).

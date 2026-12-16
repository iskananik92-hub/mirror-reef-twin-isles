# mirror-reef-twin-isles

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/iskananik92-hub/mirror-reef-twin-isles/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/iskananik92-hub/mirror-reef-twin-isles/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

**Mirror Reef: Twin Isles** is a complete spot-the-difference expedition. Five
hand-drawn-by-code canvas scenes are each rendered twice side by side —
ORIGINAL and TWIN — with planted differences hidden in dense, colourful
clutter: a coral reef with a sea turtle and treasure chest, an alpine
cable-car village, a desert observatory at dusk, a rainforest canopy bridge,
and an aurora-lit ice harbor. Difference counts ramp 8, 9, 10, 11, 13, and
later differences get smaller and subtler: colour swaps, missing items,
pattern changes, sign numbers, flipped flags, lit windows, and count changes.

## How to play

- Click either panel to mark a difference. Correct finds burst with sparkles,
  ring both panels, chime, and build a combo streak for bonus points.
- A wrong click costs 8 seconds and resets your streak.
- The huge counter at the top always shows how many differences remain.
- **Hint (H)** — limited spotlight ring around a random unfound difference,
  costs 150 points; you earn +1 hint every 4 finds.
- **Magnifier (hold Z or Shift)** — a zoom lens follows your mouse.
- **Keyboard** — arrows/WASD move a crosshair, Enter/Space marks, P pauses,
  R restarts, M mutes, 1–5 jumps to an unlocked scene, Esc opens the menu.
- Beat the countdown to earn up to 3 stars per scene (time + mistakes);
  stars and unlocks persist in localStorage. Sound is synthesized with
  WebAudio — no audio files, no network requests, fully offline.

## Run it

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts        # then visit http://localhost:8080/
```

Build the make.fun dossier (copies `game/` and `screenshots/` to the output
directory and writes `dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

One clear job per file under `game/src/`:

- `config.js` — layout, palette, timing, shared drawing primitives
- `random.js` — seeded RNG so both panels share identical clutter
- `differences.js` — the planted-difference catalogue and hit testing
- `scenes-reef.js`, `scenes-land.js`, `scenes-wild.js` — the five scene painters
- `render.js` — HUD, panels, markers, particles, menu and overlays
- `input.js` — mouse, keyboard and magnifier wiring
- `audio.js` — WebAudio synth effects and ambient pad
- `main.js` — state machine, main loop, deterministic screenshot modes

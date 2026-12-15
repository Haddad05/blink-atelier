# BLINK ATELIER — spot the difference in twelve twin paintings

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Haddad05/blink-atelier/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Haddad05/blink-atelier/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Entry for the make.fun bounty **"Make the best spot the difference game"**:
https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

![Cover — two twin paintings, gold markers on found differences, 5 TO FIND](screenshots/1-cover.jpg)

## The one mechanic: THE BLINK

Two near-identical paintings hang side by side in a gold-framed gallery.
Eight changes hide in the twin. **Hold SPACE** (or the right mouse button,
or the on-screen BLINK button) and the two paintings stack into one frame
and flicker — everything honest sits still, every difference strobes.

It is a very strong tool, so it is rationed:

- the **Blink meter drains** while you hold it;
- it **only refills when you find a difference** (+20 per find);
- you **cannot mark anything while blinking**.

So the rhythm of the game is: *look, blink, memorise, release, mark* — and
every second of blink is a decision. Spend it early to map the painting, or
save it for the last two hiding places?

## What's inside (counted from the code)

- **12 paintings**, each a different procedural scene: Harbour at Dusk, The
  Observatory, Winter Market, Jungle Temple, The Aquarium, Clocktower
  Square, The Glasshouse, Moon Festival, Desert Caravan, The Lighthouse,
  Bakery Row, Sky Garden.
- **96 differences** — exactly 8 per painting, in **8 kinds of change**:
  vanished, appeared, recoloured, moved, flipped, resized, re-lettered
  (signs and clock hands), relit (lamps, torches, windows, beams).
- **3 modes**: Gallery Tour (12 paintings in order, 150s each, 3 cracks ruin
  a painting, 1–3 stars each, 36-star wall, curator medals), Blitz 90 (90
  seconds total, clear as many paintings as you can), Zen Gallery (no timer,
  no cracks).
- **18 feats** on the atelier wall — from *First Blink* to *Every Trick*
  (find all 8 kinds of change) and *Grand Tour*.
- Combo streaks (×2, ×3… worth +25 each step), a **hint lens** (H, 3 per
  painting, −60 points, rings one hiding place), wrong-touch **cracks**
  (−5s, combo lost, visible crack lines), score, local best scores, pause,
  mute, and procedural WebAudio (find chime, canvas crack, blink shutter,
  restoration fanfare) — no audio files, no network, no libraries.

## How to play

| Input | Action |
|---|---|
| Click either painting | Mark a difference there |
| Hold **SPACE** / right mouse / BLINK button | Blink the twins together (meter drains) |
| **H** | Hint lens — ring one unfound difference |
| **1 / 2 / 3** | Start Gallery Tour / Blitz 90 / Zen |
| Arrow keys + **Enter** | Move the lens cursor and mark |
| **P** | Pause · **M** mute · **Esc** menu |

Found differences wear pulsing gold rings with check badges on **both**
twins, and the counter at the top — `FOUND 3/8 · 5 TO FIND` — is the largest
type in the room.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
```

Or open `game/index.html` in any desktop browser — it is plain static files
(canvas 1280×720, ES modules) and works offline.

Hand-in / dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Self-test (a bot curator plays the real loop — blink, hint, cracks, all
three modes, the full 12-painting tour — through the same marking path as
the mouse, and reports in the page title):

```
http://localhost:8080/?autotest=1     →  AUTOTEST PASS
```

Screenshot staging: `?shot=cover|menu|blink|win` (see `shots.json`).

## Layout

- `game/src/scenes.js` — the 12 paintings as data (palette, backdrop, props, 8 differences each)
- `game/src/art.js` — the paintbox: every primitive and backdrop, deterministic per painting
- `game/src/engine.js` — rules: blink meter, marking, cracks, timers, stars, feats checks
- `game/src/render.js` — the gallery wall, gold frames, HUD, menu, medal screens
- `game/src/feats.js` — the 18 feats as pure tests over run statistics
- `game/src/audio.js` — procedural WebAudio voices
- `game/src/main.js` — input, screenshot staging, autotest bot
- `main.ts` / `serve.ts` — hand-in (dossier) and local static server
- `vendor/makefun-game.ts` — vendored make.fun dossier library (from the kit)

MIT © 2026 NASRUL HADAD

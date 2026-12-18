# Emberfall Duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/markcc830-creator/card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/markcc830-creator/card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete, original card game for the desktop browser, built for the
[make.fun best-card-game bounty](https://make.fun/bounty/best-card-game-20261218-0000).
It plays entirely offline from static files — no network requests, no build step.

Three duels at the last tavern table: **Pip the Gambler**, **Madame Vex** the
tide-reader, and **The Hollow King**. Beat all three to claim the Ninth Lantern.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit
http://localhost:8080).

- You and your opponent each have a hero with a life total, a deck, a hand of
  cards, and energy that grows by one crystal each turn (up to 10).
- **Click a glowing card** in your hand to play it. Creatures take the table;
  spells that need a target light up their targets for you to click.
- **Click a ready creature**, then click an enemy creature or the enemy hero
  to attack. Creatures wait a turn before attacking unless they have **Swift**.
  **Guard** creatures must be attacked first; **Drain** heals your hero for
  the damage dealt.
- **Resonance:** the second card you play of one suit (♥ Ember, ♠ Tide,
  ♦ Gale, ♣ Grove) in a single turn makes every creature of that suit gain
  +1/+1. Chaining suits is how you win.
- Your life carries between duels, mended by 10. Lose, and you may rematch.

Keyboard: `1`–`8` play a card from hand, `Tab`/`Enter` cycle and confirm
targets, `Space` ends your turn, `H` help, `P` pause, `M` mute, `Esc` cancels.
All sounds are synthesized with WebAudio — there are no audio files.

## Layout

- `game/` — the playable game: `index.html`, `style.css`, and `src/`
  (`cards.js` the card pool and opponents, `engine.js` the rules and AI,
  `render.js` the table and cards, `audio.js` the synth, `main.js` flow/input).
- `screenshots/` — four real renders of the game (the first is the cover).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via
  `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.

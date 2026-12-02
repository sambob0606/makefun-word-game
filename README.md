# Echo Orchard

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sambob0606/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sambob0606/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A tiny browser word game for make.fun's
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
bounty. Every word you grow plants the seed of the next: the last letter of
each accepted word becomes the letter your next word must start with.

## Play

Serve the `game/` folder with any static file server and open `index.html`:

```sh
node serve.ts
# then open http://localhost:8080
```

No install, no network, no build step. Play with mouse clicks on the letter
tiles or by typing; Enter grows a word, Backspace removes a letter.

## The twist

- **Echo seed:** your next word must start with the last letter of the word
  you just grew, so every choice shapes the next one.
- **Echo pairs:** a word with the same letter twice, one letter apart
  (POPPY, LEVEL, BANANA), earns an echo bonus.
- **Vowel rain:** vowels in a grown word add seconds back to the clock.
- **Grove goals:** a rotating goal (a long word, a rare letter, a double
  letter) pays bonus points and time when you meet it.

The rack is always replanted so that at least one valid word can start with
the current seed, which keeps the chain moving instead of stranding you.

## Layout

- `game/` — the static game (HTML, CSS and ES modules, no dependencies)
- `game/src/words.js` — the orchard dictionary and letter values
- `game/src/game.js` — rules and state: rack, seed, scoring, goals
- `game/src/render.js` — DOM rendering of the three screens
- `game/src/main.js` — boot, input and the screenshot scenes
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output folder and writes `dossier.json`
- `screenshots/` — real renders of the start, play and end screens

## Hand in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

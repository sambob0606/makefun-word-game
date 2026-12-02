// Boot, input and the run loop for Echo Orchard.
//
// ?seed=N fixes the rack order. ?shot=start|play|end (with &seed=N) stages
// that screen from real game state for screenshots and sets
// window.__shotReady once it has painted.

import { createGame, createRandom } from './game.js';
import { renderEnd, renderPlay, renderStart } from './render.js';
import { playGrow, playRefuse, playTile } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('app');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));

let screen = 'start';
let lastShownSecond = -1;
let lastFrame = performance.now();

function announce(message) {
  status.textContent = message;
}

function draw() {
  if (screen === 'start') renderStart(root, game);
  else if (screen === 'play') renderPlay(root, game);
  else renderEnd(root, game);
}

function startRun() {
  game.startRun();
  screen = 'play';
  lastShownSecond = -1;
  lastFrame = performance.now();
  draw();
  announce(`Playing. First seed ${game.state.seed}.`);
}

function submit() {
  const result = game.submitWord();
  if (result.ok) {
    playGrow();
    announce(`${result.word} grew for ${result.points} points. New seed ${game.state.seed}.`);
  } else {
    playRefuse();
    announce(result.text);
  }
  draw();
}

root.addEventListener('click', (event) => {
  const tile = event.target.closest('[data-tile]');
  if (tile && screen === 'play') {
    game.addTile(Number(tile.dataset.tile));
    playTile();
    draw();
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'start') startRun();
  else if (screen !== 'play') return;
  else if (action === 'grow') submit();
  else if (action === 'clear') { game.clearCurrent(); draw(); }
  else if (action === 'shuffle') { game.shuffleRack(); draw(); }
  else if (action === 'hint') { game.useHint(); draw(); }
});

window.addEventListener('keydown', (event) => {
  if (screen === 'start' || screen === 'end') {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      startRun();
    }
    return;
  }
  if (screen !== 'play') return;
  if (event.key === 'Enter') {
    event.preventDefault();
    submit();
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    game.backspace();
    draw();
  } else if (event.key === 'Escape') {
    game.clearCurrent();
    draw();
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    game.addTypedLetter(event.key.toUpperCase());
    playTile();
    draw();
  }
});

function loop(now) {
  if (screen === 'play') {
    const dt = Math.min(0.25, (now - lastFrame) / 1000);
    const ended = game.tick(dt);
    const shownSecond = Math.ceil(game.state.timeLeft);
    if (ended) {
      screen = 'end';
      draw();
      announce(`Time up. Final score ${game.state.score}.`);
    } else if (shownSecond !== lastShownSecond) {
      lastShownSecond = shownSecond;
      draw();
    }
  }
  lastFrame = now;
  requestAnimationFrame(loop);
}

function setRack(letters) {
  game.state.rack = letters.map((letter) => ({ letter, used: false }));
  game.state.current = [];
}

function stageShot(name) {
  game.startRun();
  if (name === 'play' || name === 'end') {
    game.state.grown = [
      { word: 'APPLE', points: 14 },
      { word: 'EMBER', points: 16 },
      { word: 'RIVER', points: 12 },
      { word: 'RIDGE', points: 14 },
      { word: 'ELDER', points: 14 },
      { word: 'RIPEN', points: 12 },
      { word: 'NEST', points: 6 },
      { word: 'TULIP', points: 11 },
      { word: 'POPPY', points: 31 },
    ];
    game.state.score = 130;
    game.state.streak = 4;
    game.state.bestStreak = 6;
    game.state.goalsDone = 2;
    game.state.goalIndex = 0;
    game.state.seed = 'Y';
    game.state.timeLeft = 38;
    setRack(['Y', 'E', 'L', 'L', 'O', 'W', 'A', 'R']);
    game.addTile(0);
    game.addTile(1);
    game.state.feedback = {
      kind: 'good',
      text: 'POPPY +31 Echo pair! Vowel rain +1s. New seed: Y.',
    };
    screen = 'play';
  }
  if (name === 'end') {
    game.state.grown.push(
      { word: 'YELLOW', points: 22 },
      { word: 'WILLOW', points: 22 },
      { word: 'WOVEN', points: 12 },
    );
    game.state.score = 186;
    game.state.goalsDone = 3;
    game.state.hintsUsed = 1;
    game.state.timeLeft = 0;
    game.state.over = true;
    screen = 'end';
  }
  if (name !== 'play' && name !== 'end') {
    game.state.seed = 'A';
    setRack(['A', 'P', 'P', 'L', 'E', 'R', 'T', 'S']);
    screen = 'start';
  }
  draw();
  let painted = 0;
  function paint() {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) {
  stageShot(shot);
} else {
  game.startRun();
  draw();
  requestAnimationFrame(loop);
}

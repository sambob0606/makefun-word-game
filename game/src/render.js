// DOM rendering for Echo Orchard's three screens: the start screen with
// the rules, the play screen with the rack and the echo seed, and the end
// screen with the harvest summary. Rendering only reads game state.

import { LETTER_VALUES } from './words.js';
import { RUN_SECONDS } from './game.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function tileButton(tile, index, highlightSeed) {
  const classes = ['tile'];
  if (tile.used) classes.push('used');
  if (highlightSeed && !tile.used) classes.push('seed-match');
  const button = el('button', classes.join(' '));
  button.type = 'button';
  button.dataset.tile = String(index);
  button.disabled = tile.used;
  button.setAttribute('aria-label', `Letter ${tile.letter}, ${LETTER_VALUES[tile.letter]} points`);
  button.append(el('span', 'tile-letter', tile.letter));
  button.append(el('span', 'tile-value', String(LETTER_VALUES[tile.letter])));
  return button;
}

function previewTile(tile) {
  const span = el('span', 'tile preview');
  span.append(el('span', 'tile-letter', tile.letter));
  span.append(el('span', 'tile-value', String(LETTER_VALUES[tile.letter])));
  return span;
}

function chainChips(grown, highlightLast) {
  const wrap = el('div', 'chain');
  if (grown.length === 0) {
    wrap.append(el('span', 'chain-empty', 'No words grown yet. Your chain starts with the first word.'));
    return wrap;
  }
  grown.forEach((entry, index) => {
    if (index > 0) wrap.append(el('span', 'chain-arrow', '→'));
    const chip = el('span', highlightLast && index === grown.length - 1 ? 'chip last' : 'chip');
    chip.append(el('strong', '', entry.word));
    chip.append(el('small', '', ` +${entry.points}`));
    wrap.append(chip);
  });
  return wrap;
}

function howToPanel(compact) {
  const panel = el('section', compact ? 'panel howto compact' : 'panel howto');
  panel.append(el('h2', '', 'How to play'));
  const list = el('ul', 'rules');
  const rules = [
    'Grow words from the 8 letter tiles before the 90-second clock runs out.',
    'Echo seed: your next word must start with the last letter of the word you just grew.',
    'Echo pairs (same letter twice, one apart: POPPY, LEVEL) earn +12. Vowels rain back +1s each.',
    'Meet the grove goal for +8 points and +5 seconds. Longer and rarer letters score more.',
  ];
  for (const rule of rules) list.append(el('li', '', rule));
  panel.append(list);
  panel.append(el('p', 'controls', 'Controls: click tiles or type letters · Enter = Grow · Backspace = undo · Shuffle and Hint buttons below the rack.'));
  return panel;
}

export function renderStart(root, game) {
  root.replaceChildren();
  const shell = el('div', 'shell start-shell');
  const header = el('header', 'masthead');
  header.append(el('p', 'kicker', 'A 90-SECOND WORD GAME'));
  header.append(el('h1', '', 'Echo Orchard'));
  header.append(el('p', 'tagline', 'Every word you grow plants the seed of the next.'));
  shell.append(header);

  const example = el('section', 'panel example');
  example.append(el('h2', '', 'The echo chain'));
  example.append(chainChips([
    { word: 'APPLE', points: 14 },
    { word: 'EMBER', points: 16 },
    { word: 'RIVER', points: 12 },
    { word: 'RIDGE', points: 14 },
  ], true));
  example.append(el('p', 'example-note', 'APPLE ends in E, so EMBER comes next. EMBER ends in R, so RIVER follows. Choose each word for the seed it leaves behind.'));
  shell.append(example);

  shell.append(howToPanel(false));

  const preview = el('section', 'panel preview');
  preview.append(el('h2', '', `Your first seed: ${game.state.seed}`));
  const rack = el('div', 'rack preview-rack');
  game.state.rack.forEach((tile) => rack.append(previewTile(tile)));
  preview.append(rack);
  const start = el('button', 'primary', 'Start growing');
  start.type = 'button';
  start.dataset.action = 'start';
  preview.append(start);
  shell.append(preview);
  root.append(shell);
}

export function renderPlay(root, game) {
  root.replaceChildren();
  const state = game.state;
  const shell = el('div', 'shell play-shell');

  const top = el('header', 'topbar');
  top.append(el('span', 'brand', 'Echo Orchard'));
  const stats = el('div', 'stats');
  stats.append(el('span', 'stat', `Score ${state.score}`));
  stats.append(el('span', 'stat', `Streak ${state.streak}`));
  stats.append(el('span', state.timeLeft <= 10 ? 'stat urgent' : 'stat', `Time ${Math.ceil(state.timeLeft)}s`));
  top.append(stats);
  shell.append(top);

  const barWrap = el('div', 'timebar');
  const bar = el('div', 'timebar-fill');
  bar.style.width = `${Math.max(0, Math.min(100, (state.timeLeft / RUN_SECONDS) * 100))}%`;
  barWrap.append(bar);
  shell.append(barWrap);

  const grid = el('div', 'play-grid');
  const left = el('section', 'panel board');

  const seedRow = el('div', 'seed-row');
  const seedBadge = el('div', 'seed-badge', state.seed);
  seedRow.append(seedBadge);
  const seedText = el('div', 'seed-text');
  seedText.append(el('strong', '', `Echo seed: ${state.seed}`));
  seedText.append(el('span', '', `Your word must start with ${state.seed}. Its last letter becomes the next seed.`));
  seedRow.append(seedText);
  left.append(seedRow);

  const word = game.currentWord();
  const slots = el('div', 'slots');
  slots.setAttribute('aria-label', word ? `Current word ${word}` : 'Current word empty');
  for (let i = 0; i < 8; i += 1) {
    slots.append(el('span', i < word.length ? 'slot filled' : 'slot', word[i] ?? '·'));
  }
  left.append(slots);

  const feedback = el('p', `feedback ${state.feedback.kind}`, state.feedback.text);
  feedback.setAttribute('role', 'status');
  left.append(feedback);

  const rack = el('div', 'rack');
  state.rack.forEach((tile, index) => rack.append(tileButton(tile, index, word.length === 0 && tile.letter === state.seed)));
  left.append(rack);

  const controls = el('div', 'controls-row');
  const grow = el('button', 'primary', 'Grow word (Enter)');
  grow.type = 'button';
  grow.dataset.action = 'grow';
  controls.append(grow);
  for (const [action, label] of [['clear', 'Clear'], ['shuffle', 'Shuffle'], ['hint', 'Hint (-3)']]) {
    const button = el('button', 'ghost', label);
    button.type = 'button';
    button.dataset.action = action;
    controls.append(button);
  }
  left.append(controls);
  grid.append(left);

  const right = el('div', 'side');
  const goal = el('section', 'panel goal');
  goal.append(el('h2', '', 'Grove goal'));
  goal.append(el('p', 'goal-label', game.goal().label));
  goal.append(el('p', 'goal-note', `Reward: +8 points and +5 seconds · Goals met: ${state.goalsDone}`));
  right.append(goal);

  const grownPanel = el('section', 'panel grown');
  grownPanel.append(el('h2', '', `Grown chain (${state.grown.length})`));
  grownPanel.append(chainChips(state.grown, true));
  right.append(grownPanel);

  right.append(howToPanel(true));
  grid.append(right);
  shell.append(grid);
  root.append(shell);
}

export function renderEnd(root, game) {
  root.replaceChildren();
  const state = game.state;
  const shell = el('div', 'shell end-shell');
  const header = el('header', 'masthead');
  header.append(el('p', 'kicker', 'HARVEST COMPLETE'));
  header.append(el('h1', '', `Final score: ${state.score}`));
  header.append(el('p', 'tagline', 'The orchard rests. Every seed you planted grew from the word before it.'));
  shell.append(header);

  const best = game.bestWord();
  const longest = game.longestWord();
  const stats = el('section', 'panel end-stats');
  const rows = [
    ['Words grown', String(state.grown.length)],
    ['Best word', best ? `${best.word} (+${best.points})` : '—'],
    ['Longest word', longest ? longest.word : '—'],
    ['Grove goals met', String(state.goalsDone)],
    ['Best streak', String(state.bestStreak)],
    ['Hints used', String(state.hintsUsed)],
  ];
  for (const [label, value] of rows) {
    const row = el('div', 'end-row');
    row.append(el('span', '', label));
    row.append(el('strong', '', value));
    stats.append(row);
  }
  shell.append(stats);

  const chainPanel = el('section', 'panel grown');
  chainPanel.append(el('h2', '', 'Your echo chain'));
  chainPanel.append(chainChips(state.grown, false));
  shell.append(chainPanel);

  const again = el('button', 'primary big', 'Play again');
  again.type = 'button';
  again.dataset.action = 'start';
  shell.append(again);
  root.append(shell);
}

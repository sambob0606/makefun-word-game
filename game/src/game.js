// Echo Orchard rules and state, with no drawing and no browser in it.
//
// The twist: the last letter of every word you grow becomes the echo seed,
// and your next word must start with that letter. The rack is replanted
// after every word so at least one dictionary word can always start with
// the seed, which keeps the chain moving instead of stranding the player.

import {
  hasDoubleLetter,
  hasEchoPair,
  isOrchardWord,
  letterScore,
  vowelCount,
  wordsStartingWith,
} from './words.js';

export const RUN_SECONDS = 90;
export const MAX_SECONDS = 99;
export const RACK_SIZE = 8;
export const MIN_WORD = 3;
export const ECHO_BONUS = 12;
export const GOAL_BONUS = 8;
export const GOAL_SECONDS = 5;
export const HINT_COST = 3;

const FILLER_LETTERS = 'EAIONRSTLEAIONRSTLUDGMPBCFH';

export const GROVE_GOALS = [
  { id: 'long', label: 'Grow a word of 6+ letters', test: (word) => word.length >= 6 },
  { id: 'echo', label: 'Grow an echo pair (POPPY, LEVEL)', test: (word) => hasEchoPair(word) },
  { id: 'rare', label: 'Use a rare letter: J, Q, X or Z', test: (word) => /[JQXZ]/.test(word) },
  { id: 'double', label: 'Grow a double letter (APPLE, BERRY)', test: (word) => hasDoubleLetter(word) },
  { id: 'vowels', label: 'Grow a word with 3+ vowels', test: (word) => vowelCount(word) >= 3 },
  { id: 'rich', label: 'Score 25+ with one word', test: (word, points) => points >= 25 },
];

/** A small seeded random generator (mulberry32) so screenshot scenes repeat. */
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function scoreWord(word, streak) {
  const letters = letterScore(word);
  const lengthBonus = word.length >= 7 ? 16 : word.length === 6 ? 10 : word.length === 5 ? 5 : 0;
  const echoBonus = hasEchoPair(word) ? ECHO_BONUS : 0;
  const streakBonus = Math.min(streak, 5) * 2;
  return {
    letters,
    lengthBonus,
    echoBonus,
    streakBonus,
    total: letters + lengthBonus + echoBonus + streakBonus,
  };
}

export function createGame(random) {
  const state = {
    score: 0,
    timeLeft: RUN_SECONDS,
    seed: 'A',
    rack: [],
    current: [],
    grown: [],
    streak: 0,
    bestStreak: 0,
    goalIndex: 0,
    goalsDone: 0,
    hintsUsed: 0,
    feedback: { kind: 'info', text: 'Grow a word that starts with the seed letter.' },
    over: false,
  };

  function pickTarget(seedLetter) {
    const options = wordsStartingWith(seedLetter).filter(
      (word) => word.length >= 4 && word.length <= 6 && !state.grown.some((g) => g.word === word),
    );
    const pool = options.length > 0 ? options : wordsStartingWith(seedLetter);
    if (pool.length === 0) return null;
    return pool[Math.floor(random() * pool.length)];
  }

  function plantRack(seedLetter) {
    const target = pickTarget(seedLetter);
    const letters = target ? [...target] : [seedLetter, 'E', 'A', 'R'];
    while (letters.length < RACK_SIZE) {
      letters.push(FILLER_LETTERS[Math.floor(random() * FILLER_LETTERS.length)]);
    }
    for (let i = letters.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    state.rack = letters.map((letter) => ({ letter, used: false }));
    state.current = [];
  }

  function currentWord() {
    return state.current.map((index) => state.rack[index].letter).join('');
  }

  function startRun() {
    state.score = 0;
    state.timeLeft = RUN_SECONDS;
    state.grown = [];
    state.streak = 0;
    state.bestStreak = 0;
    state.goalIndex = 0;
    state.goalsDone = 0;
    state.hintsUsed = 0;
    state.over = false;
    const starters = ['A', 'B', 'C', 'G', 'L', 'M', 'P', 'S', 'T', 'W'];
    state.seed = starters[Math.floor(random() * starters.length)];
    plantRack(state.seed);
    state.feedback = { kind: 'info', text: `First seed: ${state.seed}. Grow a word that starts with ${state.seed}.` };
  }

  function addTile(index) {
    if (state.over) return;
    const tile = state.rack[index];
    if (!tile || tile.used) return;
    tile.used = true;
    state.current.push(index);
  }

  function addTypedLetter(letter) {
    if (state.over) return;
    const index = state.rack.findIndex((tile) => !tile.used && tile.letter === letter);
    if (index >= 0) addTile(index);
  }

  function backspace() {
    const index = state.current.pop();
    if (index !== undefined) state.rack[index].used = false;
  }

  function clearCurrent() {
    for (const index of state.current) state.rack[index].used = false;
    state.current = [];
  }

  function shuffleRack() {
    clearCurrent();
    for (let i = state.rack.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [state.rack[i], state.rack[j]] = [state.rack[j], state.rack[i]];
    }
  }

  function reject(text) {
    state.streak = 0;
    state.feedback = { kind: 'bad', text };
    return { ok: false, text };
  }

  function submitWord() {
    if (state.over) return { ok: false, text: 'The run is over.' };
    const word = currentWord();
    if (word.length < MIN_WORD) return reject(`Too short: grow at least ${MIN_WORD} letters.`);
    if (word[0] !== state.seed) return reject(`Echo seed is ${state.seed}: your word must start with ${state.seed}.`);
    if (!isOrchardWord(word)) return reject(`${word} is not in the orchard dictionary.`);
    if (state.grown.some((g) => g.word === word)) return reject(`${word} already grew this run.`);

    const scored = scoreWord(word, state.streak);
    const rainSeconds = Math.min(vowelCount(word), 3);
    state.score += scored.total;
    state.timeLeft = Math.min(MAX_SECONDS, state.timeLeft + rainSeconds);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.grown.push({ word, points: scored.total });

    const goal = GROVE_GOALS[state.goalIndex % GROVE_GOALS.length];
    let goalText = '';
    if (goal.test(word, scored.total)) {
      state.score += GOAL_BONUS;
      state.timeLeft = Math.min(MAX_SECONDS, state.timeLeft + GOAL_SECONDS);
      state.goalsDone += 1;
      state.goalIndex += 1;
      goalText = ` Grove goal met: +${GOAL_BONUS} pts, +${GOAL_SECONDS}s.`;
    }

    const echoText = scored.echoBonus > 0 ? ' Echo pair!' : '';
    state.seed = word[word.length - 1];
    plantRack(state.seed);
    state.feedback = {
      kind: 'good',
      text: `${word} +${scored.total}${echoText} Vowel rain +${rainSeconds}s. New seed: ${state.seed}.${goalText}`,
    };
    return { ok: true, word, points: scored.total };
  }

  function useHint() {
    if (state.over) return;
    const options = wordsStartingWith(state.seed).filter((word) => {
      if (state.grown.some((g) => g.word === word)) return false;
      const rackLetters = state.rack.map((tile) => tile.letter);
      for (const letter of word) {
        const at = rackLetters.indexOf(letter);
        if (at < 0) return false;
        rackLetters.splice(at, 1);
      }
      return true;
    });
    if (options.length === 0) {
      state.feedback = { kind: 'info', text: 'No hint in this rack: try Shuffle.' };
      return;
    }
    const word = options[0];
    state.score = Math.max(0, state.score - HINT_COST);
    state.hintsUsed += 1;
    state.feedback = {
      kind: 'info',
      text: `Hint (-${HINT_COST} pts): a ${word.length}-letter word starts ${word.slice(0, 2)}...`,
    };
  }

  function tick(dt) {
    if (state.over) return false;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      return true;
    }
    return false;
  }

  function bestWord() {
    let best = null;
    for (const entry of state.grown) {
      if (best === null || entry.points > best.points) best = entry;
    }
    return best;
  }

  function longestWord() {
    let longest = null;
    for (const entry of state.grown) {
      if (longest === null || entry.word.length > longest.word.length) longest = entry;
    }
    return longest;
  }

  return {
    state,
    startRun,
    addTile,
    addTypedLetter,
    backspace,
    clearCurrent,
    shuffleRack,
    submitWord,
    useHint,
    tick,
    currentWord,
    bestWord,
    longestWord,
    goal: () => GROVE_GOALS[state.goalIndex % GROVE_GOALS.length],
  };
}

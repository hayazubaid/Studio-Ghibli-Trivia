import spiritedAway from './spiritedAway';
import princessMononoke from './princessMononoke';
import totoro from './totoro';
import ponyo from './ponyo';
import kiki from './kiki';
import howl from './howl';

export const ALL_QUESTIONS = [
  ...spiritedAway,
  ...princessMononoke,
  ...totoro,
  ...ponyo,
  ...kiki,
  ...howl,
];

export const DIFFICULTIES = ['easy', 'medium', 'hard'];

export const DIFFICULTY_META = {
  easy: { label: 'Fledgling', points: 100, blurb: 'You have seen the films.' },
  medium: { label: 'Apprentice', points: 150, blurb: 'You remember the details.' },
  hard: { label: 'Spirit', points: 200, blurb: 'You have read the art books.' },
};

export const countByFilm = (filmId) => ALL_QUESTIONS.filter((q) => q.film === filmId).length;

const shuffle = (items) => {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

/**
 * Every question is authored with its correct answer first, so option order
 * must be randomised before a question is ever shown.
 */
const withShuffledOptions = (question) => {
  const correct = question.options[question.answer];
  const options = shuffle(question.options);
  return { ...question, options, answer: options.indexOf(correct) };
};

const DIFFICULTY_ORDER = { easy: 0, medium: 1, hard: 2 };

/**
 * Draws a round from the bank.
 *
 * @param {string[]} filmIds        Films to draw from. Empty means all films.
 * @param {string}   difficulty     'easy' | 'medium' | 'hard' | 'mixed'
 * @param {number}   count          How many questions to return.
 * @param {boolean}  ramp           Order the round easy → hard.
 * @param {object[]} extraQuestions Extra questions (e.g. fetched from an API)
 *                                  to merge into the draw. Empty by default, so
 *                                  the built-in bank behaves exactly as before.
 * @param {string}   source         'classic' draws only non-AI questions (the
 *                                  built-in bank plus live metadata questions);
 *                                  'ai' draws only AI-generated ones; 'all'
 *                                  (default) draws from everything.
 */
export function buildRound({
  filmIds = [],
  difficulty = 'mixed',
  count = 10,
  ramp = true,
  extraQuestions = [],
  source = 'all',
} = {}) {
  const pool = poolForSource(extraQuestions, source).filter((q) => {
    const filmOk = filmIds.length === 0 || filmIds.includes(q.film);
    const diffOk = difficulty === 'mixed' || q.difficulty === difficulty;
    return filmOk && diffOk;
  });

  let picked = shuffle(pool).slice(0, Math.min(count, pool.length));

  // Spread the draw across the chosen films so one film cannot dominate a
  // round just by luck of the shuffle.
  if (filmIds.length > 1 && picked.length === count) {
    picked = balanceAcrossFilms(pool, filmIds, count);
  }

  if (ramp) {
    picked.sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]);
  }

  return picked.map(withShuffledOptions);
}

/**
 * The candidate pool for a source mode.
 *   classic — the built-in bank + any non-AI extras (e.g. live year questions)
 *   ai      — only AI-generated questions
 *   all     — everything
 */
function poolForSource(extraQuestions, source) {
  if (source === 'ai') return extraQuestions.filter((q) => q.source === 'ai');
  if (source === 'classic') {
    return [...ALL_QUESTIONS, ...extraQuestions.filter((q) => q.source !== 'ai')];
  }
  return [...ALL_QUESTIONS, ...extraQuestions];
}

/** Round-robin one question per film until the round is full. */
function balanceAcrossFilms(pool, filmIds, count) {
  const buckets = filmIds.map((id) => shuffle(pool.filter((q) => q.film === id)));
  const picked = [];
  let index = 0;

  while (picked.length < count) {
    const bucket = buckets[index % buckets.length];
    if (bucket.length) picked.push(bucket.shift());
    index += 1;
    // Every bucket is empty — nothing left to draw.
    if (index > count * buckets.length + buckets.length) break;
  }

  return picked;
}

/** Largest round the current filters can support, used to cap the UI. */
export function availableCount({
  filmIds = [],
  difficulty = 'mixed',
  extraQuestions = [],
  source = 'all',
} = {}) {
  return poolForSource(extraQuestions, source).filter((q) => {
    const filmOk = filmIds.length === 0 || filmIds.includes(q.film);
    const diffOk = difficulty === 'mixed' || q.difficulty === difficulty;
    return filmOk && diffOk;
  }).length;
}

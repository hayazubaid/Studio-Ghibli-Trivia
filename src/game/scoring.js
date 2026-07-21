import { DIFFICULTY_META } from '../data/questions';

export const STREAK_BONUS = 25;
export const MAX_STREAK_BONUS = 100;
export const TIME_BONUS_SHARE = 0.5;

/**
 * A correct answer is worth its difficulty value, plus up to half again for
 * answering quickly, plus a streak bonus that rewards sustained runs.
 *
 * @param {object} question       The question that was answered.
 * @param {boolean} isCorrect
 * @param {number} secondsLeft    Time remaining when the answer landed.
 * @param {number} timeLimit      Seconds allowed for the question.
 * @param {number} streakBefore   Consecutive correct answers before this one.
 */
export function scoreAnswer({ question, isCorrect, secondsLeft, timeLimit, streakBefore }) {
  if (!isCorrect) {
    return { total: 0, base: 0, timeBonus: 0, streakBonus: 0 };
  }

  const base = DIFFICULTY_META[question.difficulty]?.points ?? 100;

  const remaining = timeLimit > 0 ? Math.max(0, Math.min(secondsLeft, timeLimit)) / timeLimit : 0;
  const timeBonus = Math.round(base * TIME_BONUS_SHARE * remaining);

  const streakBonus = Math.min(streakBefore * STREAK_BONUS, MAX_STREAK_BONUS);

  return {
    total: base + timeBonus + streakBonus,
    base,
    timeBonus,
    streakBonus,
  };
}

/** Highest score wins; ties are broken by accuracy, then by best streak. */
export function rankPlayers(players) {
  return [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correct !== a.correct) return b.correct - a.correct;
    return b.bestStreak - a.bestStreak;
  });
}

/** True when the top two players are level on every tiebreak. */
export function isDraw(players) {
  if (players.length < 2) return false;
  const [first, second] = rankPlayers(players);
  return (
    first.score === second.score &&
    first.correct === second.correct &&
    first.bestStreak === second.bestStreak
  );
}

/** Per-film accuracy breakdown for the results screen. */
export function breakdownByFilm(answers) {
  const map = {};
  answers.forEach((a) => {
    if (!map[a.film]) map[a.film] = { film: a.film, asked: 0, correct: 0 };
    map[a.film].asked += 1;
    if (a.isCorrect) map[a.film].correct += 1;
  });
  return Object.values(map).sort((a, b) => b.asked - a.asked);
}

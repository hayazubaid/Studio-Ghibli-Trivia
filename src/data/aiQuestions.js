import { Platform } from 'react-native';

/**
 * Client for the AI question endpoint (api/questions.js), which asks a free
 * OpenRouter model to generate Studio Ghibli trivia at runtime.
 *
 * The endpoint is served from the same Vercel origin as the deployed web app,
 * so a relative URL reaches it in production. It only exists on that
 * deployment: in local web dev (expo start) and in Expo Go there is no such
 * server, so the fetch fails and the caller gets an empty list.
 *
 * Nothing here ever throws; failure means an empty list.
 */

const ENDPOINT = '/api/questions';
const FETCH_TIMEOUT_MS = 50000; // Free models can be slow; the round waits on this.

/** Minimal shape check so a malformed payload can't reach the quiz. */
const isValidQuestion = (q) =>
  q &&
  typeof q.id === 'string' &&
  typeof q.film === 'string' &&
  typeof q.prompt === 'string' &&
  Array.isArray(q.options) &&
  q.options.length === 4 &&
  Number.isInteger(q.answer) &&
  q.answer >= 0 &&
  q.answer < 4;

/**
 * Generate a batch of AI questions for a round.
 *
 * @param {string[]} filmIds     Selected films. One → asks for that film;
 *                               several or none → the model picks across all six.
 * @param {string}   difficulty  'easy' | 'medium' | 'hard' | 'mixed'
 * @param {number}   count       How many questions to generate.
 * @returns {Promise<{questions: object[], reason: string}>}
 */
export async function loadAiQuestions({ filmIds = [], difficulty = 'mixed', count = 6 } = {}) {
  // Relative URL only resolves against a web origin. No server in Expo Go.
  if (Platform.OS !== 'web') return { questions: [], reason: 'no_server' };

  const params = new URLSearchParams({ count: String(count) });
  if (filmIds.length === 1) params.set('film', filmIds[0]);
  if (difficulty && difficulty !== 'mixed') params.set('difficulty', difficulty);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(`${ENDPOINT}?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return { questions: [], reason: `http_${res.status}` };

    const data = await res.json();
    const questions = (Array.isArray(data?.questions) ? data.questions : [])
      .filter(isValidQuestion)
      .map((q) => ({ ...q, source: 'ai' }));
    return { questions, reason: data?.reason || (questions.length ? 'ok' : 'empty') };
  } catch (err) {
    return { questions: [], reason: err?.name === 'AbortError' ? 'timeout' : 'error' };
  } finally {
    clearTimeout(timer);
  }
}

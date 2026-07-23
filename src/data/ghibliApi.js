import AsyncStorage from '@react-native-async-storage/async-storage';
import { FILMS } from './films';

/**
 * Runtime connection to the (unofficial, fan-hosted) Studio Ghibli API.
 *
 * We use it for one thing only: to generate release-year questions from live
 * film metadata. Everything else the API returns — directors, running times,
 * posters — is deliberately ignored. Posters especially: the app's visuals are
 * all original hand-drawn art and stay that way.
 *
 * The API is a third party that could be slow or disappear (its Heroku
 * predecessor already did), so nothing here is allowed to throw or block the
 * game. On any failure the app simply falls back to its 120 built-in questions.
 */

export const GHIBLI_FILMS_URL = 'https://ghibliapi.vercel.app/films';

const FETCH_TIMEOUT_MS = 6000;
const CACHE_KEY = '@ghibli-trivia/api-films-v1';

/** Map the API's film title to our internal film id. */
const TITLE_TO_ID = FILMS.reduce((acc, film) => {
  acc[film.title.toLowerCase()] = film.id;
  return acc;
}, {});

/** Keep only the fields we actually use, and only for films we recognise. */
const normaliseFilms = (raw) =>
  (Array.isArray(raw) ? raw : [])
    .map((f) => {
      const id = TITLE_TO_ID[String(f?.title || '').toLowerCase()];
      const year = parseInt(f?.release_date, 10);
      if (!id || Number.isNaN(year)) return null;
      return { id, title: f.title, year };
    })
    .filter(Boolean);

/**
 * Fetch the six films' release years, preferring the network but tolerating
 * its absence. Returns a normalised array (possibly empty). Never throws.
 */
export async function fetchGhibliFilms() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(GHIBLI_FILMS_URL, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const films = normaliseFilms(await res.json());

    if (films.length) {
      // Refresh the cache so a later offline launch still has the data.
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(films)).catch(() => {});
    }
    return films;
  } catch (err) {
    // Network down, timeout, bad payload — fall back to whatever we cached
    // on a previous successful launch.
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) return normaliseFilms(JSON.parse(cached));
    } catch (_) {
      /* ignore cache read failure */
    }
    return [];
  } finally {
    clearTimeout(timer);
  }
}

const shuffle = (items) => {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

/**
 * Turn film metadata into release-year questions — one per film.
 *
 * Pure and network-free, so it can be reasoned about and tested on its own.
 * The correct answer is placed at index 0, matching the convention the round
 * builder relies on (it reshuffles options before display).
 *
 * @param {{id: string, title: string, year: number}[]} films
 */
export function buildApiQuestions(films = []) {
  // Deduplicate years so distractors can't accidentally repeat the answer.
  const valid = films.filter((f) => f && f.id && Number.isFinite(f.year));

  return valid
    .map((film) => {
      // Distractors are other films' real years, so every wrong option is a
      // plausible Ghibli release year rather than an invented number.
      const otherYears = shuffle(
        [...new Set(valid.filter((f) => f.id !== film.id).map((f) => f.year))].filter(
          (y) => y !== film.year
        )
      ).slice(0, 3);

      // Every question needs four options. If a thin cache can't supply three
      // distinct distractors, drop the question rather than show a short one.
      if (otherYears.length < 3) return null;

      const options = [film.year, ...otherYears].map(String);

      return {
        id: `api-year-${film.id}`,
        film: film.id,
        difficulty: 'easy',
        prompt: `In what year was ${film.title} first released in Japan?`,
        options,
        answer: 0,
        note: `${film.title} was released in ${film.year}. (Fact pulled live from the Studio Ghibli API.)`,
        source: 'api',
      };
    })
    .filter(Boolean);
}

/** Convenience: fetch and build in one call. Returns [] on any failure. */
export async function loadApiQuestions() {
  const films = await fetchGhibliFilms();
  return buildApiQuestions(films);
}

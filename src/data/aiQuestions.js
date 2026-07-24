/**
 * AI question generator — calls OpenRouter's free model DIRECTLY from the app
 * and returns questions the quiz consumes exactly like its built-in ones.
 *
 * The key is read from EXPO_PUBLIC_OPENROUTER_API_KEY, which Expo inlines into
 * the build at compile time. That means the key ends up in the app bundle — fine
 * for a personal build you run yourself (Expo Go), but it is NOT hidden: never
 * ship a build that contains a paid key to the public. Use the free model and
 * set a $0 spend cap on the key so a leak can't cost anything.
 *
 * Works in Expo Go (native) and on web. Nothing here throws — failure means an
 * empty list, and the app falls back to its 120 built-in questions.
 */

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'openai/gpt-oss-20b:free';
const MAX_COUNT = 12;
const FETCH_TIMEOUT_MS = 50000; // Free models can be slow; the round waits on this.
const MAX_ATTEMPTS = 2; // One retry to top up a short batch.

// Kept in sync with src/data/films.js.
const FILMS = {
  'spirited-away': 'Spirited Away',
  'princess-mononoke': 'Princess Mononoke',
  'my-neighbor-totoro': 'My Neighbor Totoro',
  ponyo: 'Ponyo',
  'kikis-delivery-service': "Kiki's Delivery Service",
  'howls-moving-castle': "Howl's Moving Castle",
};

const DIFFICULTIES = ['easy', 'medium', 'hard'];

// Map any title/id casing back to the canonical film id. The bug that made
// all-films rounds come back empty was the model returning "Ponyo" (title)
// instead of "ponyo" (id); this accepts either.
const TITLE_TO_ID = Object.entries(FILMS).reduce((acc, [id, title]) => {
  acc[title.toLowerCase()] = id;
  return acc;
}, {});

const normaliseFilm = (value) => {
  if (typeof value !== 'string') return null;
  const s = value.trim().toLowerCase();
  if (FILMS[value]) return value;
  if (FILMS[s]) return s;
  return TITLE_TO_ID[s] || null;
};

/** The film ids a round should draw from — the selection, or all six. */
const scopeFor = (filmIds) => {
  const chosen = (filmIds || []).filter((id) => FILMS[id]);
  return chosen.length ? chosen : Object.keys(FILMS);
};

const SYSTEM = [
  'You write accurate multiple-choice trivia about Studio Ghibli films.',
  'Accuracy is the priority — these questions are for devoted fans, so only use facts you are confident are correct. If unsure of a detail, choose a different, safer fact.',
  'You reply with ONE JSON object and nothing else — no prose, no markdown, no code fences.',
].join(' ');

function buildPrompt({ scopeIds, difficulty, count }) {
  const list = scopeIds.map((id) => `"${id}" (${FILMS[id]})`).join(', ');
  const scope =
    scopeIds.length === 1
      ? `the Studio Ghibli film ${list}`
      : `these Studio Ghibli films, spread as evenly as you can across all of them: ${list}`;

  const level =
    difficulty === 'easy'
      ? 'easy (facts any viewer knows)'
      : difficulty === 'hard'
      ? 'hard (details a devoted fan knows)'
      : difficulty === 'medium'
      ? 'medium (details a careful viewer remembers)'
      : 'a mix of easy, medium and hard';

  return [
    `Write exactly ${count} multiple-choice trivia question(s) about ${scope}.`,
    `Difficulty: ${level}.`,
    '',
    'Return ONLY this JSON shape:',
    '{"questions":[{"film":"<film id>","difficulty":"easy|medium|hard","prompt":"...","options":["A","B","C","D"],"answerIndex":0,"note":"one short factual sentence"}]}',
    '',
    'Rules:',
    `- Produce ${count} questions total, distributed across the listed films.`,
    '- Exactly 4 options per question: one correct, three plausible but wrong (from the same film).',
    '- answerIndex is the 0-based index of the correct option.',
    `- "film" MUST be exactly one of these ids (lowercase, hyphenated): ${scopeIds.join(', ')}.`,
    '- Do not ask about release year or director.',
    '- Vary the subject: characters, plot, places, objects, themes.',
  ].join('\n');
}

/** Pull a JSON object out of the model's reply, tolerating stray text/fences. */
function extractJson(text) {
  if (typeof text !== 'string') return null;
  let s = text.trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  if (s[0] !== '{') {
    const start = s.indexOf('{');
    const end = s.lastIndexOf('}');
    if (start === -1 || end === -1) return null;
    s = s.slice(start, end + 1);
  }
  try {
    return JSON.parse(s);
  } catch (_) {
    return null;
  }
}

/** Keep only well-formed questions whose film is within scope. */
function sanitise(raw, scopeIds) {
  if (!raw || !Array.isArray(raw.questions)) return [];
  const allowed = new Set(scopeIds);

  return raw.questions
    .map((q) => {
      if (!q || typeof q.prompt !== 'string' || !q.prompt.trim()) return null;
      const film = normaliseFilm(q.film);
      if (!film || !allowed.has(film)) return null;
      if (!Array.isArray(q.options) || q.options.length !== 4) return null;
      if (!q.options.every((o) => typeof o === 'string' && o.trim())) return null;
      if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex > 3) return null;

      return {
        film,
        difficulty: DIFFICULTIES.includes(q.difficulty) ? q.difficulty : 'medium',
        prompt: q.prompt.trim(),
        // Correct answer first, matching the app's shuffle convention.
        options: [q.options[q.answerIndex], ...q.options.filter((_, i) => i !== q.answerIndex)],
        answer: 0,
        note: typeof q.note === 'string' ? q.note.trim() : '',
        source: 'ai',
      };
    })
    .filter(Boolean);
}

/** One OpenRouter call. Returns { questions, reason }; never throws. */
async function requestBatch({ scopeIds, difficulty, count, key }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(OPENROUTER_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'X-Title': 'Spirit & Soot',
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.85,
        // Room for a full batch: ~400 tokens per question plus JSON overhead.
        max_tokens: Math.min(8000, count * 400 + 800),
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: buildPrompt({ scopeIds, difficulty, count }) },
        ],
      }),
    });

    if (!res.ok) return { questions: [], reason: `openrouter_${res.status}` };

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content ?? '';
    return { questions: sanitise(extractJson(content), scopeIds), reason: 'ok' };
  } catch (err) {
    return { questions: [], reason: err?.name === 'AbortError' ? 'timeout' : 'error' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Generate a round's worth of AI questions.
 *
 * @param {string[]} filmIds     Selected films; empty === all six.
 * @param {string}   difficulty  'easy' | 'medium' | 'hard' | 'mixed'
 * @param {number}   count       How many questions the round needs.
 * @returns {Promise<{questions: object[], reason: string}>}
 */
export async function loadAiQuestions({ filmIds = [], difficulty = 'mixed', count = 6 } = {}) {
  const key = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;
  if (!key) return { questions: [], reason: 'not_configured' };

  const target = Math.max(1, Math.min(MAX_COUNT, count));
  const scopeIds = scopeFor(filmIds);

  const collected = [];
  const seen = new Set();
  let lastReason = 'empty';

  // Ask for the full count; if the model under-delivers, one top-up attempt
  // fills the gap so "12 questions" reliably yields 12.
  for (let attempt = 0; attempt < MAX_ATTEMPTS && collected.length < target; attempt += 1) {
    const need = target - collected.length;
    const { questions, reason } = await requestBatch({ scopeIds, difficulty, count: need, key });
    lastReason = reason;

    for (const q of questions) {
      const dupe = q.prompt.toLowerCase();
      if (!seen.has(dupe)) {
        seen.add(dupe);
        collected.push(q);
      }
    }

    // Don't retry a hard failure (auth, rate limit, network).
    if (reason !== 'ok') break;
  }

  const questions = collected.slice(0, target);
  return { questions, reason: questions.length ? 'ok' : lastReason };
}

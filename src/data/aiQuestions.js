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
// A fast, currently-available free model. If it starts rate-limiting, swap for
// another ":free" id from https://openrouter.ai/models?max_price=0.
const MODEL = 'google/gemma-4-26b-a4b-it:free';
const MAX_COUNT = 8;
const BATCH_SIZE = 4; // Small requests come back fast; large ones can stall.
const FETCH_TIMEOUT_MS = 30000; // Per request. Small batches rarely need this long.
const MAX_ATTEMPTS = 4; // Enough batches to reach the target even if some fall short.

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

  // Generate in small batches until the round is full. Small requests return
  // fast and reliably where one large request can stall or time out; each batch
  // is spread across all selected films, and duplicates are dropped.
  for (let attempt = 0; attempt < MAX_ATTEMPTS && collected.length < target; attempt += 1) {
    const need = Math.min(BATCH_SIZE, target - collected.length);
    const { questions, reason } = await requestBatch({ scopeIds, difficulty, count: need, key });
    lastReason = reason;

    for (const q of questions) {
      const dupe = q.prompt.toLowerCase();
      if (!seen.has(dupe)) {
        seen.add(dupe);
        collected.push(q);
      }
    }

    // Stop hammering on a hard failure (auth, rate limit, network/timeout);
    // whatever we've collected so far still makes a playable round.
    if (reason !== 'ok') break;
  }

  const questions = collected.slice(0, target);
  return { questions, reason: questions.length ? 'ok' : lastReason };
}

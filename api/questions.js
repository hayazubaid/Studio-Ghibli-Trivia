/**
 * Serverless endpoint — GET /api/questions
 *
 * Generates fresh Studio Ghibli trivia at request time via OpenRouter's free
 * model, and returns it as JSON the app consumes exactly like its built-in
 * questions.
 *
 * The OpenRouter API key lives ONLY in the Vercel environment variable
 * OPENROUTER_API_KEY — never in the client bundle, never in this repo. Without
 * it the endpoint returns an empty list (not an error).
 *
 * Query params:
 *   film        one of the six film ids (optional; omitted = any of the six)
 *   difficulty  easy | medium | hard  (optional; omitted = mixed)
 *   count       1..12                  (optional; default 6)
 */

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'openai/gpt-oss-20b:free';
const MAX_COUNT = 12;
const REQUEST_TIMEOUT_MS = 45000; // Free models can be slow.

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

const clampCount = (raw) => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return 6;
  return Math.max(1, Math.min(MAX_COUNT, n));
};

const SYSTEM = [
  'You write accurate multiple-choice trivia about Studio Ghibli films.',
  'Accuracy is the priority — these questions are for devoted fans, so only use facts you are confident are correct. If unsure of a detail, choose a different, safer fact.',
  'You reply with ONE JSON object and nothing else — no prose, no markdown, no code fences.',
].join(' ');

function buildPrompt({ filmId, difficulty, count }) {
  const scope = filmId
    ? `the Studio Ghibli film "${FILMS[filmId]}" (film id "${filmId}")`
    : `these six Studio Ghibli films only: ${Object.entries(FILMS)
        .map(([id, title]) => `"${title}" (id "${id}")`)
        .join(', ')}`;

  const level =
    difficulty === 'easy'
      ? 'easy (facts any viewer knows)'
      : difficulty === 'hard'
      ? 'hard (details a devoted fan knows)'
      : difficulty === 'medium'
      ? 'medium (details a careful viewer remembers)'
      : 'a mix of easy, medium and hard';

  return [
    `Write ${count} multiple-choice trivia question(s) about ${scope}.`,
    `Difficulty: ${level}.`,
    '',
    'Return ONLY this JSON shape:',
    '{"questions":[{"film":"<film id>","difficulty":"easy|medium|hard","prompt":"...","options":["A","B","C","D"],"answerIndex":0,"note":"one short factual sentence"}]}',
    '',
    'Rules:',
    '- Exactly 4 options per question: one correct, three plausible but wrong (from the same film).',
    '- answerIndex is the 0-based index of the correct option.',
    '- Do not ask about release year or director.',
    '- Vary the subject: characters, plot, places, objects, themes.',
    '- "film" must be one of the allowed film ids.',
  ].join('\n');
}

/** Pull a JSON object out of the model's reply, tolerating stray text/fences. */
function extractJson(text) {
  if (typeof text !== 'string') return null;
  let s = text.trim();
  // Strip ```json ... ``` fences if the model added them.
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  // Fall back to the first {...} span.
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

/** Keep only well-formed questions for films we recognise. */
function sanitise(raw) {
  if (!raw || !Array.isArray(raw.questions)) return [];

  return raw.questions
    .filter(
      (q) =>
        q &&
        FILMS[q.film] &&
        typeof q.prompt === 'string' &&
        q.prompt.trim().length > 0 &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        q.options.every((o) => typeof o === 'string' && o.trim().length > 0) &&
        Number.isInteger(q.answerIndex) &&
        q.answerIndex >= 0 &&
        q.answerIndex < 4
    )
    .map((q, i) => ({
      id: `ai-${q.film}-${Date.now().toString(36)}-${i}`,
      film: q.film,
      difficulty: DIFFICULTIES.includes(q.difficulty) ? q.difficulty : 'medium',
      prompt: q.prompt.trim(),
      // Correct answer first, matching the app's shuffle convention.
      options: [q.options[q.answerIndex], ...q.options.filter((_, idx) => idx !== q.answerIndex)],
      answer: 0,
      note: typeof q.note === 'string' ? q.note.trim() : '',
      source: 'ai',
    }));
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.status(405).json({ questions: [], reason: 'method_not_allowed' });
    return;
  }

  if (!process.env.OPENROUTER_API_KEY) {
    res.status(200).json({ questions: [], reason: 'not_configured' });
    return;
  }

  const { film, difficulty } = req.query || {};
  const filmId = FILMS[film] ? film : null;
  const diff = DIFFICULTIES.includes(difficulty) ? difficulty : null;
  const count = clampCount(req.query && req.query.count);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const orRes = await fetch(OPENROUTER_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        // Optional attribution headers OpenRouter recommends.
        'HTTP-Referer': 'https://studio-ghibli-trivia.vercel.app',
        'X-Title': 'Spirit & Soot',
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.85,
        max_tokens: 3000,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: buildPrompt({ filmId, difficulty: diff, count }) },
        ],
      }),
    });

    if (!orRes.ok) {
      // 429 = free-tier rate/day limit; 402 = needs credit; etc.
      res.status(200).json({ questions: [], reason: `openrouter_${orRes.status}` });
      return;
    }

    const data = await orRes.json();
    const content = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : '';
    const questions = sanitise(extractJson(content));

    res.status(200).json({ questions, model: MODEL, reason: questions.length ? 'ok' : 'empty' });
  } catch (err) {
    res.status(200).json({ questions: [], reason: 'error', detail: String(err && err.message) });
  } finally {
    clearTimeout(timer);
  }
};

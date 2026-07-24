# Spirit & Soot — a Studio Ghibli trivia game

A React Native (Expo) trivia game built around six Studio Ghibli films: *Spirited Away*,
*Princess Mononoke*, *My Neighbor Totoro*, *Ponyo*, *Kiki's Delivery Service* and
*Howl's Moving Castle*.

Play solo for a rank and a personal best, or pass one device between two to four teams.

---

## Running it

Built on **Expo SDK 54** (React Native 0.81.5, React 19.1.0) to match the Expo Go app.

Node is installed at `~/.local/node` and added to `PATH` in `~/.zshrc`. In a new terminal:

```bash
cd "~/Desktop/Claude Projects/TRIVIA GAME"
npx expo start
```

Then either:

- **Browser** — open <http://localhost:8081>. The app is boxed into a phone-width column
  so a desktop browser shows the real mobile layout.
- **Expo Go** — scan the QR code in the terminal (iPhone: Camera app; Android: the Expo
  Go scanner). Phone and computer must be on the same Wi-Fi. If your network blocks the
  LAN connection, use `npx expo start --tunnel`.

`npm run web`, `npm run ios` and `npm run android` are also wired up.

### If Expo Go rejects the project

Expo Go only runs one SDK at a time. The error usually names the SDK it expects. Check
what this project targets:

```bash
node -e "console.log(require('./node_modules/expo/package.json').version)"
```

To move the project to a different SDK — say 53 — reinstall and let Expo realign every
other dependency for you, rather than editing versions by hand:

```bash
rm -rf node_modules package-lock.json .expo
npm install expo@~53.0.0
npx expo install --fix
npx expo start --clear
```

---

## Deploying the web version

No Next.js conversion is needed — Expo compiles this same codebase to a static site.

```bash
npm run build:web     # -> dist/  (index.html + one JS bundle + fonts)
npx serve dist        # preview the production build locally
```

**Vercel:** import the repo at [vercel.com/new](https://vercel.com/new) and accept the
defaults. `vercel.json` already supplies the build command (`npx expo export --platform
web`), the output directory (`dist`), and a catch-all rewrite so refreshes and shared
links never 404. Pushes to `main` deploy; other branches get preview URLs.

`web.output` is `single`, so the export is a Single Page Application — correct here,
since navigation is in-memory rather than URL-based.

`public/index.html` is the HTML template. It carries the mobile-browser fixes:
`viewport-fit=cover` so notch insets reach `react-native-safe-area-context`,
`overscroll-behavior: none` to kill the iOS rubber-band white flash, `100dvh` to track
Safari's collapsing address bar, and `-webkit-text-size-adjust` to stop Safari inflating
text in landscape. Title, description and theme colour come from `app.json`.

---

## AI-generated questions (optional)

The home screen lets the player choose **Classic** (the built-in questions) or
**AI-generated** (a fresh round written on the spot). The AI path is powered by a Vercel
serverless function, `api/questions.js`, which calls a **free OpenRouter model**
(`openai/gpt-oss-20b:free`) and returns questions in the app's own shape.

**It needs one environment variable to work: `OPENROUTER_API_KEY`** (free key from
[openrouter.ai/keys](https://openrouter.ai/keys)). This key is read **only** by the
serverless function on the server — never the client bundle, never committed to the repo.

### Local: use a `.env` file

```bash
cp .env.example .env.local          # then paste your key into .env.local
npm run build:web                   # build the web app once
npm run dev:api                     # serves app + /api on http://localhost:8090
```

`dev-server.js` loads `.env.local` and runs the real function, so you can test AI mode on
your machine with no Vercel account. (`expo start` alone can't — Metro doesn't serve the
`/api` function.) `.env` and `.env.local` are gitignored; **never** commit a real key, and
never prefix it with `EXPO_PUBLIC_` (that would inline it into the browser bundle).

### Production: the key must live where the function runs

A committed `.env` does **not** work in production — Vercel intentionally ignores committed
env files, and a secret in a public repo would leak. So on Vercel the key has to be stored
by the platform. Two ways, pick one:

- **Dashboard:** project **Settings → Environment Variables → add `OPENROUTER_API_KEY`**,
  then redeploy.
- **CLI (no dashboard):** `vercel env add OPENROUTER_API_KEY production` — stores it in
  Vercel from your terminal; `vercel env pull .env.local` pulls it back down for local use.

Until the key is set, the endpoint returns an empty list and the app degrades gracefully:
Classic mode is unaffected, and choosing AI mode shows a "try again / play the classic
questions" screen instead of breaking.

**Honest caveats about the free model:**
- It's a small open model, so it can occasionally get a Ghibli detail wrong — the prompt
  pushes hard for accuracy and the endpoint drops any malformed question, but it is not as
  reliable as the hand-written 120.
- OpenRouter's free tier is rate-limited (roughly ~20/min and a small daily cap unless the
  account has ever added ~$10 of credit). On a busy public URL you may hit that wall; the
  app then falls back to the classic questions.

To swap providers or model, edit `MODEL` (and the request) in `api/questions.js`. To route
to a paid model (e.g. Claude or an OpenAI model) instead, change the endpoint URL, model,
and the `*_API_KEY` env var — the app side needs no changes.

`vercel.json` declares the function and rewrites everything **except** `/api/*` to the SPA,
so the endpoint is reachable alongside the static site.

---

## How the game works

| Step | What happens |
| --- | --- |
| Mode | Solo, or 2–4 teams on one device |
| Teams | Name each team and pick its spirit |
| Round | Choose films, difficulty, questions per player, and seconds per question |
| Question | Four options, one answer, a live countdown. Choosing locks the answer |
| Reveal | Verdict, points breakdown, and a note about the film |
| Handoff | In team mode, a full-screen card covers the question between turns |
| Results | Rank or standings, per-film accuracy, play again |

**Scoring.** Correct answers earn their difficulty value (100 / 150 / 200), plus up to
half again for time remaining, plus 25 per consecutive correct answer capped at 100.
Ties break on correct answers, then longest streak; a genuine draw is declared as one.

---

## Project structure

```
App.js                      fonts, providers, web phone-frame
src/
  theme/                    colours, type ramp, spacing, elevation
    colors.js               a palette per film + the shared house palette
  data/
    films.js                the six films and their palettes
    spirits.js              team identities and rank titles
    questions/              20 questions per film, one file each
      index.js              round building, filtering, option shuffling
  game/
    gameReducer.js          all round state transitions
    GameProvider.js         context wrapper + derived values
    scoring.js              points, ranking, tie-breaks, breakdowns
    useRecords.js           local high scores (AsyncStorage)
  navigation/
    NavigationProvider.js   small stack navigator
    routes.js               route table
    Router.js               cross-dissolve transitions
  hooks/
    useResponsive.js        scaling from a 390x844 baseline
    useCountdown.js         deadline-based question timer
  components/
    art/                    original SVG spirits, backdrop, motes, petals
    ui/                     text, buttons, cards, chips, screen shell
    quiz/                   timer ring, answer option, reveal panel, progress
  screens/                  one file per screen
```

### Adding questions

Drop new entries into the relevant file in `src/data/questions/`. Each question is:

```js
{
  id: 'sa-21',
  film: 'spirited-away',
  difficulty: 'easy' | 'medium' | 'hard',
  prompt: 'The question text',
  options: ['correct answer first', '...', '...', '...'],
  answer: 0,           // index into options — always author the answer first
  note: 'Shown on the reveal card.',
}
```

Options are shuffled when a round is built, so authoring the answer at index 0 is the
convention, not a bug. Nothing else needs to change — counts, filters and the round
builder all read from the same source.

### Adding a screen

Create it in `src/screens/`, add one line to `src/navigation/routes.js`, and navigate to
its key with `useNavigation().navigate('Key')`.

### Adding a film

Add an entry to `src/data/films.js` with a palette in `src/theme/colors.js`, a motif in
`src/components/art/motifs/`, and a question file. The setup screen, filters, results
breakdown and per-question theming all pick it up automatically.

---

## Notes

- Responsive from a 320pt phone upward, keyed off viewport size rather than platform.
  Below 768px wide (or any short viewport) the app is full-bleed; above it the content
  centres in a 720px column. A handset in landscape stays full-bleed and the quiz puts
  the question beside the answers so all four stay visible without scrolling.
- Layout scales from a 390x844 baseline; type scales more gently than layout. On a short
  landscape screen the limiting dimension governs, so paddings don't inflate on the axis
  with no room.
- All artwork is original SVG drawn for this project — soot sprites, kodama, a hearth
  flame, an acorn, a wave and a broom. No film assets are used or reproduced.
- This is an unofficial fan-made quiz. Studio Ghibli films and characters belong to
  Studio Ghibli.

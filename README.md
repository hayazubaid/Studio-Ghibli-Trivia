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

- Responsive from a 320pt phone up to a tablet in portrait: layout scales from a
  390x844 baseline, type scales more gently than layout, and every screen scrolls.
- All artwork is original SVG drawn for this project — soot sprites, kodama, a hearth
  flame, an acorn, a wave and a broom. No film assets are used or reproduced.
- This is an unofficial fan-made quiz. Studio Ghibli films and characters belong to
  Studio Ghibli.

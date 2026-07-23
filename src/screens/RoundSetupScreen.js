import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Screen from '../components/ui/Screen';
import TopBar from '../components/ui/TopBar';
import GText from '../components/ui/GText';
import GButton from '../components/ui/GButton';
import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';
import PressableScale from '../components/ui/PressableScale';
import Spirit from '../components/art/Spirit';
import { useNavigation } from '../navigation/NavigationProvider';
import { useGame } from '../game/GameProvider';
import { FILMS } from '../data/films';
import { DIFFICULTY_META } from '../data/questions';
import { houseParty } from '../theme/colors';
import { base, radius } from '../theme';
import { useResponsive } from '../hooks/useResponsive';

const DIFFICULTY_OPTIONS = [
  { id: 'mixed', label: 'Mixed' },
  { id: 'easy', label: DIFFICULTY_META.easy.label },
  { id: 'medium', label: DIFFICULTY_META.medium.label },
  { id: 'hard', label: DIFFICULTY_META.hard.label },
];

const LENGTHS = [5, 8, 12];
const TIMERS = [15, 20, 30];

export default function RoundSetupScreen() {
  const { navigate } = useNavigation();
  const { state, startGame, countAvailable, questionSource } = useGame();
  const { scale } = useResponsive();

  const isAi = questionSource === 'ai';

  const [filmIds, setFilmIds] = useState([]); // empty === all films
  const [difficulty, setDifficulty] = useState('mixed');
  const [questionsPerPlayer, setQuestionsPerPlayer] = useState(8);
  const [timeLimit, setTimeLimit] = useState(20);

  const playerCount = Math.max(state.players.length, 1);

  const pool = useMemo(
    () => countAvailable({ filmIds, difficulty }),
    [filmIds, difficulty, countAvailable]
  );

  const needed = questionsPerPlayer * playerCount;
  // AI mode generates exactly what it needs, so it can never fall short.
  const shortfall = !isAi && needed > pool;

  const toggleFilm = (id) =>
    setFilmIds((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));

  const begin = () => {
    const settings = { filmIds, difficulty, questionsPerPlayer, timeLimit };
    const players =
      state.players.length > 0 ? state.players : [{ id: 'solo', name: 'You', spirit: 'soot' }];

    if (isAi) {
      // Hand off to the loading screen, which generates then starts the quiz.
      navigate('Generating', { settings, players });
      return;
    }

    startGame({ settings, players });
    navigate('Quiz');
  };

  return (
    <Screen
      palette={houseParty}
      footer={
        <GButton
          label={shortfall ? 'Not enough questions' : isAi ? 'Generate the round' : 'Begin the round'}
          palette={houseParty}
          disabled={shortfall}
          onPress={begin}
        />
      }
    >
      <TopBar
        title="Set the round"
        subtitle={
          (state.players.length > 1 ? `${state.players.length} teams` : 'Solo journey') +
          (isAi ? ' · AI questions' : '')
        }
      />

      <Section label="Films" hint={filmIds.length === 0 ? 'All six' : `${filmIds.length} selected`}>
        {FILMS.map((film) => {
          const selected = filmIds.length === 0 || filmIds.includes(film.id);
          return (
            <PressableScale
              key={film.id}
              onPress={() => toggleFilm(film.id)}
              scaleTo={0.98}
              style={{ marginBottom: scale(8) }}
            >
              <View
                style={[
                  styles.filmRow,
                  {
                    borderRadius: radius.md,
                    padding: scale(10),
                    backgroundColor: selected ? film.palette.light : 'rgba(255,252,244,0.5)',
                    borderColor: selected ? film.palette.primary : 'rgba(42,58,66,0.1)',
                    opacity: selected ? 1 : 0.62,
                  },
                ]}
              >
                <View
                  style={[
                    styles.filmIcon,
                    {
                      width: scale(42),
                      height: scale(42),
                      borderRadius: radius.sm,
                      backgroundColor: `${film.palette.primary}22`,
                    },
                  ]}
                >
                  <Spirit motif={film.motif} size={scale(30)} />
                </View>
                <View style={[styles.filmCopy, { marginLeft: scale(12) }]}>
                  <GText variant="bodySmall" color={base.ink} numberOfLines={1}>
                    {film.title}
                  </GText>
                  <GText variant="caption" color={base.inkFaint}>
                    {film.year} · {film.director}
                  </GText>
                </View>
                <View
                  style={[
                    styles.tick,
                    {
                      width: scale(20),
                      height: scale(20),
                      borderRadius: scale(10),
                      backgroundColor: selected ? film.palette.primary : 'transparent',
                      borderColor: selected ? film.palette.primary : 'rgba(42,58,66,0.22)',
                    },
                  ]}
                >
                  {selected ? (
                    <GText variant="caption" color={base.cream}>
                      ✓
                    </GText>
                  ) : null}
                </View>
              </View>
            </PressableScale>
          );
        })}
        {filmIds.length === 0 ? (
          <GText variant="caption" color={base.inkFaint} style={{ marginTop: scale(2) }}>
            Nothing selected means everything is in play.
          </GText>
        ) : null}
      </Section>

      <Section label="Difficulty" hint={DIFFICULTY_META[difficulty]?.blurb}>
        <View style={styles.wrap}>
          {DIFFICULTY_OPTIONS.map((opt) => (
            <Chip
              key={opt.id}
              label={opt.label}
              selected={difficulty === opt.id}
              onPress={() => setDifficulty(opt.id)}
              palette={houseParty}
              style={styles.chipSpacing}
            />
          ))}
        </View>
      </Section>

      <Section
        label="Questions each"
        hint={`${needed} question${needed === 1 ? '' : 's'} this round`}
      >
        <View style={styles.wrap}>
          {LENGTHS.map((n) => (
            <Chip
              key={n}
              label={`${n}`}
              selected={questionsPerPlayer === n}
              onPress={() => setQuestionsPerPlayer(n)}
              palette={houseParty}
              style={styles.chipSpacing}
            />
          ))}
        </View>
      </Section>

      <Section label="Seconds per question">
        <View style={styles.wrap}>
          {TIMERS.map((n) => (
            <Chip
              key={n}
              label={`${n}s`}
              selected={timeLimit === n}
              onPress={() => setTimeLimit(n)}
              palette={houseParty}
              style={styles.chipSpacing}
            />
          ))}
        </View>
      </Section>

      {shortfall ? (
        <GText variant="caption" color={base.cream} style={{ opacity: 0.9 }}>
          That combination doesn’t have enough questions for a round this long. Pick more films,
          an easier mix, or a shorter round.
        </GText>
      ) : null}
    </Screen>
  );
}

function Section({ label, hint, children }) {
  const { scale } = useResponsive();
  return (
    <Card style={{ marginBottom: scale(14) }}>
      <View style={styles.sectionHead}>
        <GText variant="label" color={base.inkFaint}>
          {label.toUpperCase()}
        </GText>
        {hint ? (
          <GText variant="caption" color={base.inkFaint} style={styles.hint} numberOfLines={1}>
            {hint}
          </GText>
        ) : null}
      </View>
      <View style={{ marginTop: scale(10) }}>{children}</View>
    </Card>
  );
}

const styles = StyleSheet.create({
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hint: { flexShrink: 1, marginLeft: 10, textAlign: 'right' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chipSpacing: { marginRight: 8, marginBottom: 8 },
  filmRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5 },
  filmIcon: { alignItems: 'center', justifyContent: 'center' },
  filmCopy: { flex: 1 },
  tick: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
});

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Screen from '../components/ui/Screen';
import TopBar from '../components/ui/TopBar';
import GText from '../components/ui/GText';
import Card from '../components/ui/Card';
import Spirit from '../components/art/Spirit';
import { houseParty } from '../theme/colors';
import { base, radius } from '../theme';
import { useResponsive } from '../hooks/useResponsive';
import { DIFFICULTY_META } from '../data/questions';
import { STREAK_BONUS, MAX_STREAK_BONUS } from '../game/scoring';

const RULES = [
  {
    motif: 'broom',
    title: 'Solo or in teams',
    body: 'Play alone for a rank and a personal best, or set up two to four teams on one device and take turns.',
  },
  {
    motif: 'soot',
    title: 'One question at a time',
    body: 'Four options, one answer, and a clock. Choosing locks your answer immediately — there is no changing your mind.',
  },
  {
    motif: 'flame',
    title: 'Answer quickly',
    body: 'Correct answers earn their difficulty value, plus up to half again for the time left on the clock.',
  },
  {
    motif: 'kodama',
    title: 'Keep a streak',
    body: `Each consecutive correct answer adds ${STREAK_BONUS} points, up to ${MAX_STREAK_BONUS}. One wrong answer and the streak resets.`,
  },
  {
    motif: 'acorn',
    title: 'Learn something',
    body: 'Every answer comes with a note about the film — the reason behind the answer, not just the answer.',
  },
  {
    motif: 'wave',
    title: 'Highest score wins',
    body: 'Ties break on correct answers first, then on the longest streak. A genuine draw is declared as one.',
  },
];

export default function HowToPlayScreen() {
  const { scale } = useResponsive();

  return (
    <Screen palette={houseParty}>
      <TopBar title="How to play" />

      {RULES.map((rule) => (
        <Card key={rule.title} style={{ marginBottom: scale(12) }}>
          <View style={styles.row}>
            <View
              style={[
                styles.icon,
                {
                  width: scale(48),
                  height: scale(48),
                  borderRadius: radius.sm,
                  backgroundColor: houseParty.light,
                },
              ]}
            >
              <Spirit motif={rule.motif} size={scale(34)} />
            </View>
            <View style={[styles.copy, { marginLeft: scale(14) }]}>
              <GText variant="body" color={base.ink}>
                {rule.title}
              </GText>
              <GText variant="bodySmall" color={base.inkSoft} style={{ marginTop: scale(3) }}>
                {rule.body}
              </GText>
            </View>
          </View>
        </Card>
      ))}

      <Card>
        <GText variant="label" color={base.inkFaint} style={{ marginBottom: scale(8) }}>
          POINTS BY DIFFICULTY
        </GText>
        {Object.entries(DIFFICULTY_META).map(([key, meta]) => (
          <View key={key} style={styles.pointRow}>
            <GText variant="bodySmall" color={base.ink} style={styles.copy}>
              {meta.label}
            </GText>
            <GText variant="bodySmall" color={base.inkSoft}>
              {meta.points} pts
            </GText>
          </View>
        ))}
      </Card>

      <GText variant="caption" color={base.cream} align="center" style={styles.footnote}>
        An unofficial fan-made quiz. Studio Ghibli films and characters belong to Studio Ghibli.
        All artwork here is original.
      </GText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  pointRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5 },
  footnote: { marginTop: 18, opacity: 0.75 },
});

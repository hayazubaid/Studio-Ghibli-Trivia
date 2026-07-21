import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Card from '../ui/Card';
import GText from '../ui/GText';
import GButton from '../ui/GButton';
import Spirit from '../art/Spirit';
import { base, radius } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

/**
 * Post-answer card: verdict, points earned, and the piece of context that
 * makes a wrong answer worth getting wrong.
 */
export default function RevealPanel({ result, timedOut, note, palette, motif, onNext, nextLabel }) {
  const { scale } = useResponsive();
  const rise = useRef(new Animated.Value(0)).current;

  // The panel slides up under the finger that just answered. Arming "Next"
  // a beat later stops a quick double-tap from skipping the explanation.
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    rise.setValue(0);
    setArmed(false);
    Animated.spring(rise, {
      toValue: 1,
      useNativeDriver: true,
      speed: 14,
      bounciness: 5,
    }).start();

    const id = setTimeout(() => setArmed(true), 450);
    return () => clearTimeout(id);
  }, [rise, note]);

  const correct = result?.isCorrect;

  const headline = timedOut
    ? 'Time slipped away'
    : correct
    ? verdictFor(result.streak)
    : 'Not this time';

  return (
    <Animated.View
      style={{
        opacity: rise,
        transform: [
          { translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) },
        ],
      }}
    >
      <Card style={{ marginTop: scale(4) }}>
        <View style={styles.header}>
          <View
            style={[
              styles.verdictDot,
              {
                backgroundColor: correct ? base.correct : base.wrong,
                width: scale(10),
                height: scale(10),
                borderRadius: scale(5),
              },
            ]}
          />
          <GText variant="heading" color={correct ? base.correct : base.wrong} style={styles.flex}>
            {headline}
          </GText>
          {correct ? (
            <View style={[styles.points, { borderRadius: radius.pill, backgroundColor: palette.primary }]}>
              <GText variant="bodySmall" color={base.cream}>
                +{result.total}
              </GText>
            </View>
          ) : null}
        </View>

        {correct && (result.timeBonus > 0 || result.streakBonus > 0) ? (
          <GText variant="caption" color={base.inkSoft} style={{ marginTop: scale(4) }}>
            {result.base} base
            {result.timeBonus > 0 ? ` · +${result.timeBonus} speed` : ''}
            {result.streakBonus > 0 ? ` · +${result.streakBonus} streak` : ''}
          </GText>
        ) : null}

        <View style={[styles.noteRow, { marginTop: scale(14) }]}>
          <Spirit motif={motif} size={scale(38)} float delay={120} amplitude={4} />
          <GText variant="bodySmall" color={base.inkSoft} style={[styles.flex, { marginLeft: scale(12) }]}>
            {note}
          </GText>
        </View>

        <GButton
          label={nextLabel}
          onPress={onNext}
          disabled={!armed}
          palette={palette}
          size="sm"
          style={{ marginTop: scale(16) }}
        />
      </Card>
    </Animated.View>
  );
}

/** A little variety so a long streak doesn't read the same every time. */
function verdictFor(streak) {
  if (streak >= 6) return 'The spirits are impressed';
  if (streak >= 4) return 'On a roll';
  if (streak >= 2) return 'Right again';
  return 'Correct';
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  verdictDot: { marginRight: 10 },
  points: { paddingHorizontal: 12, paddingVertical: 4, marginLeft: 8 },
  noteRow: { flexDirection: 'row', alignItems: 'flex-start' },
});

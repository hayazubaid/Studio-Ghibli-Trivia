import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import PressableScale from '../ui/PressableScale';
import GText from '../ui/GText';
import { base, radius, elevation } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * One answer choice.
 *
 * Options fade in staggered while the question is live; once an answer lands
 * the correct row is always highlighted, the chosen-wrong row is marked, and
 * everything else recedes.
 */
export default function AnswerOption({
  label,
  index,
  onPress,
  disabled,
  revealed,
  isCorrect,
  isChosen,
  palette,
}) {
  const { scale, isCompact } = useResponsive();
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 340,
      delay: 90 * index,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter, index]);

  const state = !revealed
    ? 'idle'
    : isCorrect
    ? 'correct'
    : isChosen
    ? 'wrong'
    : 'muted';

  const surface = {
    idle: base.cream,
    correct: base.correctSoft,
    wrong: base.wrongSoft,
    muted: 'rgba(255,252,244,0.62)',
  }[state];

  const border = {
    idle: 'rgba(42,58,66,0.09)',
    correct: base.correct,
    wrong: base.wrong,
    muted: 'rgba(42,58,66,0.06)',
  }[state];

  const badgeFill = {
    idle: palette.primary,
    correct: base.correct,
    wrong: base.wrong,
    muted: 'rgba(42,58,66,0.18)',
  }[state];

  return (
    <Animated.View
      style={{
        opacity: enter,
        transform: [
          { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
        ],
      }}
    >
      <PressableScale
        onPress={() => onPress?.(index)}
        disabled={disabled}
        scaleTo={0.975}
        accessibilityLabel={`Option ${LETTERS[index]}: ${label}`}
        style={[
          styles.row,
          state === 'idle' || state === 'correct' ? elevation.soft : null,
          {
            backgroundColor: surface,
            borderColor: border,
            borderRadius: radius.md,
            paddingVertical: scale(isCompact ? 12 : 14),
            paddingHorizontal: scale(14),
            marginBottom: scale(10),
            opacity: state === 'muted' ? 0.72 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.badge,
            {
              width: scale(30),
              height: scale(30),
              borderRadius: scale(15),
              backgroundColor: badgeFill,
            },
          ]}
        >
          {state === 'correct' ? (
            <Svg width={scale(15)} height={scale(15)} viewBox="0 0 24 24">
              <Path
                d="M5 13 L10 18 L19 6"
                stroke={base.cream}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
          ) : state === 'wrong' ? (
            <Svg width={scale(14)} height={scale(14)} viewBox="0 0 24 24">
              <Path
                d="M6 6 L18 18 M18 6 L6 18"
                stroke={base.cream}
                strokeWidth={3}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          ) : (
            <GText variant="label" color={base.cream}>
              {LETTERS[index]}
            </GText>
          )}
        </View>

        <GText variant="body" color={base.ink} style={styles.label}>
          {label}
        </GText>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  badge: { alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  label: { flex: 1 },
});

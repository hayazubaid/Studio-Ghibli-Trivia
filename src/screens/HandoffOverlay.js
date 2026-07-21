import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import GText from '../components/ui/GText';
import GButton from '../components/ui/GButton';
import Spirit from '../components/art/Spirit';
import { getSpirit } from '../data/spirits';
import { base } from '../theme';
import { useResponsive } from '../hooks/useResponsive';

/**
 * Pass-the-device card shown between team turns. It covers the question so
 * the next team can't read ahead over someone's shoulder.
 */
export default function HandoffOverlay({ player, turn, totalTurns, palette, onReady }) {
  const { scale } = useResponsive();
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    enter.setValue(0);
    Animated.timing(enter, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter, player?.id, turn]);

  if (!player) return null;
  const spirit = getSpirit(player.spirit);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.host, { opacity: enter }]}>
      <LinearGradient
        colors={[palette.deep, palette.primary]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View
        style={[
          styles.inner,
          {
            paddingHorizontal: scale(28),
            transform: [
              { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
            ],
          },
        ]}
      >
        <Spirit motif={spirit.motif} size={scale(120)} float amplitude={9} />

        <GText variant="script" color={palette.light} align="center" style={{ marginTop: scale(18) }}>
          pass the device to
        </GText>
        <GText variant="title" color={base.cream} align="center" style={{ marginTop: scale(2) }}>
          {player.name}
        </GText>

        <GText variant="bodySmall" color={palette.light} align="center" style={{ marginTop: scale(12), opacity: 0.9 }}>
          Question {turn} of {totalTurns} · {player.score} points so far
        </GText>

        <GButton
          label="Ready"
          palette={palette}
          onPress={onReady}
          style={{ marginTop: scale(28), minWidth: scale(200) }}
          fullWidth={false}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  host: { zIndex: 10 },
  inner: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

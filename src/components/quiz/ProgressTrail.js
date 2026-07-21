import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { base, radius } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

/**
 * Stepping-stone progress bar — a filling track with a marker that walks
 * along it as the round advances.
 */
export default function ProgressTrail({ current, total, palette }) {
  const { scale } = useResponsive();
  const fill = useRef(new Animated.Value(0)).current;

  const ratio = total > 0 ? Math.min(1, current / total) : 0;

  useEffect(() => {
    Animated.timing(fill, {
      toValue: ratio,
      duration: 480,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // width interpolation
    }).start();
  }, [ratio, fill]);

  const width = fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={[styles.track, { height: scale(8), borderRadius: radius.pill }]}>
      <Animated.View
        style={[
          styles.fill,
          { width, backgroundColor: palette.secondary, borderRadius: radius.pill },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.22)',
    overflow: 'hidden',
  },
  fill: { height: '100%' },
});

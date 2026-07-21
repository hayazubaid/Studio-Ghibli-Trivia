import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** A single drifting leaf, drawn once and reused at different tints. */
const Leaf = ({ size, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12 2 C18 6 21 12 12 22 C3 12 6 6 12 2 Z"
      fill={color}
      opacity={0.92}
    />
    <Path d="M12 5 L12 19" stroke="rgba(0,0,0,0.16)" strokeWidth={1} />
  </Svg>
);

/**
 * Celebration layer for the results screen: leaves tumbling down the frame,
 * each on its own timing so the fall never looks tiled.
 */
export default function PetalFall({ count = 16, colors = ['#8CBF5A', '#E0A93B', '#E9A6A0'], height = 900 }) {
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        key: i,
        left: `${(i * 29 + (i % 7) * 9) % 94}%`,
        size: 12 + ((i * 7) % 12),
        color: colors[i % colors.length],
        duration: 6500 + ((i * 811) % 5200),
        delay: (i * 430) % 5200,
        sway: 18 + ((i * 5) % 26),
        spin: i % 2 === 0 ? 1 : -1,
      })),
    [count, colors]
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {petals.map((p) => (
        <Petal key={p.key} spec={p} height={height} />
      ))}
    </View>
  );
}

function Petal({ spec, height }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: spec.duration,
        delay: spec.delay,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [progress, spec.duration, spec.delay]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [-60, height] });
  const translateX = progress.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [0, spec.sway, -spec.sway, 0],
  });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${spec.spin * 420}deg`],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.08, 0.85, 1],
    outputRange: [0, 0.95, 0.9, 0],
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: spec.left,
        opacity,
        transform: [{ translateY }, { translateX }, { rotate }],
      }}
    >
      <Leaf size={spec.size} color={spec.color} />
    </Animated.View>
  );
}

import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

/**
 * Slow drifting specks — dust in a sunbeam, pollen over a field, embers off a
 * fire. Purely decorative, so it never blocks touches.
 */
export default function Motes({ count = 14, color = '#FFFFFF', size = 5, opacity = 0.5 }) {
  // Positions are fixed for the life of the component so specks don't
  // teleport when the parent re-renders mid-round.
  const specks = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        key: i,
        left: `${(i * 37 + (i % 5) * 11) % 96}%`,
        size: size * (0.5 + ((i * 13) % 10) / 10),
        duration: 9000 + ((i * 977) % 7000),
        delay: (i * 640) % 6000,
        drift: ((i % 4) - 1.5) * 22,
      })),
    [count, size]
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {specks.map((s) => (
        <Mote key={s.key} spec={s} color={color} opacity={opacity} />
      ))}
    </View>
  );
}

function Mote({ spec, color, opacity }) {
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

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [40, -900] });
  const translateX = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, spec.drift, 0],
  });
  // Fade in at the start of the climb and out at the top.
  const fade = progress.interpolate({
    inputRange: [0, 0.12, 0.8, 1],
    outputRange: [0, opacity, opacity, 0],
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: 0,
        left: spec.left,
        width: spec.size,
        height: spec.size,
        borderRadius: spec.size / 2,
        backgroundColor: color,
        opacity: fade,
        transform: [{ translateY }, { translateX }],
      }}
    />
  );
}

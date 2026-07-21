import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useNavigation } from './NavigationProvider';
import { ROUTES } from './routes';

const DURATION = 320;

/**
 * Renders the active route with a soft cross-dissolve. Ghibli transitions are
 * painterly rather than mechanical, so screens drift rather than slide hard.
 */
export default function Router() {
  const { current, direction } = useNavigation();
  const [rendered, setRendered] = useState(current);

  const fade = useRef(new Animated.Value(1)).current;
  const drift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (rendered.name === current.name && rendered.params === current.params) return;

    const offset = direction === 'forward' ? 1 : -1;

    Animated.parallel([
      Animated.timing(fade, {
        toValue: 0,
        duration: DURATION * 0.42,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(drift, {
        toValue: -offset * 18,
        duration: DURATION * 0.42,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setRendered(current);
      drift.setValue(offset * 22);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: DURATION * 0.58,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: DURATION * 0.58,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [current, rendered, direction, fade, drift]);

  const Screen = ROUTES[rendered.name] || ROUTES.Home;

  return (
    <View style={styles.host}>
      <Animated.View
        style={[styles.screen, { opacity: fade, transform: [{ translateX: drift }] }]}
      >
        <Screen {...(rendered.params || {})} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { flex: 1 },
  screen: { flex: 1 },
});

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useNavigation } from './NavigationProvider';
import { ROUTES } from './routes';

const EXIT_MS = 135;
const ENTER_MS = 190;
/** How long past an animation's duration to wait before forcing it done. */
const STALL_GRACE_MS = 400;

/**
 * Renders the active route with a soft cross-dissolve. Ghibli transitions are
 * painterly rather than mechanical, so screens drift rather than slide hard.
 *
 * The whole transition is driven by a single value moving between two fixed
 * endpoints — 1 is always "settled", so a screen can never be stranded
 * part-way through a transition and left offset on screen.
 */
export default function Router() {
  const { current, direction } = useNavigation();

  const [rendered, setRendered] = useState(current);
  const [phase, setPhase] = useState('idle'); // 'out' | 'in' | 'idle'

  const anim = useRef(new Animated.Value(1)).current;
  const dirRef = useRef(1);

  // The route changed — fade the outgoing screen away.
  useEffect(() => {
    if (rendered === current) return undefined;

    dirRef.current = direction === 'forward' ? 1 : -1;
    setPhase('out');

    const animation = Animated.timing(anim, {
      toValue: 0,
      duration: EXIT_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });

    const swap = () => {
      setRendered(current);
      setPhase('in');
    };

    animation.start(({ finished }) => finished && swap());

    // Animation frames stop in a backgrounded tab, which would otherwise
    // strand the transition and leave a tap looking like it did nothing.
    // Timers still fire, so this always completes the navigation.
    const guard = setTimeout(swap, EXIT_MS + STALL_GRACE_MS);
    return () => {
      clearTimeout(guard);
      animation.stop();
    };
  }, [current, rendered, direction, anim]);

  // The incoming screen has committed — drift it into place. Running this in
  // its own effect guarantees the new offset is rendered before it animates.
  useEffect(() => {
    if (phase !== 'in') return undefined;

    anim.setValue(0);
    const animation = Animated.timing(anim, {
      toValue: 1,
      duration: ENTER_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    const settle = () => {
      anim.setValue(1);
      setPhase('idle');
    };

    animation.start(({ finished }) => finished && setPhase('idle'));

    // Same guard on the way in — a stalled fade must never leave the screen
    // stuck part-transparent.
    const guard = setTimeout(settle, ENTER_MS + STALL_GRACE_MS);
    return () => {
      clearTimeout(guard);
      animation.stop();
    };
  }, [phase, anim]);

  const offset = phase === 'in' ? dirRef.current * 22 : -dirRef.current * 18;
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] });

  const Screen = ROUTES[rendered.name] || ROUTES.Home;

  return (
    <View style={styles.host}>
      <Animated.View style={[styles.screen, { opacity: anim, transform: [{ translateX }] }]}>
        <Screen {...(rendered.params || {})} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Clipped so a transition can never push the page into horizontal scroll.
  host: { flex: 1, overflow: 'hidden' },
  screen: { flex: 1 },
});

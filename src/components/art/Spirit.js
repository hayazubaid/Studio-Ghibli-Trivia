import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import SootSprite from './motifs/SootSprite';
import Kodama from './motifs/Kodama';
import HearthFlame from './motifs/HearthFlame';
import Acorn from './motifs/Acorn';
import WaveCrest from './motifs/WaveCrest';
import Broomstick from './motifs/Broomstick';

export const MOTIFS = {
  soot: SootSprite,
  kodama: Kodama,
  flame: HearthFlame,
  acorn: Acorn,
  wave: WaveCrest,
  broom: Broomstick,
};

export const MOTIF_KEYS = Object.keys(MOTIFS);

/**
 * Renders one of the original spirit drawings, optionally bobbing.
 *
 * `delay` staggers a row of spirits so they never move in lockstep — the
 * films are full of things that drift slightly out of sync.
 */
export default function Spirit({
  motif = 'soot',
  size = 72,
  color,
  accent,
  float = false,
  delay = 0,
  amplitude = 6,
  style,
}) {
  const Art = MOTIFS[motif] || SootSprite;
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!float) return undefined;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 1900,
          delay,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 1900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [float, delay, bob]);

  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -amplitude] });
  const rotate = bob.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '2deg'] });

  if (!float) {
    return (
      <View style={style}>
        <Art size={size} color={color} accent={accent} />
      </View>
    );
  }

  return (
    <Animated.View style={[style, { transform: [{ translateY }, { rotate }] }]}>
      <Art size={size} color={color} accent={accent} />
    </Animated.View>
  );
}

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import GText from '../ui/GText';
import { base } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

/**
 * Circular countdown. The ring drains anticlockwise and warms from the film's
 * accent colour through gold to red as time runs out.
 */
export default function TimerRing({ progress, seconds, palette, size }) {
  const { scale } = useResponsive();
  const dimension = size || scale(58);
  const stroke = dimension * 0.11;
  const r = (dimension - stroke) / 2;
  const circumference = 2 * Math.PI * r;

  const clamped = Math.max(0, Math.min(1, progress));
  const colour = clamped > 0.5 ? palette.secondary : clamped > 0.22 ? base.gold : base.wrong;

  return (
    <View style={[styles.host, { width: dimension, height: dimension }]}>
      <Svg width={dimension} height={dimension}>
        <Circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={r}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={stroke}
          fill="rgba(0,0,0,0.16)"
        />
        <Circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={r}
          stroke={colour}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clamped)}
          // Start the sweep at 12 o'clock instead of 3.
          transform={`rotate(-90 ${dimension / 2} ${dimension / 2})`}
        />
      </Svg>
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.center}>
          <GText variant="heading" color={base.cream}>
            {seconds}
          </GText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

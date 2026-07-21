import React from 'react';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

/**
 * Original hearth-flame illustration: a small fire with a face, sitting on
 * a couple of logs. Warm-to-bright gradient from base to tip.
 */
export default function HearthFlame({ size = 72, color = '#E2762F', accent = '#FFD98E' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="flameFill" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={color} />
          <Stop offset="0.55" stopColor={color} />
          <Stop offset="1" stopColor={accent} />
        </LinearGradient>
      </Defs>

      {/* logs */}
      <Path d="M18 88 L82 88" stroke="#6B4A32" strokeWidth={9} strokeLinecap="round" />
      <Path d="M26 79 L74 79" stroke="#87603F" strokeWidth={7} strokeLinecap="round" />

      {/* flame body */}
      <Path
        d="M50 8
           C60 24 72 32 72 50
           C72 68 62 80 50 80
           C38 80 28 68 28 50
           C28 34 40 26 50 8 Z"
        fill="url(#flameFill)"
      />
      {/* inner glow */}
      <Path
        d="M50 30 C56 40 62 46 62 55 C62 66 56 72 50 72 C44 72 38 66 38 55 C38 46 44 40 50 30 Z"
        fill={accent}
        opacity={0.45}
      />

      {/* face */}
      <Ellipse cx={42} cy={50} rx={4.6} ry={5.6} fill="#2A1B10" />
      <Ellipse cx={58} cy={50} rx={4.6} ry={5.6} fill="#2A1B10" />
      <Circle cx={43.4} cy={48.4} r={1.5} fill="#FFF6E4" />
      <Circle cx={59.4} cy={48.4} r={1.5} fill="#FFF6E4" />
      <Path
        d="M40 60 Q50 70 60 60 Q50 66 40 60 Z"
        fill="#2A1B10"
      />

      {/* sparks */}
      <Circle cx={24} cy={30} r={2.6} fill={accent} opacity={0.85} />
      <Circle cx={78} cy={38} r={2} fill={accent} opacity={0.7} />
      <Circle cx={70} cy={20} r={1.6} fill={accent} opacity={0.6} />
    </Svg>
  );
}

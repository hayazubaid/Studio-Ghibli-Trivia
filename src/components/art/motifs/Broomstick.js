import React from 'react';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';

/**
 * Original broom illustration: a swept broom against a crescent moon, with a
 * trail of small stars behind it.
 */
export default function Broomstick({ size = 72, color = '#3F4A73', accent = '#D4453F' }) {
  const star = (cx, cy, r, fill, opacity = 1) => (
    <Polygon
      key={`${cx}-${cy}`}
      points={`${cx},${cy - r} ${cx + r * 0.28},${cy - r * 0.28} ${cx + r},${cy} ${cx + r * 0.28},${cy + r * 0.28} ${cx},${cy + r} ${cx - r * 0.28},${cy + r * 0.28} ${cx - r},${cy} ${cx - r * 0.28},${cy - r * 0.28}`}
      fill={fill}
      opacity={opacity}
    />
  );

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* crescent moon */}
      <Path
        d="M78 12 A22 22 0 1 0 78 56 A17 17 0 1 1 78 12 Z"
        fill="#F6E3A8"
        opacity={0.95}
      />

      {/* broom handle */}
      <Path d="M16 84 L66 40" stroke="#8A6034" strokeWidth={6} strokeLinecap="round" />
      <Path d="M16 84 L66 40" stroke="#A87A47" strokeWidth={2.6} strokeLinecap="round" />

      {/* bristles */}
      <Path d="M62 44 L92 34 L88 56 L70 56 Z" fill="#C79A5A" />
      <Path d="M64 45 L90 37" stroke="#9C7440" strokeWidth={1.6} />
      <Path d="M65 49 L90 45" stroke="#9C7440" strokeWidth={1.6} />
      <Path d="M67 53 L88 52" stroke="#9C7440" strokeWidth={1.6} />
      {/* binding */}
      <Path d="M62 41 L67 57" stroke={accent} strokeWidth={5} strokeLinecap="round" />

      {/* trailing stars */}
      {star(24, 30, 6, color)}
      {star(36, 20, 4, color, 0.75)}
      {star(12, 52, 4.4, color, 0.6)}
      <Circle cx={44} cy={34} r={2} fill={color} opacity={0.5} />
      <Circle cx={30} cy={62} r={1.8} fill={color} opacity={0.45} />
    </Svg>
  );
}

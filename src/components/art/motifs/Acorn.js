import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

/** Original acorn-and-leaf illustration. */
export default function Acorn({ size = 72, color = '#8C6239', accent = '#B5D68A' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* leaf behind */}
      <Path
        d="M74 22 C88 26 90 44 78 54 C68 62 56 58 54 48 C52 36 62 22 74 22 Z"
        fill={accent}
        opacity={0.9}
      />
      <Path d="M74 26 C68 36 64 46 58 54" stroke="#4E7A46" strokeWidth={1.8} strokeLinecap="round" fill="none" />

      {/* nut */}
      <Path
        d="M28 44 Q50 40 72 44 Q74 72 50 92 Q26 72 28 44 Z"
        fill="#D6A25F"
      />
      <Path
        d="M50 44 Q60 42 72 44 Q74 72 50 92 Z"
        fill="#C08F4E"
        opacity={0.55}
      />

      {/* cap */}
      <Path
        d="M22 44 Q50 28 78 44 Q78 50 50 50 Q22 50 22 44 Z"
        fill={color}
      />
      <Ellipse cx={50} cy={41} rx={28} ry={12} fill={color} />
      {/* cap texture */}
      <Circle cx={38} cy={38} r={2} fill="#6E4B2B" opacity={0.5} />
      <Circle cx={50} cy={35} r={2} fill="#6E4B2B" opacity={0.5} />
      <Circle cx={62} cy={38} r={2} fill="#6E4B2B" opacity={0.5} />
      <Circle cx={44} cy={44} r={1.8} fill="#6E4B2B" opacity={0.4} />
      <Circle cx={57} cy={44} r={1.8} fill="#6E4B2B" opacity={0.4} />

      {/* stalk */}
      <Path d="M50 32 L50 18" stroke={color} strokeWidth={5.5} strokeLinecap="round" />
    </Svg>
  );
}

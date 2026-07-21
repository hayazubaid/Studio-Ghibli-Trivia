import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

/**
 * Original wave illustration: a curling crest with a small red fish riding
 * the lip of it.
 */
export default function WaveCrest({ size = 72, color = '#2F8FBF', accent = '#FF7657' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* deep water */}
      <Path d="M0 74 Q22 66 44 74 Q66 82 100 72 L100 100 L0 100 Z" fill={color} opacity={0.55} />

      {/* main curling wave */}
      <Path
        d="M6 78
           C10 50 30 28 56 28
           C76 28 88 40 88 54
           C88 44 78 38 68 40
           C80 46 82 60 72 68
           C74 56 66 48 56 50
           C40 53 30 66 28 82 Z"
        fill={color}
      />

      {/* foam */}
      <Circle cx={86} cy={36} r={5} fill="#EAF7FC" opacity={0.9} />
      <Circle cx={76} cy={30} r={3.4} fill="#EAF7FC" opacity={0.8} />
      <Circle cx={66} cy={26} r={2.4} fill="#EAF7FC" opacity={0.7} />
      <Path d="M12 84 Q26 78 40 84" stroke="#EAF7FC" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.8} />

      {/* fish */}
      <Ellipse cx={48} cy={62} rx={13} ry={9.5} fill={accent} />
      <Path d="M36 62 L24 54 L26 70 Z" fill={accent} />
      <Circle cx={53} cy={59} r={2.6} fill="#2C1A16" />
      <Circle cx={54} cy={58.2} r={0.9} fill="#FFFFFF" />
      <Path d="M44 68 Q48 72 53 68" stroke="#E24E38" strokeWidth={1.6} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

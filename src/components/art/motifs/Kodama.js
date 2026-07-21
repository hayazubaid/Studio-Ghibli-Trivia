import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

/**
 * Original tree-spirit illustration — a pale head with three hollows,
 * balanced on a small body, head tilted as if listening.
 */
export default function Kodama({ size = 72, color = '#EDE9D6', accent = '#3E6B4A' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* body */}
      <Path
        d="M38 66 Q38 60 50 60 Q62 60 62 66 L64 88 Q64 94 50 94 Q36 94 36 88 Z"
        fill={color}
      />
      {/* stubby arms */}
      <Path d="M37 72 L27 78" stroke={color} strokeWidth={6} strokeLinecap="round" />
      <Path d="M63 72 L73 78" stroke={color} strokeWidth={6} strokeLinecap="round" />

      {/* head, tipped a few degrees off vertical */}
      <Ellipse cx={50} cy={38} rx={25} ry={27} fill={color} transform="rotate(-7 50 38)" />
      <Ellipse cx={50} cy={38} rx={25} ry={27} fill="rgba(0,0,0,0.05)" opacity={0.35} transform="rotate(-7 50 38)" />
      <Ellipse cx={50} cy={37} rx={23.5} ry={25.5} fill={color} transform="rotate(-7 50 38)" />

      {/* three hollows */}
      <Ellipse cx={41} cy={34} rx={5} ry={6.5} fill={accent} opacity={0.92} />
      <Ellipse cx={59} cy={32.5} rx={5} ry={6.5} fill={accent} opacity={0.92} />
      <Ellipse cx={50.5} cy={48} rx={4.4} ry={5.2} fill={accent} opacity={0.92} />

      {/* two small feet */}
      <Circle cx={43} cy={95} r={4} fill={color} />
      <Circle cx={57} cy={95} r={4} fill={color} />
    </Svg>
  );
}

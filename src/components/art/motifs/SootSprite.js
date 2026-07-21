import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Polygon } from 'react-native-svg';

/**
 * Original soot-sprite illustration: a fuzzy ball of dust hauling a star.
 * Drawn from primitives so it scales cleanly at any size.
 */
export default function SootSprite({ size = 72, color = '#2E3140', accent = '#F0B840' }) {
  // Ring of fuzz around the body, spaced evenly.
  const fuzz = Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2;
    const r = i % 2 === 0 ? 31 : 28;
    return {
      cx: 50 + Math.cos(angle) * r,
      cy: 54 + Math.sin(angle) * r,
      r: i % 2 === 0 ? 6.5 : 5,
    };
  });

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* legs */}
      <Path d="M40 80 L36 92" stroke={color} strokeWidth={3} strokeLinecap="round" />
      <Path d="M60 80 L64 92" stroke={color} strokeWidth={3} strokeLinecap="round" />

      <G>
        {fuzz.map((f, i) => (
          <Circle key={i} cx={f.cx} cy={f.cy} r={f.r} fill={color} />
        ))}
        <Circle cx={50} cy={54} r={30} fill={color} />
      </G>

      {/* arms holding the star aloft */}
      <Path d="M26 46 L14 30" stroke={color} strokeWidth={3.2} strokeLinecap="round" />
      <Path d="M74 46 L86 30" stroke={color} strokeWidth={3.2} strokeLinecap="round" />

      <Polygon
        points="50,4 54.2,15.4 66.4,15.8 56.8,23.4 60.2,35.2 50,28.2 39.8,35.2 43.2,23.4 33.6,15.8 45.8,15.4"
        fill={accent}
      />

      {/* eyes */}
      <Ellipse cx={41} cy={52} rx={8.5} ry={9.8} fill="#FFFDF6" />
      <Ellipse cx={59} cy={52} rx={8.5} ry={9.8} fill="#FFFDF6" />
      <Circle cx={42.4} cy={53} r={4.1} fill="#1A1B24" />
      <Circle cx={57.6} cy={53} r={4.1} fill="#1A1B24" />
      <Circle cx={43.8} cy={51} r={1.5} fill="#FFFFFF" />
      <Circle cx={59} cy={51} r={1.5} fill="#FFFFFF" />
    </Svg>
  );
}

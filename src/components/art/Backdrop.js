import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Ellipse, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import Motes from './Motes';
import { houseParty } from '../../theme/colors';

/**
 * The painted sky every screen sits on: a gradient wash, soft cloud banks,
 * layered hills, and drifting motes.
 *
 * `palette` decides the mood, so switching films re-colours the whole world
 * without any screen knowing how the background is built.
 */
export default function Backdrop({
  palette = houseParty,
  children,
  showHills = true,
  showClouds = true,
  moteCount = 12,
  style,
}) {
  return (
    <View style={[styles.root, style]}>
      <LinearGradient
        colors={palette.gradient}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {showClouds && (
        <Svg
          style={StyleSheet.absoluteFill}
          viewBox="0 0 100 180"
          preserveAspectRatio="xMidYMid slice"
          pointerEvents="none"
        >
          <Defs>
            <SvgGradient id="cloud" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.34} />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.06} />
            </SvgGradient>
          </Defs>
          {/* Cumulus banks, deliberately soft-edged rather than outlined. */}
          <Ellipse cx={22} cy={26} rx={26} ry={11} fill="url(#cloud)" />
          <Ellipse cx={38} cy={20} rx={18} ry={8} fill="url(#cloud)" />
          <Ellipse cx={78} cy={44} rx={24} ry={9} fill="url(#cloud)" />
          <Ellipse cx={62} cy={38} rx={14} ry={6} fill="url(#cloud)" />
          <Ellipse cx={12} cy={62} rx={20} ry={7} fill="url(#cloud)" />
        </Svg>
      )}

      {showHills && (
        <Svg
          style={styles.hills}
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          pointerEvents="none"
        >
          <Path
            d="M0 22 Q16 8 32 18 Q48 28 64 14 Q80 2 100 16 L100 40 L0 40 Z"
            fill={palette.deep}
            opacity={0.32}
          />
          <Path
            d="M0 30 Q20 18 40 27 Q58 35 74 24 Q88 15 100 26 L100 40 L0 40 Z"
            fill={palette.deep}
            opacity={0.55}
          />
        </Svg>
      )}

      {moteCount > 0 && <Motes count={moteCount} color={palette.light} opacity={0.35} />}

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  hills: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '34%',
  },
  content: { flex: 1 },
});

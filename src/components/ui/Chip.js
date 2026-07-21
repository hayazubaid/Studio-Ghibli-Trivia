import React from 'react';
import { StyleSheet, View } from 'react-native';
import PressableScale from './PressableScale';
import GText from './GText';
import { base, radius } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

/** Selectable pill, used for difficulty, round length and film filters. */
export default function Chip({ label, selected, onPress, palette, style, compact = false }) {
  const { scale } = useResponsive();
  const tint = palette?.primary || base.moss;

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.94}
      style={[
        styles.chip,
        {
          borderRadius: radius.pill,
          paddingVertical: compact ? scale(7) : scale(10),
          paddingHorizontal: compact ? scale(14) : scale(18),
          backgroundColor: selected ? tint : 'rgba(255,252,244,0.9)',
          borderColor: selected ? tint : 'rgba(42,58,66,0.14)',
        },
        style,
      ]}
      accessibilityState={{ selected: !!selected }}
    >
      <GText variant={compact ? 'caption' : 'bodySmall'} color={selected ? base.cream : base.ink}>
        {label}
      </GText>
    </PressableScale>
  );
}

/** Non-interactive counterpart, for stats and labels. */
export function StaticChip({ label, tint = base.gold, textColor = base.ink, style }) {
  const { scale } = useResponsive();
  return (
    <View
      style={[
        styles.chip,
        {
          borderRadius: radius.pill,
          paddingVertical: scale(6),
          paddingHorizontal: scale(14),
          backgroundColor: tint,
          borderColor: 'transparent',
        },
        style,
      ]}
    >
      <GText variant="caption" color={textColor}>
        {label}
      </GText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

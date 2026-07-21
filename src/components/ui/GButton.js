import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import PressableScale from './PressableScale';
import GText from './GText';
import { base, radius, elevation } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

/**
 * Primary action control.
 *
 * `variant`:
 *   solid   — gradient fill, for the one main action on a screen
 *   soft    — parchment card, for secondary choices
 *   ghost   — text only, for tertiary actions like "back"
 */
export default function GButton({
  label,
  onPress,
  variant = 'solid',
  palette,
  disabled = false,
  fullWidth = true,
  icon = null,
  size = 'md',
  style,
}) {
  const { scale } = useResponsive();

  const height = size === 'sm' ? scale(44) : scale(56);
  const paddingHorizontal = size === 'sm' ? scale(18) : scale(26);

  const tone = palette || { primary: base.moss, secondary: base.gold, deep: '#2E4A38' };
  const textVariant = size === 'sm' ? 'bodySmall' : 'heading';

  const inner = (
    <View style={styles.row}>
      {icon}
      <GText
        variant={textVariant}
        color={variant === 'solid' ? base.cream : tone.primary}
        style={icon ? { marginLeft: scale(10) } : null}
      >
        {label}
      </GText>
    </View>
  );

  if (variant === 'ghost') {
    return (
      <PressableScale onPress={onPress} disabled={disabled} style={[styles.ghost, style]}>
        <GText variant="body" color={base.cream} style={styles.ghostLabel}>
          {label}
        </GText>
      </PressableScale>
    );
  }

  if (variant === 'soft') {
    return (
      <PressableScale
        onPress={onPress}
        disabled={disabled}
        style={[
          styles.soft,
          elevation.soft,
          {
            height,
            paddingHorizontal,
            borderRadius: radius.lg,
            alignSelf: fullWidth ? 'stretch' : 'flex-start',
            opacity: disabled ? 0.45 : 1,
          },
          style,
        ]}
      >
        {inner}
      </PressableScale>
    );
  }

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      haptic="medium"
      style={[
        elevation.lifted,
        {
          borderRadius: radius.lg,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={[tone.secondary, tone.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.solid, { height, paddingHorizontal, borderRadius: radius.lg }]}
      >
        {inner}
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  solid: { alignItems: 'center', justifyContent: 'center' },
  soft: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: base.cream,
    borderWidth: 1,
    borderColor: 'rgba(42,58,66,0.08)',
  },
  ghost: { alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
  ghostLabel: { textDecorationLine: 'underline', opacity: 0.9 },
});

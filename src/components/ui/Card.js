import React from 'react';
import { StyleSheet, View } from 'react-native';
import { base, radius, elevation } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

/**
 * Paper surface. Everything readable in the app sits on one of these so text
 * never has to fight the painted background for contrast.
 */
export default function Card({ children, tone = 'cream', padded = true, style }) {
  const { scale } = useResponsive();

  const background =
    tone === 'parchment' ? base.parchment : tone === 'translucent' ? 'rgba(255,252,244,0.92)' : base.cream;

  return (
    <View
      style={[
        styles.card,
        elevation.soft,
        {
          backgroundColor: background,
          borderRadius: radius.lg,
          padding: padded ? scale(20) : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: 'rgba(42,58,66,0.07)',
  },
});

import React, { useMemo } from 'react';
import { Text } from 'react-native';
import { type as typeRamp, base } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

/**
 * The only text primitive in the app. Takes a ramp key rather than raw sizes
 * so type stays consistent and scales with the device automatically.
 */
export default function GText({
  variant = 'body',
  color = base.ink,
  align,
  style,
  children,
  ...rest
}) {
  const { font } = useResponsive();

  const resolved = useMemo(() => {
    const spec = typeRamp[variant] || typeRamp.body;
    return {
      fontFamily: spec.family,
      fontSize: font(spec.size),
      lineHeight: font(spec.lineHeight),
      letterSpacing: spec.letterSpacing,
      color,
      textAlign: align,
    };
  }, [variant, color, align, font]);

  return (
    <Text style={[resolved, style]} {...rest}>
      {children}
    </Text>
  );
}

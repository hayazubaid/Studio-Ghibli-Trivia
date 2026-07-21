import React, { useCallback, useRef } from 'react';
import { Animated, Platform, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

/**
 * Press feedback used by every tappable surface: a small spring-down on press
 * plus a light haptic tick on supported devices.
 */
export default function PressableScale({
  onPress,
  disabled,
  haptic = 'light',
  scaleTo = 0.96,
  style,
  children,
  ...rest
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = useCallback(
    (toValue) => {
      Animated.spring(scale, {
        toValue,
        useNativeDriver: true,
        speed: 40,
        bounciness: 6,
      }).start();
    },
    [scale]
  );

  const handlePress = useCallback(
    (event) => {
      if (disabled) return;
      // Haptics are a no-op on web; guard rather than let it throw.
      if (haptic && Platform.OS !== 'web') {
        const styleMap = {
          light: Haptics.ImpactFeedbackStyle.Light,
          medium: Haptics.ImpactFeedbackStyle.Medium,
          heavy: Haptics.ImpactFeedbackStyle.Heavy,
        };
        Haptics.impactAsync(styleMap[haptic] || styleMap.light).catch(() => {});
      }
      onPress?.(event);
    },
    [disabled, haptic, onPress]
  );

  return (
    <Pressable
      onPressIn={() => !disabled && animate(scaleTo)}
      onPressOut={() => animate(1)}
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      {...rest}
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>{children}</Animated.View>
    </Pressable>
  );
}

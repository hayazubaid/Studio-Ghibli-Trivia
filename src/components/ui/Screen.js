import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Backdrop from '../art/Backdrop';
import { houseParty } from '../../theme/colors';
import { spacing } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

/**
 * Standard screen shell: painted backdrop, safe-area padding, and either a
 * fixed or scrolling content area.
 *
 * Screens that must never scroll (the quiz) pass `scroll={false}` so the
 * layout stays locked while a timer is running.
 */
export default function Screen({
  palette = houseParty,
  scroll = true,
  children,
  footer,
  backdropProps,
  contentStyle,
}) {
  const insets = useSafeAreaInsets();
  const { scale, isCompact } = useResponsive();

  const padding = {
    paddingTop: insets.top + scale(isCompact ? spacing.sm : spacing.md),
    paddingBottom: insets.bottom + scale(spacing.md),
    paddingHorizontal: scale(isCompact ? spacing.md : spacing.lg),
  };

  return (
    <Backdrop palette={palette} {...backdropProps}>
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[padding, styles.scrollContent, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, padding, contentStyle]}>{children}</View>
      )}

      {footer ? (
        <View
          style={[
            styles.footer,
            {
              paddingBottom: insets.bottom + scale(spacing.sm),
              paddingHorizontal: scale(isCompact ? spacing.md : spacing.lg),
            },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </Backdrop>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  footer: { paddingTop: 8 },
});

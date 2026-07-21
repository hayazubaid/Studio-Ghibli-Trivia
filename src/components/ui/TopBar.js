import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import PressableScale from './PressableScale';
import GText from './GText';
import { base, radius } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { useNavigation } from '../../navigation/NavigationProvider';

/** Header with an optional back affordance and a right-hand slot. */
export default function TopBar({ title, subtitle, onBack, right, tint = base.cream, style }) {
  const { scale } = useResponsive();
  const { canGoBack, goBack } = useNavigation();

  const handleBack = onBack || (canGoBack ? goBack : null);

  return (
    <View style={[styles.row, { marginBottom: scale(16) }, style]}>
      {handleBack ? (
        <PressableScale
          onPress={handleBack}
          scaleTo={0.9}
          accessibilityLabel="Go back"
          style={[
            styles.backButton,
            { width: scale(42), height: scale(42), borderRadius: radius.pill },
          ]}
        >
          <Svg width={scale(20)} height={scale(20)} viewBox="0 0 24 24">
            <Path
              d="M15 5 L8 12 L15 19"
              stroke={tint}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </PressableScale>
      ) : (
        <View style={{ width: scale(42) }} />
      )}

      <View style={styles.titles}>
        {title ? (
          <GText variant="heading" color={tint} align="center" numberOfLines={1}>
            {title}
          </GText>
        ) : null}
        {subtitle ? (
          <GText variant="caption" color={tint} align="center" style={styles.subtitle}>
            {subtitle}
          </GText>
        ) : null}
      </View>

      <View style={[styles.right, { minWidth: scale(42) }]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  titles: { flex: 1, paddingHorizontal: 8 },
  subtitle: { opacity: 0.82, marginTop: 2 },
  right: { alignItems: 'flex-end' },
});

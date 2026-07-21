import React from 'react';
import { StyleSheet, View } from 'react-native';
import Screen from '../components/ui/Screen';
import TopBar from '../components/ui/TopBar';
import GText from '../components/ui/GText';
import Card from '../components/ui/Card';
import PressableScale from '../components/ui/PressableScale';
import Spirit from '../components/art/Spirit';
import { useNavigation } from '../navigation/NavigationProvider';
import { useGame } from '../game/GameProvider';
import { houseParty } from '../theme/colors';
import { base, radius } from '../theme';
import { useResponsive } from '../hooks/useResponsive';

const MODES = [
  {
    id: 'solo',
    title: 'Solo journey',
    blurb: 'Travel alone. Answer every question, chase a rank, beat your own best.',
    motif: 'broom',
  },
  {
    id: 'teams',
    title: 'Pass the lantern',
    blurb: 'Two to four teams on one device. Take turns, hand it over, settle it properly.',
    motif: 'soot',
  },
];

export default function ModeScreen() {
  const { navigate } = useNavigation();
  const { setMode } = useGame();
  const { scale } = useResponsive();

  const choose = (mode) => {
    setMode(mode);
    navigate(mode === 'solo' ? 'RoundSetup' : 'TeamSetup');
  };

  return (
    <Screen palette={houseParty}>
      <TopBar title="How are you playing?" />

      <GText variant="script" color={houseParty.secondary} align="center" style={styles.script}>
        Choose your company
      </GText>

      <View style={{ height: scale(20) }} />

      {MODES.map((mode) => (
        <PressableScale
          key={mode.id}
          onPress={() => choose(mode.id)}
          scaleTo={0.975}
          style={{ marginBottom: scale(16) }}
        >
          <Card>
            <View style={styles.row}>
              <View
                style={[
                  styles.iconWell,
                  {
                    width: scale(72),
                    height: scale(72),
                    borderRadius: radius.md,
                    backgroundColor: houseParty.light,
                  },
                ]}
              >
                <Spirit motif={mode.motif} size={scale(52)} float delay={mode.id === 'solo' ? 0 : 500} />
              </View>
              <View style={[styles.copy, { marginLeft: scale(16) }]}>
                <GText variant="heading" color={base.ink}>
                  {mode.title}
                </GText>
                <GText variant="bodySmall" color={base.inkSoft} style={{ marginTop: scale(4) }}>
                  {mode.blurb}
                </GText>
              </View>
            </View>
          </Card>
        </PressableScale>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  script: { marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconWell: { alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
});

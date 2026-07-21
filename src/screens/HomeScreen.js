import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Screen from '../components/ui/Screen';
import GText from '../components/ui/GText';
import GButton from '../components/ui/GButton';
import Card from '../components/ui/Card';
import Spirit from '../components/art/Spirit';
import { useNavigation } from '../navigation/NavigationProvider';
import { houseParty } from '../theme/colors';
import { base } from '../theme';
import { useResponsive } from '../hooks/useResponsive';
import useRecords from '../game/useRecords';
import { ALL_QUESTIONS } from '../data/questions';
import { FILMS } from '../data/films';

export default function HomeScreen() {
  const { navigate } = useNavigation();
  const { scale, isCompact } = useResponsive();
  const { records } = useRecords();

  const title = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(title, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [title]);

  return (
    <Screen palette={houseParty} scroll contentStyle={styles.content}>
      <Animated.View
        style={{
          opacity: title,
          transform: [
            { translateY: title.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) },
          ],
        }}
      >
        <View style={styles.crest}>
          <Spirit motif="kodama" size={scale(isCompact ? 54 : 66)} float delay={0} />
          <Spirit
            motif="soot"
            size={scale(isCompact ? 68 : 84)}
            float
            delay={420}
            style={{ marginHorizontal: scale(6) }}
          />
          <Spirit motif="flame" size={scale(isCompact ? 54 : 66)} float delay={840} />
        </View>

        <GText variant="display" color={base.cream} align="center" style={styles.title}>
          SPIRIT{'\n'}& SOOT
        </GText>
        <GText variant="script" color={houseParty.secondary} align="center" style={styles.script}>
          a Studio Ghibli trivia game
        </GText>
      </Animated.View>

      <View style={{ height: scale(isCompact ? 22 : 34) }} />

      <Card tone="translucent" style={{ marginBottom: scale(18) }}>
        <View style={styles.statRow}>
          <Stat label="Questions" value={ALL_QUESTIONS.length} />
          <Divider />
          <Stat label="Films" value={FILMS.length} />
          <Divider />
          <Stat label="Best" value={records.bestScore || '—'} />
        </View>
        {records.bestRank ? (
          <GText variant="caption" color={base.inkSoft} align="center" style={{ marginTop: scale(10) }}>
            Your highest title: {records.bestRank}
          </GText>
        ) : (
          <GText variant="caption" color={base.inkSoft} align="center" style={{ marginTop: scale(10) }}>
            Six films. One bathhouse. No looking back.
          </GText>
        )}
      </Card>

      <GButton
        label="Begin"
        palette={houseParty}
        onPress={() => navigate('Mode')}
        style={{ marginBottom: scale(12) }}
      />
      <GButton
        label="How to play"
        variant="soft"
        palette={houseParty}
        onPress={() => navigate('HowToPlay')}
      />
    </Screen>
  );
}

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <GText variant="title" color={base.ink} align="center">
        {value}
      </GText>
      <GText variant="label" color={base.inkFaint} align="center">
        {String(label).toUpperCase()}
      </GText>
    </View>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: { justifyContent: 'center' },
  crest: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
  title: { marginTop: 14, letterSpacing: 2 },
  script: { marginTop: 2 },
  statRow: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1 },
  divider: { width: 1, height: 30, backgroundColor: 'rgba(42,58,66,0.12)' },
});

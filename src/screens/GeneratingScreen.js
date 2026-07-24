import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Screen from '../components/ui/Screen';
import GText from '../components/ui/GText';
import GButton from '../components/ui/GButton';
import Card from '../components/ui/Card';
import Spirit from '../components/art/Spirit';
import { useNavigation } from '../navigation/NavigationProvider';
import { useGame } from '../game/GameProvider';
import { houseParty } from '../theme/colors';
import { base } from '../theme';
import { useResponsive } from '../hooks/useResponsive';

const MESSAGES = [
  'Waking the spirits…',
  'Consulting the bathhouse ledger…',
  'Brewing questions from the forest…',
];

/**
 * AI-mode loading step. Generates the round's questions from the endpoint,
 * then starts the quiz. On failure it offers a retry or a drop back to the
 * classic questions, so a slow or rate-limited model never dead-ends the game.
 */
export default function GeneratingScreen({ settings, players }) {
  const { replace, reset } = useNavigation();
  const { scale } = useResponsive();
  const { generateAiRound, startAiGame, startGame, setSource } = useGame();

  const [error, setError] = useState(null);
  const [messageIndex, setMessageIndex] = useState(0);
  const runId = useRef(0);

  const spin = useRef(new Animated.Value(0)).current;

  const needed =
    settings.questionsPerPlayer * Math.max(players ? players.length : 1, 1);

  const generate = useCallback(() => {
    const id = runId.current + 1;
    runId.current = id;
    setError(null);

    generateAiRound({
      filmIds: settings.filmIds,
      difficulty: settings.difficulty,
      count: needed,
    }).then(({ questions, reason }) => {
      // A newer attempt (or a navigation away) supersedes this one.
      if (runId.current !== id) return;

      if (questions.length > 0) {
        startAiGame({ questions, settings, players });
        replace('Quiz');
      } else {
        setError(reason || 'empty');
      }
    });
  }, [generateAiRound, startAiGame, replace, settings, players, needed]);

  useEffect(() => {
    generate();
  }, [generate]);

  // Gentle bob + rotating status line while we wait.
  useEffect(() => {
    if (error) return undefined;
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 2600,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      })
    );
    loop.start();
    const cycle = setInterval(() => setMessageIndex((i) => (i + 1) % MESSAGES.length), 2600);
    return () => {
      loop.stop();
      clearInterval(cycle);
    };
  }, [error, spin]);

  const playClassicInstead = () => {
    setSource('classic');
    startGame({ settings, players });
    replace('Quiz');
  };

  if (error) {
    const reason = String(error);
    const isRate = reason.includes('429') || reason.includes('openrouter_4');
    const noKey = reason === 'not_configured';
    const message = noKey
      ? 'This build has no OpenRouter key, so AI questions are off. Add EXPO_PUBLIC_OPENROUTER_API_KEY to .env.local and restart, or play the classic questions.'
      : isRate
      ? 'The free question generator is busy or has hit its daily limit. Try again in a bit, or play the classic questions.'
      : 'Couldn’t generate questions just now. Try again, or play the classic questions.';
    return (
      <Screen palette={houseParty} scroll={false} contentStyle={styles.center}>
        <Spirit motif="soot" size={scale(80)} />
        <GText variant="title" color={base.cream} align="center" style={{ marginTop: scale(16) }}>
          The spirits are quiet
        </GText>
        <GText
          variant="bodySmall"
          color={houseParty.light}
          align="center"
          style={{ marginTop: scale(8), opacity: 0.9 }}
        >
          {message}
        </GText>

        <View style={{ height: scale(24) }} />
        <GButton label="Try again" palette={houseParty} onPress={generate} style={{ marginBottom: scale(10) }} />
        <GButton label="Play the classic questions" variant="soft" palette={houseParty} onPress={playClassicInstead} style={{ marginBottom: scale(10) }} />
        <GButton label="Back to the start" variant="ghost" onPress={() => reset('Home')} />
      </Screen>
    );
  }

  const translateY = spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -10, 0] });

  return (
    <Screen palette={houseParty} scroll={false} contentStyle={styles.center}>
      <Animated.View style={{ transform: [{ translateY }] }}>
        <Spirit motif="flame" size={scale(96)} />
      </Animated.View>
      <GText variant="script" color={houseParty.secondary} align="center" style={{ marginTop: scale(18) }}>
        generating your quiz
      </GText>
      <GText variant="heading" color={base.cream} align="center" style={{ marginTop: scale(4) }}>
        {MESSAGES[messageIndex]}
      </GText>
      <Card tone="translucent" style={{ marginTop: scale(20) }}>
        <GText variant="caption" color={base.inkSoft} align="center">
          Fresh questions are being written for your round. This can take a few seconds.
        </GText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center', alignItems: 'center' },
});

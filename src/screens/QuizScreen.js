import React, { useCallback, useEffect } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Screen from '../components/ui/Screen';
import TopBar from '../components/ui/TopBar';
import GText from '../components/ui/GText';
import Card from '../components/ui/Card';
import { StaticChip } from '../components/ui/Chip';
import TimerRing from '../components/quiz/TimerRing';
import ProgressTrail from '../components/quiz/ProgressTrail';
import AnswerOption from '../components/quiz/AnswerOption';
import RevealPanel from '../components/quiz/RevealPanel';
import HandoffOverlay from './HandoffOverlay';
import { useGame, STATUS } from '../game/GameProvider';
import { useNavigation } from '../navigation/NavigationProvider';
import { getFilm } from '../data/films';
import { DIFFICULTY_META } from '../data/questions';
import { houseParty } from '../theme/colors';
import { base } from '../theme';
import { useResponsive } from '../hooks/useResponsive';
import useCountdown from '../hooks/useCountdown';

export default function QuizScreen() {
  const { scale, isCompact, isShortLandscape } = useResponsive();
  const { reset: resetNav, replace } = useNavigation();
  const {
    state,
    question,
    player,
    isMultiplayer,
    turnForPlayer,
    turnsPerPlayer,
    answer,
    timeout,
    next,
    beginTurn,
  } = useGame();

  const { status, settings, turnIndex, selectedIndex, lastResult, timedOut, questions } = state;

  const film = question ? getFilm(question.film) : null;
  const palette = film?.palette || houseParty;

  const handleExpire = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }
    timeout();
  }, [timeout]);

  const clock = useCountdown({
    seconds: settings.timeLimit,
    running: status === STATUS.QUESTION,
    resetKey: turnIndex,
    onExpire: handleExpire,
  });

  // The round is over — hand off to the results screen.
  useEffect(() => {
    if (status === STATUS.FINISHED) replace('Results');
  }, [status, replace]);

  const onChoose = useCallback(
    (index) => {
      if (status !== STATUS.QUESTION || !question) return;
      if (Platform.OS !== 'web') {
        const correct = index === question.answer;
        Haptics.notificationAsync(
          correct
            ? Haptics.NotificationFeedbackType.Success
            : Haptics.NotificationFeedbackType.Error
        ).catch(() => {});
      }
      answer(index, clock.secondsLeft);
    },
    [status, question, answer, clock.secondsLeft]
  );

  if (!question || status === STATUS.FINISHED) {
    return <Screen palette={palette} scroll={false} />;
  }

  const revealed = status === STATUS.REVEAL;
  const isLastQuestion = turnIndex === questions.length - 1;

  return (
    // The handoff card is a sibling of the screen so it covers the safe-area
    // padding too — no peeking at the next question around the edges.
    <View style={styles.flex}>
      <Screen palette={palette} scroll={false} backdropProps={{ moteCount: 8 }}>
        <TopBar
        title={isMultiplayer ? player?.name : 'Solo journey'}
        subtitle={`Question ${turnForPlayer} of ${turnsPerPlayer}`}
        onBack={() => resetNav('Home')}
        // Sideways there is no vertical room to spare — tighten the header so
        // all four answers clear the fold.
        style={isShortLandscape ? { marginBottom: scale(6) } : null}
        right={
          <TimerRing
            progress={clock.progress}
            seconds={revealed ? '—' : clock.displaySeconds}
            palette={palette}
            size={scale(isShortLandscape ? 42 : isCompact ? 48 : 54)}
          />
        }
      />

      <View style={{ marginBottom: scale(isShortLandscape ? 6 : 12) }}>
        <ProgressTrail current={turnIndex} total={questions.length} palette={palette} />
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/*
          Portrait stacks question over answers. A phone on its side is too
          short for that, so the two sit side by side instead — everything
          stays visible without scrolling.
        */}
        <View style={isShortLandscape ? styles.twoColumn : null}>
          <View style={isShortLandscape ? styles.column : null}>
            <Card style={{ marginBottom: isShortLandscape ? 0 : scale(14) }}>
              <View style={styles.metaRow}>
                <StaticChip
                  label={film?.title ?? ''}
                  tint={`${palette.primary}1F`}
                  textColor={palette.primary}
                />
                <StaticChip
                  label={DIFFICULTY_META[question.difficulty].label}
                  tint="rgba(42,58,66,0.07)"
                  textColor={base.inkSoft}
                  style={{ marginLeft: 8 }}
                />
                {player?.streak > 1 && !revealed ? (
                  <StaticChip
                    label={`${player.streak} streak`}
                    tint={`${palette.secondary}33`}
                    textColor={base.ink}
                    style={{ marginLeft: 8 }}
                  />
                ) : null}
              </View>

              <GText variant="question" color={base.ink} style={{ marginTop: scale(12) }}>
                {question.prompt}
              </GText>
            </Card>
          </View>

          <View style={isShortLandscape ? styles.column : null}>
            {question.options.map((option, index) => (
              <AnswerOption
                key={`${question.id}-${index}`}
                label={option}
                index={index}
                palette={palette}
                onPress={onChoose}
                disabled={revealed}
                revealed={revealed}
                isCorrect={revealed && index === question.answer}
                isChosen={selectedIndex === index}
              />
            ))}

            {revealed ? (
              <RevealPanel
                result={lastResult}
                timedOut={timedOut}
                note={question.note}
                palette={palette}
                motif={film?.motif}
                onNext={next}
                nextLabel={isLastQuestion ? 'See the results' : 'Next question'}
              />
            ) : null}
          </View>
        </View>

        <View style={{ height: scale(16) }} />
        </ScrollView>
      </Screen>

      {status === STATUS.HANDOFF ? (
        <HandoffOverlay
          player={player}
          turn={turnForPlayer}
          totalTurns={turnsPerPlayer}
          palette={palette}
          onReady={beginTurn}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  // Short-landscape only: question beside answers instead of above them.
  // `gap` rather than a margin — a margin is not subtracted from the space
  // the two flex:1 columns divide up, which pushes the row past the viewport.
  twoColumn: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  column: { flex: 1, minWidth: 0 },
});

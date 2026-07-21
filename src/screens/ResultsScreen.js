import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Screen from '../components/ui/Screen';
import GText from '../components/ui/GText';
import GButton from '../components/ui/GButton';
import Card from '../components/ui/Card';
import Spirit from '../components/art/Spirit';
import PetalFall from '../components/art/PetalFall';
import { useGame } from '../game/GameProvider';
import { useNavigation } from '../navigation/NavigationProvider';
import { breakdownByFilm, isDraw } from '../game/scoring';
import { rankFor, getSpirit } from '../data/spirits';
import { getFilm } from '../data/films';
import useRecords from '../game/useRecords';
import { houseParty } from '../theme/colors';
import { base, radius } from '../theme';
import { useResponsive } from '../hooks/useResponsive';

export default function ResultsScreen() {
  const { state, standings, isMultiplayer, startGame } = useGame();
  const { navigate, reset: resetNav } = useNavigation();
  const { scale, height } = useResponsive();
  const { submit } = useRecords();

  const winner = standings[0];
  const drawn = isMultiplayer && isDraw(state.players);

  const asked = state.settings.questionsPerPlayer;
  const accuracy = asked > 0 ? (winner?.correct ?? 0) / asked : 0;
  const rank = rankFor(accuracy);

  const allAnswers = useMemo(
    () => state.players.flatMap((p) => p.answers),
    [state.players]
  );
  const byFilm = useMemo(() => breakdownByFilm(allAnswers), [allAnswers]);

  // Record only solo runs — team scores aren't comparable to a personal best.
  const submitted = useRef(false);
  useEffect(() => {
    if (submitted.current || isMultiplayer || !winner) return;
    submitted.current = true;
    submit({
      score: winner.score,
      accuracy,
      correct: winner.correct,
      asked,
      rank: rank.title,
    });
  }, [isMultiplayer, winner, accuracy, asked, rank.title, submit]);

  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter]);

  const playAgain = () => {
    startGame({ players: state.players, settings: state.settings });
    navigate('Quiz');
  };

  const winnerSpirit = getSpirit(winner?.spirit);

  return (
    <View style={styles.flex}>
      <Screen palette={houseParty} backdropProps={{ moteCount: 6 }}>
        <Animated.View
          style={{
            opacity: enter,
            transform: [
              { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
            ],
          }}
        >
          <View style={styles.crown}>
            <Spirit motif={winnerSpirit.motif} size={scale(96)} float amplitude={8} />
          </View>

          <GText variant="script" color={houseParty.secondary} align="center">
            {drawn ? 'a perfect stalemate' : isMultiplayer ? 'the round goes to' : 'you finish as'}
          </GText>
          <GText variant="title" color={base.cream} align="center" style={{ marginTop: scale(2) }}>
            {drawn ? 'A draw' : isMultiplayer ? winner?.name : rank.title}
          </GText>
          <GText
            variant="bodySmall"
            color={houseParty.light}
            align="center"
            style={{ marginTop: scale(6), opacity: 0.9 }}
          >
            {drawn ? 'Nobody yields. Play it again.' : rank.blurb}
          </GText>
        </Animated.View>

        <View style={{ height: scale(20) }} />

        {isMultiplayer ? (
          <Card style={{ marginBottom: scale(14) }}>
            <GText variant="label" color={base.inkFaint} style={{ marginBottom: scale(10) }}>
              FINAL STANDINGS
            </GText>
            {standings.map((p, index) => {
              const spirit = getSpirit(p.spirit);
              return (
                <View
                  key={p.id}
                  style={[
                    styles.standingRow,
                    {
                      paddingVertical: scale(9),
                      borderBottomWidth: index === standings.length - 1 ? 0 : 1,
                    },
                  ]}
                >
                  <GText variant="heading" color={index === 0 ? base.gold : base.inkFaint} style={styles.place}>
                    {index + 1}
                  </GText>
                  <View style={[styles.avatarWell, { backgroundColor: `${spirit.color}18`, borderRadius: radius.sm }]}>
                    <Spirit motif={spirit.motif} size={scale(28)} />
                  </View>
                  <View style={styles.standingCopy}>
                    <GText variant="body" color={base.ink} numberOfLines={1}>
                      {p.name}
                    </GText>
                    <GText variant="caption" color={base.inkFaint}>
                      {p.correct}/{asked} correct · best streak {p.bestStreak}
                    </GText>
                  </View>
                  <GText variant="heading" color={base.ink}>
                    {p.score}
                  </GText>
                </View>
              );
            })}
          </Card>
        ) : (
          <Card style={{ marginBottom: scale(14) }}>
            <View style={styles.soloRow}>
              <SoloStat label="Score" value={winner?.score ?? 0} />
              <SoloStat label="Correct" value={`${winner?.correct ?? 0}/${asked}`} />
              <SoloStat label="Best streak" value={winner?.bestStreak ?? 0} />
            </View>
          </Card>
        )}

        {byFilm.length > 1 ? (
          <Card style={{ marginBottom: scale(14) }}>
            <GText variant="label" color={base.inkFaint} style={{ marginBottom: scale(10) }}>
              BY FILM
            </GText>
            {byFilm.map((row) => {
              const film = getFilm(row.film);
              const pct = row.asked ? row.correct / row.asked : 0;
              return (
                <View key={row.film} style={{ marginBottom: scale(10) }}>
                  <View style={styles.filmHead}>
                    <GText variant="bodySmall" color={base.ink} style={styles.flex} numberOfLines={1}>
                      {film?.title}
                    </GText>
                    <GText variant="caption" color={base.inkFaint}>
                      {row.correct}/{row.asked}
                    </GText>
                  </View>
                  <View style={[styles.meter, { borderRadius: radius.pill }]}>
                    <View
                      style={{
                        width: `${Math.round(pct * 100)}%`,
                        height: '100%',
                        borderRadius: radius.pill,
                        backgroundColor: film?.palette.primary ?? houseParty.primary,
                      }}
                    />
                  </View>
                </View>
              );
            })}
          </Card>
        ) : null}

        <GButton label="Play again" palette={houseParty} onPress={playAgain} style={{ marginBottom: scale(10) }} />
        <GButton
          label="Change the setup"
          variant="soft"
          palette={houseParty}
          onPress={() => resetNav('Mode')}
          style={{ marginBottom: scale(10) }}
        />
        <GButton label="Back to the start" variant="ghost" onPress={() => resetNav('Home')} />
      </Screen>

      {!drawn ? <PetalFall count={14} height={height} /> : null}
    </View>
  );
}

function SoloStat({ label, value }) {
  return (
    <View style={styles.flex}>
      <GText variant="title" color={base.ink} align="center">
        {value}
      </GText>
      <GText variant="label" color={base.inkFaint} align="center">
        {label.toUpperCase()}
      </GText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  crown: { alignItems: 'center' },
  soloRow: { flexDirection: 'row', alignItems: 'center' },
  standingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomColor: 'rgba(42,58,66,0.08)',
  },
  place: { width: 26 },
  avatarWell: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  standingCopy: { flex: 1, marginRight: 8 },
  filmHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  meter: {
    height: 7,
    backgroundColor: 'rgba(42,58,66,0.1)',
    overflow: 'hidden',
  },
});

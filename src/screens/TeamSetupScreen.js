import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import Screen from '../components/ui/Screen';
import TopBar from '../components/ui/TopBar';
import GText from '../components/ui/GText';
import GButton from '../components/ui/GButton';
import Card from '../components/ui/Card';
import PressableScale from '../components/ui/PressableScale';
import Spirit from '../components/art/Spirit';
import { useNavigation } from '../navigation/NavigationProvider';
import { useGame } from '../game/GameProvider';
import { SPIRITS } from '../data/spirits';
import { houseParty } from '../theme/colors';
import { base, radius, fonts } from '../theme';
import { useResponsive } from '../hooks/useResponsive';

const MIN_TEAMS = 2;
const MAX_TEAMS = 4;

const makeTeam = (index) => ({
  id: `team-${index}-${SPIRITS[index % SPIRITS.length].id}`,
  name: SPIRITS[index % SPIRITS.length].name,
  spirit: SPIRITS[index % SPIRITS.length].id,
});

export default function TeamSetupScreen() {
  const { navigate } = useNavigation();
  const { setPlayers } = useGame();
  const { scale, font } = useResponsive();

  const [teams, setTeams] = useState(() => [makeTeam(0), makeTeam(1)]);

  const rename = useCallback((id, name) => {
    setTeams((prev) => prev.map((t) => (t.id === id ? { ...t, name } : t)));
  }, []);

  /** Tapping a team's spirit cycles to the next unused one. */
  const cycleSpirit = useCallback((id) => {
    setTeams((prev) => {
      const taken = prev.filter((t) => t.id !== id).map((t) => t.spirit);
      return prev.map((t) => {
        if (t.id !== id) return t;
        const start = SPIRITS.findIndex((s) => s.id === t.spirit);
        for (let step = 1; step <= SPIRITS.length; step += 1) {
          const candidate = SPIRITS[(start + step) % SPIRITS.length];
          if (!taken.includes(candidate.id)) return { ...t, spirit: candidate.id };
        }
        return t;
      });
    });
  }, []);

  const addTeam = () =>
    setTeams((prev) => {
      if (prev.length >= MAX_TEAMS) return prev;
      const used = prev.map((t) => t.spirit);
      const free = SPIRITS.findIndex((s) => !used.includes(s.id));
      const spirit = SPIRITS[free === -1 ? prev.length % SPIRITS.length : free];
      return [...prev, { id: `team-${Date.now()}`, name: spirit.name, spirit: spirit.id }];
    });

  const removeTeam = (id) =>
    setTeams((prev) => (prev.length > MIN_TEAMS ? prev.filter((t) => t.id !== id) : prev));

  const proceed = () => {
    // Fall back to a numbered name so an empty field can't produce a blank card.
    setPlayers(teams.map((t, i) => ({ ...t, name: t.name.trim() || `Team ${i + 1}` })));
    navigate('RoundSetup');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen
        palette={houseParty}
        footer={
          <GButton label={`Play with ${teams.length} teams`} palette={houseParty} onPress={proceed} />
        }
      >
        <TopBar title="Your teams" subtitle={`${MIN_TEAMS}–${MAX_TEAMS} teams, one device`} />

        {teams.map((team, index) => {
          const spirit = SPIRITS.find((s) => s.id === team.spirit) || SPIRITS[0];
          return (
            <Card key={team.id} style={{ marginBottom: scale(12) }}>
              <View style={styles.row}>
                <PressableScale
                  onPress={() => cycleSpirit(team.id)}
                  scaleTo={0.9}
                  accessibilityLabel={`Change ${team.name} spirit`}
                  style={[
                    styles.avatar,
                    {
                      width: scale(62),
                      height: scale(62),
                      borderRadius: radius.md,
                      backgroundColor: `${spirit.color}1A`,
                      borderColor: spirit.color,
                    },
                  ]}
                >
                  <Spirit motif={spirit.motif} size={scale(44)} float delay={index * 260} />
                </PressableScale>

                <View style={[styles.field, { marginLeft: scale(14) }]}>
                  <GText variant="label" color={base.inkFaint}>
                    TEAM {index + 1}
                  </GText>
                  <TextInput
                    value={team.name}
                    onChangeText={(text) => rename(team.id, text)}
                    placeholder={`Team ${index + 1}`}
                    placeholderTextColor={base.inkFaint}
                    maxLength={18}
                    selectTextOnFocus
                    style={[
                      styles.input,
                      {
                        fontFamily: fonts.semibold,
                        fontSize: font(18),
                        color: base.ink,
                        paddingVertical: scale(4),
                      },
                    ]}
                  />
                  <GText variant="caption" color={base.inkFaint}>
                    Tap the spirit to change it
                  </GText>
                </View>

                {teams.length > MIN_TEAMS ? (
                  <PressableScale
                    onPress={() => removeTeam(team.id)}
                    scaleTo={0.88}
                    accessibilityLabel={`Remove ${team.name}`}
                    style={styles.remove}
                  >
                    <GText variant="heading" color={base.inkFaint}>
                      ×
                    </GText>
                  </PressableScale>
                ) : null}
              </View>
            </Card>
          );
        })}

        {teams.length < MAX_TEAMS ? (
          <GButton label="Add another team" variant="soft" palette={houseParty} size="sm" onPress={addTeam} />
        ) : (
          <GText variant="caption" color={base.cream} align="center" style={{ opacity: 0.8 }}>
            Four teams is the most one device can hold.
          </GText>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  field: { flex: 1 },
  input: {
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(42,58,66,0.14)',
    marginBottom: 4,
    // Browser focus rings clash with the painted look; native ignores this.
    ...Platform.select({ web: { outlineStyle: 'none' }, default: {} }),
  },
  remove: { padding: 8, marginLeft: 4 },
});

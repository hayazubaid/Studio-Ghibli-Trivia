import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Quicksand_400Regular,
  Quicksand_500Medium,
  Quicksand_600SemiBold,
  Quicksand_700Bold,
} from '@expo-google-fonts/quicksand';
import { Caveat_600SemiBold } from '@expo-google-fonts/caveat';

import { GameProvider } from './src/game/GameProvider';
import { NavigationProvider } from './src/navigation/NavigationProvider';
import { INITIAL_ROUTE } from './src/navigation/routes';
import Router from './src/navigation/Router';
import Backdrop from './src/components/art/Backdrop';
import Spirit from './src/components/art/Spirit';
import { houseParty } from './src/theme/colors';
import { MAX_PHONE_WIDTH } from './src/hooks/useResponsive';

export default function App() {
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_500Medium,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
    Caveat_600SemiBold,
  });

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <PhoneFrame>{fontsLoaded ? <Game /> : <Loading />}</PhoneFrame>
    </SafeAreaProvider>
  );
}

function Game() {
  return (
    <GameProvider>
      <NavigationProvider initialRoute={INITIAL_ROUTE}>
        <Router />
      </NavigationProvider>
    </GameProvider>
  );
}

/** Shown while the typefaces load — deliberately wordless. */
function Loading() {
  return (
    <Backdrop palette={houseParty} moteCount={8}>
      <View style={styles.loading}>
        <Spirit motif="soot" size={92} float />
      </View>
    </Backdrop>
  );
}

/**
 * On phones this is a plain full-bleed container. In a desktop browser it
 * boxes the app into a handset-width column so `expo start --web` shows the
 * real mobile layout rather than a stretched one.
 */
function PhoneFrame({ children }) {
  if (Platform.OS !== 'web') return <View style={styles.flex}>{children}</View>;

  return (
    <View style={styles.webPage}>
      <View style={styles.webPhone}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  webPage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#161E2E',
  },
  webPhone: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_PHONE_WIDTH,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: '#243B33',
  },
});

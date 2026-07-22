import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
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
import { CONTENT_MAX_WIDTH, isDesktopViewport } from './src/hooks/useResponsive';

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
      <Frame>{fontsLoaded ? <Game /> : <Loading />}</Frame>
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
 * Full-bleed on anything phone-sized — every handset width and both
 * orientations fill the viewport with no letterboxing.
 *
 * On a wide viewport the content is centred in a readable column instead of
 * being stretched across the whole window. Decided by width, not platform, so
 * a browser and a tablet of the same size agree.
 */
function Frame({ children }) {
  const { width, height } = useWindowDimensions();

  if (!isDesktopViewport(width, height)) return <View style={styles.flex}>{children}</View>;

  return (
    <View style={styles.widePage}>
      <View style={styles.wideColumn}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  widePage: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#161E2E',
  },
  wideColumn: {
    flex: 1,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: '#243B33',
  },
});

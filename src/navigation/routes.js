import HomeScreen from '../screens/HomeScreen';
import ModeScreen from '../screens/ModeScreen';
import TeamSetupScreen from '../screens/TeamSetupScreen';
import RoundSetupScreen from '../screens/RoundSetupScreen';
import GeneratingScreen from '../screens/GeneratingScreen';
import QuizScreen from '../screens/QuizScreen';
import ResultsScreen from '../screens/ResultsScreen';
import HowToPlayScreen from '../screens/HowToPlayScreen';

/**
 * Route table. Adding a screen means adding one entry here and navigating to
 * its key — nothing else in the app needs to change.
 */
export const ROUTES = {
  Home: HomeScreen,
  Mode: ModeScreen,
  TeamSetup: TeamSetupScreen,
  RoundSetup: RoundSetupScreen,
  Generating: GeneratingScreen,
  Quiz: QuizScreen,
  Results: ResultsScreen,
  HowToPlay: HowToPlayScreen,
};

export const INITIAL_ROUTE = 'Home';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import {
  gameReducer,
  initialState,
  currentQuestion,
  currentPlayer,
  playerIndexForTurn,
  STATUS,
} from './gameReducer';
import { rankPlayers } from './scoring';
import { availableCount } from '../data/questions';
import { loadApiQuestions } from '../data/ghibliApi';
import { loadAiQuestions } from '../data/aiQuestions';

const GameContext = createContext(null);

/**
 * Single source of truth for a round in progress. Screens dispatch intent
 * ("answer this", "next question") and never mutate score or turn order
 * themselves.
 */
export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Classic mode's live extras: release-year questions from the Ghibli
  // metadata API, fetched once at startup. Empty if the fetch fails — the game
  // still runs on the 120 built-in questions.
  const [ghibliQuestions, setGhibliQuestions] = useState([]);
  const ghibliRef = useRef(ghibliQuestions);
  ghibliRef.current = ghibliQuestions;

  useEffect(() => {
    let cancelled = false;
    loadApiQuestions().then((q) => !cancelled && setGhibliQuestions(q));
    return () => {
      cancelled = true;
    };
  }, []);

  const actions = useMemo(
    () => ({
      setMode: (mode) => dispatch({ type: 'SET_MODE', mode }),
      setSource: (source) => dispatch({ type: 'SET_SOURCE', source }),
      updateSettings: (settings) => dispatch({ type: 'UPDATE_SETTINGS', settings }),
      setPlayers: (players) => dispatch({ type: 'SET_PLAYERS', players }),
      // Classic round — built synchronously from the local bank + Ghibli extras.
      startGame: (payload = {}) =>
        dispatch({
          type: 'START_GAME',
          source: 'classic',
          extraQuestions: ghibliRef.current,
          ...payload,
        }),
      // AI round — the caller has already fetched the generated questions.
      startAiGame: ({ questions, ...payload }) =>
        dispatch({ type: 'START_GAME', source: 'ai', extraQuestions: questions, ...payload }),
      beginTurn: () => dispatch({ type: 'BEGIN_TURN' }),
      answer: (index, secondsLeft) => dispatch({ type: 'ANSWER', index, secondsLeft }),
      timeout: () => dispatch({ type: 'ANSWER', index: null, secondsLeft: 0 }),
      next: () => dispatch({ type: 'NEXT' }),
      quit: () => dispatch({ type: 'QUIT' }),
      reset: () => dispatch({ type: 'RESET' }),
      // Generate a round's worth of AI questions on demand.
      generateAiRound: (opts) => loadAiQuestions(opts),
    }),
    []
  );

  // Classic-mode availability, for the setup screen's "enough questions?"
  // guard. AI mode generates exactly what it needs, so it isn't bounded here.
  const countAvailable = useCallback(
    (filters) => availableCount({ ...filters, source: 'classic', extraQuestions: ghibliQuestions }),
    [ghibliQuestions]
  );

  const derived = useMemo(() => {
    const question = currentQuestion(state);
    const player = currentPlayer(state);
    const playerCount = state.players.length;

    return {
      question,
      player,
      playerIndex: playerIndexForTurn(state.turnIndex, playerCount),
      isMultiplayer: playerCount > 1,
      // Turn N of M for the player whose turn it is, not of the whole round.
      turnForPlayer: playerCount > 0 ? Math.floor(state.turnIndex / playerCount) + 1 : 1,
      turnsPerPlayer: state.settings.questionsPerPlayer,
      progress: state.questions.length ? state.turnIndex / state.questions.length : 0,
      standings: rankPlayers(state.players),
    };
  }, [state]);

  const value = useMemo(
    () => ({
      state,
      questionSource: state.questionSource,
      countAvailable,
      ...derived,
      ...actions,
    }),
    [state, countAvailable, derived, actions]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside a GameProvider');
  return ctx;
}

export { STATUS };

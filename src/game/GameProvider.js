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

const GameContext = createContext(null);

/**
 * Single source of truth for a round in progress. Screens dispatch intent
 * ("answer this", "next question") and never mutate score or turn order
 * themselves.
 */
export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Release-year questions fetched from the Ghibli API. Starts empty and stays
  // empty if the fetch fails, so the game always works on the built-in bank.
  const [apiQuestions, setApiQuestions] = useState([]);
  // A ref lets startGame read the latest value without being re-created.
  const apiQuestionsRef = useRef(apiQuestions);
  apiQuestionsRef.current = apiQuestions;

  useEffect(() => {
    let cancelled = false;
    loadApiQuestions().then((questions) => {
      if (!cancelled) setApiQuestions(questions);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const actions = useMemo(
    () => ({
      setMode: (mode) => dispatch({ type: 'SET_MODE', mode }),
      updateSettings: (settings) => dispatch({ type: 'UPDATE_SETTINGS', settings }),
      setPlayers: (players) => dispatch({ type: 'SET_PLAYERS', players }),
      startGame: (payload = {}) =>
        dispatch({ type: 'START_GAME', extraQuestions: apiQuestionsRef.current, ...payload }),
      beginTurn: () => dispatch({ type: 'BEGIN_TURN' }),
      answer: (index, secondsLeft) => dispatch({ type: 'ANSWER', index, secondsLeft }),
      timeout: () => dispatch({ type: 'ANSWER', index: null, secondsLeft: 0 }),
      next: () => dispatch({ type: 'NEXT' }),
      quit: () => dispatch({ type: 'QUIT' }),
      reset: () => dispatch({ type: 'RESET' }),
    }),
    []
  );

  // Available-question count that includes the API questions, for the setup
  // screen's live totals and its "enough questions?" guard.
  const countAvailable = useCallback(
    (filters) => availableCount({ ...filters, extraQuestions: apiQuestions }),
    [apiQuestions]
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
    () => ({ state, apiQuestions, countAvailable, ...derived, ...actions }),
    [state, apiQuestions, countAvailable, derived, actions]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside a GameProvider');
  return ctx;
}

export { STATUS };

import { buildRound } from '../data/questions';
import { scoreAnswer } from './scoring';

/** Screens read `status` to decide what to render inside the quiz flow. */
export const STATUS = {
  SETUP: 'setup',
  HANDOFF: 'handoff', // pass-the-device card between team turns
  QUESTION: 'question',
  REVEAL: 'reveal',
  FINISHED: 'finished',
};

export const DEFAULT_SETTINGS = {
  filmIds: [], // empty === every film
  difficulty: 'mixed',
  questionsPerPlayer: 8,
  timeLimit: 20,
};

export const initialState = {
  status: STATUS.SETUP,
  mode: 'solo',
  // 'classic' plays the built-in questions; 'ai' generates a round on the fly.
  questionSource: 'classic',
  settings: DEFAULT_SETTINGS,
  players: [],
  questions: [],
  turnIndex: 0,
  selectedIndex: null,
  lastResult: null,
  timedOut: false,
};

const makePlayer = ({ id, name, spirit }) => ({
  id,
  name,
  spirit,
  score: 0,
  correct: 0,
  streak: 0,
  bestStreak: 0,
  answers: [],
});

/** Questions are dealt round-robin, so turn N belongs to player N mod count. */
export const playerIndexForTurn = (turnIndex, playerCount) =>
  playerCount > 0 ? turnIndex % playerCount : 0;

export const currentQuestion = (state) => state.questions[state.turnIndex] || null;

export const currentPlayer = (state) =>
  state.players[playerIndexForTurn(state.turnIndex, state.players.length)] || null;

export function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_MODE':
      // Choosing solo must clear any teams left over from a previous round,
      // or the next game silently starts as pass-and-play again.
      return {
        ...state,
        mode: action.mode,
        players: action.mode === 'solo' ? [] : state.players,
      };

    case 'SET_SOURCE':
      return { ...state, questionSource: action.source };

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.settings } };

    case 'SET_PLAYERS':
      return { ...state, players: action.players.map(makePlayer) };

    case 'START_GAME': {
      const players = (action.players || state.players).map(makePlayer);
      const settings = { ...state.settings, ...(action.settings || {}) };
      const questions = buildRound({
        filmIds: settings.filmIds,
        difficulty: settings.difficulty,
        count: settings.questionsPerPlayer * Math.max(players.length, 1),
        // Live/generated questions, injected by the provider. Empty if a fetch
        // hasn't landed or failed.
        extraQuestions: action.extraQuestions || [],
        // 'classic' or 'ai' — decides which pool the round is drawn from.
        source: action.source || state.questionSource,
      });

      return {
        ...state,
        settings,
        players,
        questions,
        turnIndex: 0,
        selectedIndex: null,
        lastResult: null,
        timedOut: false,
        // Solo players start straight into the question; teams see who is up.
        status: players.length > 1 ? STATUS.HANDOFF : STATUS.QUESTION,
      };
    }

    case 'BEGIN_TURN':
      return { ...state, status: STATUS.QUESTION, selectedIndex: null, timedOut: false };

    case 'ANSWER': {
      if (state.status !== STATUS.QUESTION) return state;

      const question = currentQuestion(state);
      if (!question) return state;

      const timedOut = action.index === null;
      const isCorrect = !timedOut && action.index === question.answer;
      const playerIdx = playerIndexForTurn(state.turnIndex, state.players.length);
      const player = state.players[playerIdx];

      const result = scoreAnswer({
        question,
        isCorrect,
        secondsLeft: action.secondsLeft ?? 0,
        timeLimit: state.settings.timeLimit,
        streakBefore: player.streak,
      });

      const streak = isCorrect ? player.streak + 1 : 0;

      const updatedPlayer = {
        ...player,
        score: player.score + result.total,
        correct: player.correct + (isCorrect ? 1 : 0),
        streak,
        bestStreak: Math.max(player.bestStreak, streak),
        answers: [
          ...player.answers,
          {
            questionId: question.id,
            film: question.film,
            difficulty: question.difficulty,
            isCorrect,
            timedOut,
            points: result.total,
          },
        ],
      };

      const players = [...state.players];
      players[playerIdx] = updatedPlayer;

      return {
        ...state,
        players,
        status: STATUS.REVEAL,
        selectedIndex: action.index,
        timedOut,
        lastResult: { ...result, isCorrect, streak, correctIndex: question.answer },
      };
    }

    case 'NEXT': {
      // Only a revealed question can be advanced past. Without this, a stray
      // second tap landing where the "Next" button just appeared could skip
      // a question outright.
      if (state.status !== STATUS.REVEAL) return state;

      const nextTurn = state.turnIndex + 1;

      if (nextTurn >= state.questions.length) {
        return { ...state, status: STATUS.FINISHED, selectedIndex: null, lastResult: null };
      }

      const multiplayer = state.players.length > 1;
      const changesHands =
        multiplayer &&
        playerIndexForTurn(nextTurn, state.players.length) !==
          playerIndexForTurn(state.turnIndex, state.players.length);

      return {
        ...state,
        turnIndex: nextTurn,
        selectedIndex: null,
        lastResult: null,
        timedOut: false,
        status: changesHands ? STATUS.HANDOFF : STATUS.QUESTION,
      };
    }

    case 'QUIT':
      return { ...state, status: STATUS.SETUP, questions: [], turnIndex: 0 };

    case 'RESET':
      return {
        ...initialState,
        settings: state.settings,
        mode: state.mode,
        questionSource: state.questionSource,
      };

    default:
      return state;
  }
}

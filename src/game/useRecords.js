import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@ghibli-trivia/records-v1';

const EMPTY = {
  gamesPlayed: 0,
  bestScore: 0,
  bestAccuracy: 0,
  bestRank: null,
  totalCorrect: 0,
  totalAsked: 0,
};

/**
 * Local record book. Storage failures are swallowed deliberately — a missing
 * high score should never stop someone playing.
 */
export default function useRecords() {
  const [records, setRecords] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (cancelled) return;
        if (raw) setRecords({ ...EMPTY, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const submit = useCallback((run) => {
    setRecords((prev) => {
      const next = {
        gamesPlayed: prev.gamesPlayed + 1,
        bestScore: Math.max(prev.bestScore, run.score),
        bestAccuracy: Math.max(prev.bestAccuracy, run.accuracy),
        bestRank: run.score >= prev.bestScore ? run.rank : prev.bestRank,
        totalCorrect: prev.totalCorrect + run.correct,
        totalAsked: prev.totalAsked + run.asked,
      };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setRecords(EMPTY);
    AsyncStorage.removeItem(KEY).catch(() => {});
  }, []);

  return { records, loaded, submit, clear };
}

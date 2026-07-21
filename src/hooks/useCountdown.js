import { useEffect, useRef, useState } from 'react';

const TICK_MS = 100;

/**
 * Deadline-based countdown.
 *
 * Tracking an absolute end time rather than decrementing a counter keeps the
 * clock honest if the JS thread stalls (a slow render, an app backgrounded
 * mid-question).
 *
 * @param {number}   seconds   Length of the countdown.
 * @param {boolean}  running   Pause/resume without losing remaining time.
 * @param {*}        resetKey  Change this to restart the clock — the quiz
 *                             passes the turn index, so every question
 *                             begins at full time.
 * @param {Function} onExpire  Fired once, when the clock reaches zero.
 */
export default function useCountdown({ seconds, running, resetKey, onExpire }) {
  const [msLeft, setMsLeft] = useState(seconds * 1000);

  const deadlineRef = useRef(null);
  const remainingRef = useRef(seconds * 1000);
  const firedRef = useRef(false);
  const onExpireRef = useRef(onExpire);

  // Keep the callback fresh without restarting the interval each render.
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  // Declared before the ticking effect so a reset always lands first when
  // the turn and the running flag change in the same commit.
  useEffect(() => {
    firedRef.current = false;
    deadlineRef.current = null;
    remainingRef.current = seconds * 1000;
    setMsLeft(seconds * 1000);
  }, [resetKey, seconds]);

  useEffect(() => {
    if (!running) {
      // Bank the time left so resuming continues from here.
      if (deadlineRef.current !== null) {
        remainingRef.current = Math.max(0, deadlineRef.current - Date.now());
        deadlineRef.current = null;
      }
      return undefined;
    }

    deadlineRef.current = Date.now() + remainingRef.current;

    const id = setInterval(() => {
      const left = Math.max(0, deadlineRef.current - Date.now());
      setMsLeft(left);

      if (left <= 0 && !firedRef.current) {
        firedRef.current = true;
        clearInterval(id);
        onExpireRef.current?.();
      }
    }, TICK_MS);

    return () => clearInterval(id);
  }, [running, resetKey]);

  return {
    msLeft,
    secondsLeft: msLeft / 1000,
    displaySeconds: Math.ceil(msLeft / 1000),
    /** 1 at full time, 0 at expiry — drives the ring and its colour shift. */
    progress: seconds > 0 ? msLeft / (seconds * 1000) : 0,
  };
}

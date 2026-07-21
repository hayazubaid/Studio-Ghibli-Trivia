import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { BackHandler, Platform } from 'react-native';

const NavigationContext = createContext(null);

/**
 * A deliberately small stack navigator.
 *
 * The game is a linear flow of six screens, so pulling in a full navigation
 * library would cost more in setup than it returns. Screens are registered in
 * navigation/routes.js; this holds the stack and the transition intent.
 */
export function NavigationProvider({ initialRoute = 'Home', children }) {
  const [stack, setStack] = useState([{ name: initialRoute, params: {} }]);
  const [direction, setDirection] = useState('forward');

  const navigate = useCallback((name, params = {}) => {
    setDirection('forward');
    setStack((prev) => [...prev, { name, params }]);
  }, []);

  const replace = useCallback((name, params = {}) => {
    setDirection('forward');
    setStack((prev) => [...prev.slice(0, -1), { name, params }]);
  }, []);

  const goBack = useCallback(() => {
    setDirection('back');
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  /** Clears history — used when a round ends and we return to the menu. */
  const reset = useCallback((name, params = {}) => {
    setDirection('back');
    setStack([{ name, params }]);
  }, []);

  const current = stack[stack.length - 1];

  // Android hardware back should walk the stack rather than close the app.
  React.useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack.length, goBack]);

  const value = useMemo(
    () => ({
      current,
      stack,
      direction,
      canGoBack: stack.length > 1,
      navigate,
      replace,
      goBack,
      reset,
    }),
    [current, stack, direction, navigate, replace, goBack, reset]
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNavigation must be used inside a NavigationProvider');
  return ctx;
}

export * from './colors';
export * from './typography';

/** 8pt spacing rhythm. Values are unscaled — pass through `scale()` to use. */
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 44,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
};

/**
 * Soft, warm elevation — Ghibli backgrounds are painted, so shadows stay
 * diffuse and low-contrast rather than crisp material drops.
 */
export const elevation = {
  soft: {
    shadowColor: '#2A3A42',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  lifted: {
    shadowColor: '#2A3A42',
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 9,
  },
};

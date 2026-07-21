import { useMemo } from 'react';
import { PixelRatio, Platform, useWindowDimensions } from 'react-native';

/**
 * Design baseline: a 390 x 844 handset (iPhone 14 / Pixel 7 class).
 * Everything is authored at that size and scaled from there.
 */
export const BASE_WIDTH = 390;
export const BASE_HEIGHT = 844;

/**
 * On the web the app is boxed into a handset-sized column so a desktop
 * browser shows the real phone layout instead of a stretched one.
 */
export const MAX_PHONE_WIDTH = 440;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Layout + type scaling that stays sane across the whole phone range,
 * from a 4.7" SE to a 6.9" Pro Max to a tablet in portrait.
 */
export function useResponsive() {
  const window = useWindowDimensions();

  return useMemo(() => {
    const width = Platform.OS === 'web' ? Math.min(window.width, MAX_PHONE_WIDTH) : window.width;
    const height = window.height;

    // Widths scale nearly 1:1; heights are only allowed to shrink, so tall
    // phones get breathing room instead of oversized cards.
    const widthRatio = clamp(width / BASE_WIDTH, 0.82, 1.3);
    const heightRatio = clamp(height / BASE_HEIGHT, 0.78, 1.15);

    // Type scales more gently than layout so text never balloons on tablets.
    const typeRatio = clamp(1 + (widthRatio - 1) * 0.62, 0.86, 1.18);

    const scale = (n) => Math.round(n * widthRatio * 100) / 100;
    const vScale = (n) => Math.round(n * heightRatio * 100) / 100;
    const font = (n) => {
      const next = n * typeRatio;
      // Round to the device pixel grid to avoid blurry glyph edges.
      return Math.round(PixelRatio.roundToNearestPixel(next) * 100) / 100;
    };

    return {
      width,
      height,
      scale,
      vScale,
      font,
      /** Small phones (SE, older Androids) need tighter padding. */
      isCompact: height < 700 || width < 360,
      isTall: height / width > 2,
      isTablet: window.width >= 700,
    };
  }, [window.width, window.height]);
}

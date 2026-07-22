import { useMemo } from 'react';
import { PixelRatio, useWindowDimensions } from 'react-native';

/**
 * Design baseline: a 390 x 844 handset (iPhone 14 / Pixel 7 class).
 * Everything is authored at that size and scaled from there.
 */
export const BASE_WIDTH = 390;
export const BASE_HEIGHT = 844;

/**
 * A viewport must clear BOTH of these to get the centred desktop column.
 * Everything else is full-bleed, filling the screen edge to edge.
 *
 * The height test is what keeps a phone in landscape (844x390, 956x440) on the
 * phone layout — it is wide enough to pass the width test but is still a
 * handset, and boxing it leaves an odd strip of backdrop down each side.
 * A real desktop window or a tablet in landscape clears both.
 *
 * Keyed off viewport size rather than platform, so a browser and a device of
 * the same dimensions always agree.
 */
export const DESKTOP_BREAKPOINT = 768;
export const DESKTOP_MIN_HEIGHT = 600;
export const CONTENT_MAX_WIDTH = 720;

/** Single source of truth for the layout mode. */
export const isDesktopViewport = (width, height) =>
  width >= DESKTOP_BREAKPOINT && height >= DESKTOP_MIN_HEIGHT;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Layout + type scaling that stays sane from a 320pt phone upward.
 */
export function useResponsive() {
  const window = useWindowDimensions();

  return useMemo(() => {
    const isDesktop = isDesktopViewport(window.width, window.height);

    // Wide viewports scale against the content column, not the whole window,
    // so cards and type never balloon to fill a 1440px browser.
    const width = isDesktop ? Math.min(window.width, CONTENT_MAX_WIDTH) : window.width;
    const height = window.height;

    const isShortLandscape = window.height < 520 && window.width > window.height;

    // Widths scale nearly 1:1; heights are only allowed to shrink, so tall
    // phones get breathing room instead of oversized cards.
    const heightRatio = clamp(height / BASE_HEIGHT, 0.78, 1.15);
    const rawWidthRatio = clamp(width / BASE_WIDTH, 0.82, 1.3);

    // A handset on its side is wide but very short, so scaling on width alone
    // inflates every padding by up to 30% on the one axis with no room to
    // spare. Let the limiting dimension govern instead.
    const widthRatio = isShortLandscape ? Math.min(rawWidthRatio, heightRatio) : rawWidthRatio;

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
      isDesktop,
      /**
       * A handset turned on its side. Too short to stack a question above four
       * answers, but wide enough to place them beside each other instead.
       */
      isShortLandscape,
      /** Small phones (SE, older Androids) need tighter padding. */
      isCompact: height < 700 || width < 360,
      isTall: height / width > 2,
      isTablet: window.width >= 700,
    };
  }, [window.width, window.height]);
}

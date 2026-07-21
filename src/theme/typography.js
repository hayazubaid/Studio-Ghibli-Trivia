/**
 * Font families are registered in App.js via expo-font. Anything that renders
 * text should pull from here so weights stay consistent across screens.
 */

export const fonts = {
  regular: 'Quicksand_400Regular',
  medium: 'Quicksand_500Medium',
  semibold: 'Quicksand_600SemiBold',
  bold: 'Quicksand_700Bold',
  hand: 'Caveat_600SemiBold', // storyboard-margin handwriting
};

/**
 * Type ramp expressed in unscaled points. Screens run these through
 * `scale()` from useResponsive so a 5.4" phone and a 6.9" phone both feel
 * proportionate rather than merely bigger.
 */
export const type = {
  display: { family: fonts.bold, size: 40, lineHeight: 46, letterSpacing: 0.5 },
  title: { family: fonts.bold, size: 28, lineHeight: 34, letterSpacing: 0.3 },
  heading: { family: fonts.semibold, size: 21, lineHeight: 27 },
  question: { family: fonts.semibold, size: 20, lineHeight: 28 },
  body: { family: fonts.medium, size: 16, lineHeight: 23 },
  bodySmall: { family: fonts.medium, size: 14, lineHeight: 20 },
  label: { family: fonts.bold, size: 12, lineHeight: 16, letterSpacing: 1.2 },
  caption: { family: fonts.regular, size: 12, lineHeight: 17 },
  script: { family: fonts.hand, size: 22, lineHeight: 26 },
  scriptLarge: { family: fonts.hand, size: 30, lineHeight: 34 },
};

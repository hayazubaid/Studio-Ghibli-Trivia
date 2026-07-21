/**
 * Colour language for the app.
 *
 * `base` is the shared parchment-and-ink foundation every screen sits on.
 * `filmPalettes` gives each film its own mood, pulled from the light and
 * landscape of that film rather than from any single frame.
 */

export const base = {
  parchment: '#FBF3E4',
  parchmentDeep: '#F2E4CB',
  ink: '#2A3A42',
  inkSoft: '#5A6B72',
  inkFaint: '#8C9AA0',
  cream: '#FFFCF4',
  gold: '#E0A93B',
  goldSoft: '#F5D89A',
  moss: '#7BA05B',
  sky: '#8FC6E8',
  dusk: '#3B4A6B',
  night: '#1B2438',
  ember: '#E2643C',
  blush: '#E9A6A0',
  white: '#FFFFFF',
  shadow: 'rgba(42, 58, 66, 0.18)',
  correct: '#5C9E5B',
  correctSoft: '#DDEED9',
  wrong: '#C05C4E',
  wrongSoft: '#F6DED9',
};

/**
 * Every palette exposes the same keys so components can theme themselves
 * without knowing which film is active.
 */
export const filmPalettes = {
  'spirited-away': {
    name: 'Spirited Away',
    primary: '#C43F2E', // bathhouse lacquer red
    secondary: '#F0B840', // lantern gold
    accent: '#2E3F66', // river-at-dusk indigo
    deep: '#141B2E',
    light: '#FDEBD2',
    gradient: ['#2E3F66', '#5B4A73', '#C43F2E'],
    onGradient: '#FFF3DC',
  },
  'princess-mononoke': {
    name: 'Princess Mononoke',
    primary: '#3E6B4A', // deep cedar green
    secondary: '#A8C08A', // moss light
    accent: '#B33A2E', // demon-blood red
    deep: '#1E3227',
    light: '#EDE9D6',
    gradient: ['#1E3227', '#3E6B4A', '#8CA870'],
    onGradient: '#F1F4E6',
  },
  'my-neighbor-totoro': {
    name: 'My Neighbor Totoro',
    primary: '#4E9AC9', // summer sky
    secondary: '#8CBF5A', // rice-field green
    accent: '#9A7247', // acorn brown
    deep: '#2F5C7A',
    light: '#FFF8E3',
    gradient: ['#4E9AC9', '#87C0DC', '#C9E3B8'],
    onGradient: '#12303F',
  },
  ponyo: {
    name: 'Ponyo',
    primary: '#2F8FBF', // ocean
    secondary: '#FF7657', // Ponyo red
    accent: '#FFC94D', // sun on water
    deep: '#14567A',
    light: '#E7F6FB',
    gradient: ['#14567A', '#2F8FBF', '#7ECBE0'],
    onGradient: '#FFF6E8',
  },
  'kikis-delivery-service': {
    name: "Kiki's Delivery Service",
    primary: '#2B3557', // Kiki's dress navy
    secondary: '#D4453F', // hair-bow red
    accent: '#E8B96B', // bakery crust
    deep: '#1A2138',
    light: '#FCEFD8',
    gradient: ['#1A2138', '#2B3557', '#5E6E96'],
    onGradient: '#FDF0DB',
  },
  'howls-moving-castle': {
    name: "Howl's Moving Castle",
    primary: '#6FA8CE', // meadow sky
    secondary: '#F2913C', // Calcifer
    accent: '#A99CD1', // Howl's lilac
    deep: '#3C5C7C',
    light: '#F3F0FA',
    gradient: ['#3C5C7C', '#6FA8CE', '#B6D3A6'],
    onGradient: '#FFF7EA',
  },
};

/** Palette used on menus and anywhere no single film is in focus. */
export const houseParty = {
  name: 'Ghibli',
  primary: '#3E6B4A',
  secondary: '#E0A93B',
  accent: '#4E9AC9',
  deep: '#22333B',
  light: '#FFF8E7',
  gradient: ['#243B33', '#3E6B4A', '#87A96B'],
  onGradient: '#FFF8E7',
};

export const getPalette = (filmId) => filmPalettes[filmId] || houseParty;

import { filmPalettes } from '../theme/colors';

/**
 * The six films the question bank draws from. `motif` selects which piece of
 * original spirit art represents the film across the UI.
 */
export const FILMS = [
  {
    id: 'spirited-away',
    title: 'Spirited Away',
    japaneseTitle: '千と千尋の神隠し',
    year: 2001,
    director: 'Hayao Miyazaki',
    motif: 'soot',
    tagline: 'A bathhouse for tired gods.',
    palette: filmPalettes['spirited-away'],
  },
  {
    id: 'princess-mononoke',
    title: 'Princess Mononoke',
    japaneseTitle: 'もののけ姫',
    year: 1997,
    director: 'Hayao Miyazaki',
    motif: 'kodama',
    tagline: 'Iron against the old forest.',
    palette: filmPalettes['princess-mononoke'],
  },
  {
    id: 'my-neighbor-totoro',
    title: 'My Neighbor Totoro',
    japaneseTitle: 'となりのトトロ',
    year: 1988,
    director: 'Hayao Miyazaki',
    motif: 'acorn',
    tagline: 'Something enormous is sleeping in the camphor tree.',
    palette: filmPalettes['my-neighbor-totoro'],
  },
  {
    id: 'ponyo',
    title: 'Ponyo',
    japaneseTitle: '崖の上のポニョ',
    year: 2008,
    director: 'Hayao Miyazaki',
    motif: 'wave',
    tagline: 'A goldfish who wanted legs and ham.',
    palette: filmPalettes.ponyo,
  },
  {
    id: 'kikis-delivery-service',
    title: "Kiki's Delivery Service",
    japaneseTitle: '魔女の宅急便',
    year: 1989,
    director: 'Hayao Miyazaki',
    motif: 'broom',
    tagline: 'Thirteen, airborne, and open for business.',
    palette: filmPalettes['kikis-delivery-service'],
  },
  {
    id: 'howls-moving-castle',
    title: "Howl's Moving Castle",
    japaneseTitle: 'ハウルの動く城',
    year: 2004,
    director: 'Hayao Miyazaki',
    motif: 'flame',
    tagline: 'A heart traded for a fire.',
    palette: filmPalettes['howls-moving-castle'],
  },
];

export const FILM_IDS = FILMS.map((f) => f.id);

export const FILM_MAP = FILMS.reduce((acc, film) => {
  acc[film.id] = film;
  return acc;
}, {});

export const getFilm = (id) => FILM_MAP[id];

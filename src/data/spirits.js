/**
 * Team identities. Each maps to a piece of original spirit art in
 * components/art, so a team's colour and icon travel together everywhere.
 */
export const SPIRITS = [
  { id: 'soot', name: 'Soot Sprites', motif: 'soot', color: '#3A3F55', accent: '#F0B840' },
  { id: 'kodama', name: 'Kodama', motif: 'kodama', color: '#5E8A6A', accent: '#EDE9D6' },
  { id: 'flame', name: 'Hearth Flame', motif: 'flame', color: '#E2762F', accent: '#FFD98E' },
  { id: 'acorn', name: 'Acorn Keepers', motif: 'acorn', color: '#8C6239', accent: '#B5D68A' },
  { id: 'wave', name: 'Wave Riders', motif: 'wave', color: '#2F8FBF', accent: '#FF7657' },
  { id: 'broom', name: 'Night Fliers', motif: 'broom', color: '#3F4A73', accent: '#D4453F' },
];

export const SPIRIT_MAP = SPIRITS.reduce((acc, s) => {
  acc[s.id] = s;
  return acc;
}, {});

export const getSpirit = (id) => SPIRIT_MAP[id] || SPIRITS[0];

/** Titles awarded on the results screen, best first. */
export const RANKS = [
  { min: 0.95, title: 'Spirit of the River', blurb: 'You remembered your own name the whole way through.' },
  { min: 0.85, title: 'Keeper of the Bathhouse', blurb: 'Yubaba would give you a contract on the spot.' },
  { min: 0.7, title: 'Witch of Thirteen', blurb: 'Airborne, employed, and only slightly tired.' },
  { min: 0.55, title: 'Forest Walker', blurb: 'The kodama are rattling in approval.' },
  { min: 0.4, title: 'Apprentice of the Castle', blurb: 'Calcifer says keep feeding the fire.' },
  { min: 0.2, title: 'Bearer of Soot', blurb: 'Carry the coal. The stars come later.' },
  { min: 0, title: 'Traveller at the Tunnel', blurb: 'Whatever you do — don’t eat the food.' },
];

export const rankFor = (accuracy) => RANKS.find((r) => accuracy >= r.min) || RANKS[RANKS.length - 1];

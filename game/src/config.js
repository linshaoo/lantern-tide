// Lantern Tide — species, gear and day goals. All names and values are original.
export const VIEW = { w: 1280, h: 720, horizon: 318 };
export const DAY_SECONDS = 240;

export const SPECIES = [
  { id: 'minnow', name: 'Starbelly Minnow', rarity: 'Common', weight: 34, minKg: 0.2, maxKg: 0.7,
    coins: 6, fight: 0.45, depth: 0.25, body: '#9fd8d2', belly: '#eef7e8', fin: '#5aa7a0', pattern: 'stars' },
  { id: 'perch', name: 'Ember Perch', rarity: 'Common', weight: 27, minKg: 0.5, maxKg: 1.6,
    coins: 11, fight: 0.65, depth: 0.4, body: '#f2a65a', belly: '#ffe3b3', fin: '#c96f2e', pattern: 'stripes' },
  { id: 'trout', name: 'Moonlace Trout', rarity: 'Uncommon', weight: 17, minKg: 0.8, maxKg: 2.8,
    coins: 20, fight: 0.9, depth: 0.55, body: '#7fb2d9', belly: '#e8f3ff', fin: '#4a7fb5', pattern: 'lace' },
  { id: 'carp', name: 'Gilded Carp', rarity: 'Uncommon', weight: 11, minKg: 1.2, maxKg: 4.2,
    coins: 30, fight: 1.05, depth: 0.62, body: '#e8c766', belly: '#fff0bd', fin: '#b98a2f', pattern: 'scales' },
  { id: 'pike', name: 'Mistfin Pike', rarity: 'Rare', weight: 6, minKg: 1.8, maxKg: 5.6,
    coins: 48, fight: 1.35, depth: 0.72, body: '#6fae8f', belly: '#dcefe0', fin: '#3f7d5c', pattern: 'speckle' },
  { id: 'catfish', name: 'Lantern Catfish', rarity: 'Rare', weight: 3.4, minKg: 2.4, maxKg: 7.5,
    coins: 72, fight: 1.5, depth: 0.85, body: '#5b6fb8', belly: '#cfd8ff', fin: '#39477e', pattern: 'whiskers' },
  { id: 'eel', name: 'Velvet Ribbon Eel', rarity: 'Epic', weight: 1.2, minKg: 1.0, maxKg: 3.4,
    coins: 110, fight: 1.7, depth: 0.8, body: '#9b5de5', belly: '#e6ccff', fin: '#6d34b8', pattern: 'ribbon' },
  { id: 'aurora', name: 'Aurora Salmon', rarity: 'Legendary', weight: 0.4, minKg: 3.0, maxKg: 9.0,
    coins: 220, fight: 2.0, depth: 0.66, body: '#ff8fab', belly: '#ffe5ec', fin: '#5eead4', pattern: 'aurora' },
];

export const UPGRADES = [
  { id: 'rod', name: 'Willow Rod', icon: 'rod', max: 3, prices: [40, 90, 180],
    blurb: 'Longer casts, faster reeling.', effect: 'Cast +12%, reel +10%' },
  { id: 'line', name: 'Silk Line', icon: 'line', max: 3, prices: [35, 80, 160],
    blurb: 'A wider safe tension zone.', effect: 'Safe zone +14% each' },
  { id: 'bait', name: 'Glow Bait', icon: 'bait', max: 3, prices: [30, 75, 150],
    blurb: 'Rare fish notice you sooner.', effect: 'Rare odds up, fast bites' },
  { id: 'lantern', name: 'Bright Lantern', icon: 'lantern', max: 3, prices: [25, 60, 130],
    blurb: 'Fish shadows read clearer at dusk.', effect: 'Clearer shadows, +value' },
];

export const QUESTS = [
  { id: 'six', label: 'Land 6 fish today', target: 6, metric: 'catches', reward: 25 },
  { id: 'heavy', label: 'Catch a fish over 3 kg', target: 3, metric: 'heaviest', reward: 40 },
  { id: 'rare', label: 'Land a Rare or better fish', target: 1, metric: 'rare', reward: 60 },
];

export const RARITY_RANK = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };
export const RARITY_COLOR = {
  Common: '#cfe8dd', Uncommon: '#8fe3c0', Rare: '#7cc7ff', Epic: '#d0a2ff', Legendary: '#ffd166',
};

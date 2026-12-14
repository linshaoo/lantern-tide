// Game state: one plain object every module reads and updates.
import { DAY_SECONDS, QUESTS, SPECIES } from './config.js';
import { makeRng } from './random.js';

export const ROD_TIP = { x: 452, y: 278 };
export const DOCK_EDGE = 330;

export function createState(seed = 7) {
  const rng = makeRng(seed);
  const shadows = [];
  for (let i = 0; i < 9; i++) {
    shadows.push({
      x: 430 + rng() * 760, y: 400 + rng() * 250, size: 26 + rng() * 46,
      dir: rng() > 0.5 ? 1 : -1, speed: 6 + rng() * 14, phase: rng() * 6.28,
      species: SPECIES[Math.floor(rng() * 5)],
    });
  }
  return {
    rng, seed, time: 0, day: 1, dayLeft: DAY_SECONDS, phase: 'aim',
    coins: 35, catches: 0, dayCoins: 0, heaviest: 0, rareCount: 0,
    log: [], questsDone: new Set(), toast: null, banner: null,
    gear: { rod: 0, line: 0, bait: 0, lantern: 0 },
    mouse: { x: 820, y: 470, down: false },
    power: 0, charging: false, aimX: 820,
    bobber: null, castAnim: 0, hookTimer: 0, waitTimer: 0,
    fish: null, tension: 0, fishDist: 0, fishStamina: 1, struggle: 0, struggleTimer: 0,
    ripples: [], splashes: [], sparks: [], shadows,
    panel: null, paused: false, help: false, muted: false, demo: null,
    message: 'Move the mouse to aim. Hold to charge, release to cast.',
  };
}

export function questProgress(state, quest) {
  if (quest.metric === 'catches') return state.catches;
  if (quest.metric === 'heaviest') return state.heaviest;
  return state.rareCount;
}

export function saveGame(state) {
  try {
    localStorage.setItem('lantern-tide-save', JSON.stringify({
      coins: state.coins, day: state.day, gear: state.gear,
    }));
  } catch (err) { /* storage is optional; the game plays without it */ }
}

export function loadGame(state) {
  try {
    const raw = localStorage.getItem('lantern-tide-save');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (typeof data.coins === 'number') state.coins = data.coins;
    if (typeof data.day === 'number') state.day = data.day;
    if (data.gear) state.gear = { ...state.gear, ...data.gear };
  } catch (err) { /* a broken save never blocks a cast */ }
}

function demoLog(state) {
  const rows = [
    ['Ember Perch', 1.1, 14], ['Moonlace Trout', 2.2, 31], ['Starbelly Minnow', 0.5, 8],
    ['Gilded Carp', 3.4, 52], ['Mistfin Pike', 2.9, 64], ['Ember Perch', 1.4, 17],
  ];
  state.log = rows.map(([name, kg, coins], i) => ({
    name, kg, coins, rarity: i === 4 ? 'Rare' : (i === 1 || i === 3 ? 'Uncommon' : 'Common'),
    species: SPECIES.find((s) => s.name === name),
  }));
  state.catches = 6;
  state.dayCoins = rows.reduce((sum, r) => sum + r[2], 0);
  state.heaviest = 3.4;
  state.rareCount = 1;
  state.coins = 148;
  state.gear = { rod: 1, line: 1, bait: 1, lantern: 2 };
}

// Deterministic scenes for screenshots: the real renderer draws a fixed, seeded state.
export function applyDemoScene(state, scene) {
  state.demo = scene;
  state.dayLeft = DAY_SECONDS * 0.62;
  demoLog(state);
  if (scene === 'cast') {
    state.phase = 'aim';
    state.aimX = 880;
    state.mouse = { x: 880, y: 470, down: true };
    state.charging = true;
    state.power = 0.72;
    state.message = 'Release to cast into the lantern light…';
  } else if (scene === 'reel') {
    state.phase = 'reel';
    state.fish = { species: SPECIES[5], kg: 4.6, coins: 96, x: 790, y: 468 };
    state.fishDist = 0.46;
    state.fishStamina = 0.55;
    state.tension = 0.58;
    state.struggle = 1;
    state.bobber = { x: 790, y: 452 };
    state.message = 'It is running! Ease off, then reel when it tires.';
    for (let i = 0; i < 26; i++) {
      state.splashes.push({
        x: 790 + (state.rng() - 0.5) * 130, y: 452 + (state.rng() - 0.5) * 16,
        vx: (state.rng() - 0.5) * 90, vy: -40 - state.rng() * 110, life: 0.5 + state.rng() * 0.5,
      });
    }
  } else if (scene === 'catch') {
    state.phase = 'caught';
    state.catches = 7;
    state.heaviest = 4.6;
    state.dayCoins += 96;
    state.coins = 244;
    state.fish = { species: SPECIES[5], kg: 4.6, coins: 96, x: 470, y: 330 };
    state.log.push({ name: 'Lantern Catfish', kg: 4.6, coins: 96, rarity: 'Rare', species: SPECIES[5] });
    state.banner = { title: 'Lantern Catfish!', sub: '4.6 kg · Rare · +96 coins · Catch #7 today' };
    state.message = 'Click or press Space to keep fishing.';
    for (let i = 0; i < 40; i++) {
      state.sparks.push({
        x: 470 + (state.rng() - 0.5) * 260, y: 300 + (state.rng() - 0.5) * 180,
        vx: (state.rng() - 0.5) * 40, vy: -20 - state.rng() * 50, life: 1 + state.rng(),
      });
    }
  } else if (scene === 'shop') {
    state.phase = 'aim';
    state.panel = 'shop';
    state.coins = 244;
    state.catches = 7;
    state.heaviest = 4.6;
    state.dayCoins += 96;
    state.log.push({ name: 'Lantern Catfish', kg: 4.6, coins: 96, rarity: 'Rare', species: SPECIES[5] });
    state.message = 'Spend the day’s earnings before the lanterns dim.';
  }
  return state;
}

export { QUESTS };

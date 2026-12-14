// Cast, bite and reel-in rules. Rendering lives in render.js; this file only moves numbers.
import { QUESTS, RARITY_RANK, SPECIES } from './config.js';
import { clamp, pickWeighted } from './random.js';
import { ROD_TIP, questProgress, saveGame } from './world.js';

export function castRange(state) {
  return 620 * (1 + state.gear.rod * 0.12);
}

export function safeZone(state) {
  const half = 0.16 * (1 + state.gear.line * 0.14);
  return [0.5 - half, 0.5 + half];
}

export function startCharge(state) {
  if (state.phase !== 'aim' || state.panel) return;
  state.charging = true;
  state.power = 0;
}

export function releaseCast(state, sound) {
  if (!state.charging) return;
  state.charging = false;
  const reach = 180 + state.power * castRange(state);
  const targetX = clamp(ROD_TIP.x + reach * 0.92, 470, 1210);
  const depthBias = clamp((state.mouse.y - 380) / 300, 0, 1);
  const targetY = 408 + depthBias * 220 + state.power * 30;
  state.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y, fromX: ROD_TIP.x, fromY: ROD_TIP.y,
    toX: targetX, toY: clamp(targetY, 400, 660), t: 0,
  };
  state.phase = 'casting';
  state.castAnim = 1;
  state.message = 'The bobber settles. Watch the shadows…';
  sound.cast();
}

function rollFish(state) {
  const baitBoost = 1 + state.gear.bait * 0.55;
  const lanternBoost = 1 + state.gear.lantern * 0.12;
  const species = pickWeighted(state.rng, SPECIES, (s) =>
    s.weight * (RARITY_RANK[s.rarity] >= 2 ? baitBoost : 1));
  const sizeRoll = Math.pow(state.rng(), 1.6);
  const kg = species.minKg + (species.maxKg - species.minKg) * sizeRoll;
  const coins = Math.round(species.coins * (0.7 + kg / species.maxKg) * lanternBoost);
  return { species, kg: Math.round(kg * 10) / 10, coins, x: state.bobber.x, y: state.bobber.y + 26 };
}

export function hookFish(state, sound) {
  if (state.phase === 'bite') {
    state.phase = 'reel';
    state.fishDist = 1;
    state.fishStamina = 1;
    state.tension = 0.45;
    state.struggle = 0;
    state.struggleTimer = 1.2;
    state.message = 'Hooked! Hold to reel — keep the needle in the green.';
    sound.splash();
  } else if (state.phase === 'wait') {
    state.phase = 'aim';
    state.bobber = null;
    state.message = 'Too soon — the shadow drifted off. Cast again.';
    sound.plip();
  }
}

function landFish(state, sound) {
  const fish = state.fish;
  state.catches += 1;
  state.coins += fish.coins;
  state.dayCoins += fish.coins;
  state.heaviest = Math.max(state.heaviest, fish.kg);
  if (RARITY_RANK[fish.species.rarity] >= 2) state.rareCount += 1;
  state.log.push({
    name: fish.species.name, kg: fish.kg, coins: fish.coins,
    rarity: fish.species.rarity, species: fish.species,
  });
  state.phase = 'caught';
  state.banner = {
    title: `${fish.species.name}!`,
    sub: `${fish.kg.toFixed(1)} kg · ${fish.species.rarity} · +${fish.coins} coins · Catch #${state.catches} today`,
  };
  state.message = 'Click or press Space to keep fishing.';
  for (let i = 0; i < 34; i++) {
    state.sparks.push({
      x: 470 + (state.rng() - 0.5) * 260, y: 300 + (state.rng() - 0.5) * 180,
      vx: (state.rng() - 0.5) * 40, vy: -20 - state.rng() * 50, life: 1 + state.rng(),
    });
  }
  sound.fanfare(RARITY_RANK[fish.species.rarity] >= 2);
  sound.coin();
  checkQuests(state, sound);
  saveGame(state);
}

function checkQuests(state, sound) {
  for (const quest of QUESTS) {
    if (state.questsDone.has(quest.id)) continue;
    if (questProgress(state, quest) >= quest.target) {
      state.questsDone.add(quest.id);
      state.coins += quest.reward;
      state.toast = { text: `Goal complete: ${quest.label}  +${quest.reward} coins`, life: 4 };
      sound.quest();
    }
  }
}

function loseFish(state, sound, why) {
  state.phase = 'aim';
  state.fish = null;
  state.bobber = null;
  state.message = why;
  sound.snap();
}

export function updateFishing(state, dt, sound) {
  if (state.charging) {
    state.power = clamp(state.power + dt * 0.85, 0, 1);
    if (state.power >= 1) releaseCast(state, sound);
  }
  if (state.phase === 'casting' && state.bobber) {
    const b = state.bobber;
    b.t += dt * 1.5;
    const t = clamp(b.t, 0, 1);
    b.x = b.fromX + (b.toX - b.fromX) * t;
    b.y = b.fromY + (b.toY - b.fromY) * t - Math.sin(t * Math.PI) * 150;
    if (t >= 1) {
      state.phase = 'wait';
      state.waitTimer = Math.max(1.2, 3.6 - state.gear.bait * 0.6) * (0.6 + state.rng());
      state.ripples.push({ x: b.x, y: b.y, r: 6, life: 1 });
      sound.plip();
    }
  }
  if (state.phase === 'wait') {
    state.waitTimer -= dt;
    if (state.rng() < dt * 0.7) {
      state.ripples.push({ x: state.bobber.x, y: state.bobber.y, r: 4, life: 0.8 });
    }
    if (state.waitTimer <= 0) {
      state.fish = rollFish(state);
      state.phase = 'bite';
      state.hookTimer = 0.95;
      state.message = 'BITE! Click or press Space NOW!';
      sound.bite();
      for (let i = 0; i < 14; i++) {
        state.splashes.push({
          x: state.bobber.x + (state.rng() - 0.5) * 60, y: state.bobber.y,
          vx: (state.rng() - 0.5) * 70, vy: -50 - state.rng() * 80, life: 0.6,
        });
      }
    }
  }
  if (state.phase === 'bite') {
    state.hookTimer -= dt;
    if (state.hookTimer <= 0) loseFish(state, sound, 'It slipped the hook. Cast again — patience pays.');
  }
  if (state.phase === 'reel' && state.fish) updateReel(state, dt, sound);
}

function updateReel(state, dt, sound) {
  const fight = state.fish.species.fight;
  state.struggleTimer -= dt;
  if (state.struggleTimer <= 0) {
    state.struggle = state.rng() < 0.55 ? 1 : 0;
    state.struggleTimer = state.struggle ? 0.9 + state.rng() * 0.9 : 1.1 + state.rng() * 1.2;
    if (state.struggle) {
      state.message = 'It is running! Ease off, then reel when it tires.';
      sound.splash();
    } else {
      state.message = 'It is tiring — reel now, steady in the green.';
    }
  }
  const holding = state.mouse.down || state.keyReel;
  const runPull = state.struggle ? 0.44 * fight : 0.12 * fight;
  if (holding) {
    state.tension += dt * (0.72 + runPull);
    const inZone = state.tension >= safeZone(state)[0] && state.tension <= safeZone(state)[1];
    const speed = (inZone ? 0.14 : 0.06) * (1 + state.gear.rod * 0.1) / Math.sqrt(fight);
    state.fishDist -= dt * speed;
    state.fishStamina -= dt * (inZone ? 0.09 : 0.04);
    if (state.rng() < dt * 9) sound.reelTick();
  } else {
    state.tension -= dt * 0.75;
    state.fishDist += dt * (state.struggle ? 0.045 * fight : 0.012);
    state.fishStamina = clamp(state.fishStamina + dt * 0.015, 0, 1);
  }
  state.tension = clamp(state.tension, 0, 1.15);
  state.fishDist = clamp(state.fishDist, 0, 1.12);
  const anchorX = 430;
  state.fish.x = anchorX + state.fishDist * 560;
  state.fish.y = 452 + Math.sin(state.time * 3.2) * 10 + state.fishDist * 60;
  if (state.bobber) { state.bobber.x = state.fish.x; state.bobber.y = state.fish.y - 14; }
  if (state.rng() < dt * (state.struggle ? 26 : 8)) {
    state.splashes.push({
      x: state.fish.x + (state.rng() - 0.5) * 90, y: state.fish.y - 8,
      vx: (state.rng() - 0.5) * 80, vy: -60 - state.rng() * 90, life: 0.55,
    });
  }
  if (state.tension >= 1.12) return loseFish(state, sound, 'The line snapped! Watch the red end of the gauge.');
  if (state.fishDist >= 1.1) return loseFish(state, sound, 'It shook free in the deep water. Keep some tension on.');
  if (state.fishDist <= 0.02 || state.fishStamina <= 0) landFish(state, sound);
}

export function endDay(state, sound) {
  state.day += 1;
  state.catches = 0;
  state.dayCoins = 0;
  state.heaviest = 0;
  state.rareCount = 0;
  state.log = [];
  state.questsDone = new Set();
  state.phase = 'aim';
  state.fish = null;
  state.bobber = null;
  state.banner = { title: `Day ${state.day}`, sub: 'The lanterns are lit again. The lake is waiting.' };
  state.message = 'A new day. Move the mouse to aim, hold to charge.';
  sound.quest();
  saveGame(state);
}

// Mouse and keyboard: aim, charge, cast, hook, reel, shop and panels.
import { UPGRADES } from './config.js';
import { hookFish, releaseCast, startCharge } from './fishing.js';
import { clamp } from './random.js';
import { uiButtons } from './ui.js';
import { saveGame } from './world.js';

function buyUpgrade(state, id, sound) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up) return;
  const level = state.gear[id];
  if (level >= up.max) return;
  const price = up.prices[level];
  if (state.coins < price) {
    state.toast = { text: `Not enough coins for ${up.name} — land a few more fish.`, life: 3 };
    return;
  }
  state.coins -= price;
  state.gear[id] += 1;
  state.toast = { text: `${up.name} upgraded to level ${state.gear[id]}!`, life: 3.5 };
  sound.buy();
  saveGame(state);
}

export function attachInput(canvas, state, sound, toLogical) {
  const press = () => {
    sound.wake();
    if (state.help) { state.help = false; return; }
    if (state.paused) return;
    for (const b of uiButtons(state)) {
      const { x, y } = state.mouse;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.id === 'shop') state.panel = state.panel === 'shop' ? null : 'shop';
        else if (b.id === 'close') state.panel = null;
        else if (b.id === 'help') state.help = true;
        else if (b.id === 'sound') { state.muted = !state.muted; sound.muted = state.muted; }
        else if (b.id.startsWith('buy:')) buyUpgrade(state, b.id.slice(4), sound);
        return;
      }
    }
    if (state.panel === 'shop') return;
    if (state.phase === 'caught') {
      state.phase = 'aim';
      state.fish = null;
      state.bobber = null;
      state.banner = null;
      state.message = 'Move the mouse to aim. Hold to charge, release to cast.';
      return;
    }
    if (state.phase === 'bite' || state.phase === 'wait') hookFish(state, sound);
    else startCharge(state);
  };
  const release = () => {
    if (state.charging) releaseCast(state, sound);
  };

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.aimX = clamp(p.x, 470, 1210);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.down = true;
    press();
  });
  window.addEventListener('pointerup', () => {
    state.mouse.down = false;
    release();
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ') {
      event.preventDefault();
      state.keyReel = true;
      if (!state.mouse.down) press();
    } else if (key === 's') {
      state.panel = state.panel === 'shop' ? null : 'shop';
    } else if (key === 'h') state.help = !state.help;
    else if (key === 'p') state.paused = !state.paused;
    else if (key === 'm') { state.muted = !state.muted; sound.muted = state.muted; }
    else if (key === 'escape') { state.panel = null; state.help = false; }
    else if (key === 'arrowleft') state.aimX = clamp(state.aimX - 40, 470, 1210);
    else if (key === 'arrowright') state.aimX = clamp(state.aimX + 40, 470, 1210);
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ') {
      state.keyReel = false;
      release();
    }
  });
}

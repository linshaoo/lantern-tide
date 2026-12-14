// Lantern Tide entry point: canvas scaling, the frame loop and demo scenes.
import { VIEW } from './config.js';
import { SoundBank } from './audio.js';
import { endDay, updateFishing } from './fishing.js';
import { attachInput } from './input.js';
import { renderScene } from './render.js';
import { renderUi } from './ui.js';
import { applyDemoScene, createState, loadGame } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const scene = params.get('scene');
const seed = Number(params.get('seed') || 7);

const state = createState(Number.isFinite(seed) ? seed : 7);
if (scene) applyDemoScene(state, scene);
else loadGame(state);
const sound = new SoundBank();

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function viewTransform() {
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  return {
    scale,
    ox: (canvas.width - VIEW.w * scale) / 2,
    oy: (canvas.height - VIEW.h * scale) / 2,
  };
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  const { scale, ox, oy } = viewTransform();
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}

attachInput(canvas, state, sound, toLogical);

function updateAmbient(dt) {
  if (state.demo === 'reel' && state.splashes.length < 22) {
    state.splashes.push({
      x: 790 + (state.rng() - 0.5) * 130, y: 452,
      vx: (state.rng() - 0.5) * 90, vy: -50 - state.rng() * 110, life: 0.7,
    });
  }
  if (state.demo === 'catch' && state.sparks.length < 30) {
    state.sparks.push({
      x: 470 + (state.rng() - 0.5) * 260, y: 330 + (state.rng() - 0.5) * 140,
      vx: (state.rng() - 0.5) * 40, vy: -24 - state.rng() * 46, life: 1.2,
    });
  }
  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x > 1240) s.dir = -1;
    if (s.x < 430) s.dir = 1;
    s.y += Math.sin(state.time * 0.8 + s.phase) * 4 * dt;
  }
  for (const r of state.ripples) { r.r += dt * 46; r.life -= dt * 0.9; }
  state.ripples = state.ripples.filter((r) => r.life > 0);
  for (const p of state.splashes) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 340 * dt; p.life -= dt * 1.4;
  }
  state.splashes = state.splashes.filter((p) => p.life > 0);
  for (const p of state.sparks) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 26 * dt; p.life -= dt * 0.7;
  }
  state.sparks = state.sparks.filter((p) => p.life > 0);
  if (state.toast) {
    state.toast.life -= dt;
    if (state.toast.life <= 0) state.toast = null;
  }
}

let last = performance.now();
let announced = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.paused && !state.help) {
    state.time += dt;
    updateAmbient(dt);
    if (!state.demo) {
      if (!state.panel) updateFishing(state, dt, sound);
      if (state.phase !== 'caught') {
        state.dayLeft -= dt;
        if (state.dayLeft <= 0) {
          state.dayLeft = 240;
          endDay(state, sound);
        }
      }
    }
  }
  const { scale, ox, oy } = viewTransform();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#101a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  renderScene(ctx, state);
  renderUi(ctx, state);
  if (state.message !== announced) {
    announced = state.message;
    status.textContent = state.message;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// HUD, catch log, shop, goals and gauges. Buttons are data so input.js can hit-test them.
import { DAY_SECONDS, QUESTS, RARITY_COLOR, UPGRADES, VIEW } from './config.js';
import { safeZone } from './fishing.js';
import { clamp } from './random.js';
import { drawFish, roundRect } from './render.js';
import { questProgress } from './world.js';

const INK = '#fff8ec';
const PANEL = 'rgba(16,30,48,0.86)';
const PANEL_EDGE = 'rgba(255,205,140,0.55)';

function panel(ctx, x, y, w, h, r = 18) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, r); ctx.stroke();
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function coinIcon(ctx, x, y, r = 11) {
  const g = ctx.createRadialGradient(x - 3, y - 4, 2, x, y, r);
  g.addColorStop(0, '#ffe9a8');
  g.addColorStop(1, '#e8a93c');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#b97a1e'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'c', x, y + 1, r * 1.15, '#8a5a10', 'center', 900);
}

export function uiButtons(state) {
  const buttons = [
    { id: 'shop', x: 1024, y: 16, w: 96, h: 40, label: 'Shop' },
    { id: 'help', x: 1128, y: 16, w: 46, h: 40, label: '?' },
    { id: 'sound', x: 1182, y: 16, w: 82, h: 40, label: state.muted ? 'Muted' : 'Sound' },
  ];
  if (state.panel === 'shop') {
    buttons.push({ id: 'close', x: 922, y: 122, w: 44, h: 40, label: '✕' });
    UPGRADES.forEach((up, i) => {
      const x = 322 + (i % 2) * 336;
      const y = 206 + Math.floor(i / 2) * 168;
      buttons.push({ id: `buy:${up.id}`, x: x + 196, y: y + 104, w: 112, h: 42, label: 'Buy' });
    });
  }
  return buttons;
}

function drawButtons(ctx, state) {
  for (const b of uiButtons(state)) {
    if (b.id.startsWith('buy:') || b.id === 'close') continue; // the shop draws these itself
    const hover = state.mouse.x >= b.x && state.mouse.x <= b.x + b.w
      && state.mouse.y >= b.y && state.mouse.y <= b.y + b.h;
    ctx.fillStyle = hover ? 'rgba(255,183,92,0.95)' : 'rgba(16,30,48,0.82)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = PANEL_EDGE; ctx.lineWidth = 2;
    roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.label.length > 4 ? 16 : 19,
      hover ? '#3a2410' : INK, 'center', 800);
  }
}

function hud(ctx, state, showGoals = true) {
  panel(ctx, 16, 14, 618, 64, 16);
  // little lantern mark
  ctx.fillStyle = '#ffb85c';
  ctx.beginPath(); ctx.ellipse(48, 46, 13, 16, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(146,80,30,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(48, 46, 6, 16, 0, 0, 6.29); ctx.stroke();
  text(ctx, 'Lantern Tide', 72, 38, 27, INK, 'left', 900);
  text(ctx, `Day ${state.day} · a quiet lake, lit for fishing`, 73, 63, 14.5, '#bcd8e2', 'left', 600);
  // day timer as a sun arc bar
  const frac = clamp(state.dayLeft / DAY_SECONDS, 0, 1);
  text(ctx, 'Daylight', 352, 32, 14, '#bcd8e2', 'left', 700);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, 352, 44, 128, 12, 6); ctx.fill();
  const sunBar = ctx.createLinearGradient(352, 0, 480, 0);
  sunBar.addColorStop(0, '#ffd166'); sunBar.addColorStop(1, '#f08c3c');
  ctx.fillStyle = sunBar;
  if (frac > 0.02) { roundRect(ctx, 352, 44, 128 * frac, 12, 6); ctx.fill(); }
  coinIcon(ctx, 512, 38, 12);
  text(ctx, `${state.coins}`, 530, 39, 24, '#ffe3ae', 'left', 900);
  text(ctx, `Catch ${state.catches}`, 512, 64, 16, '#bcd8e2', 'left', 800);
  // goals strip
  if (!showGoals) return;
  panel(ctx, 16, 88, 402, 104, 14);
  text(ctx, 'Today’s goals', 34, 108, 16, '#ffd9a0', 'left', 900);
  QUESTS.forEach((quest, i) => {
    const done = state.questsDone.has(quest.id);
    const prog = questProgress(state, quest);
    const shown = quest.metric === 'heaviest' ? `${prog.toFixed(1)}/${quest.target} kg` : `${Math.min(prog, quest.target)}/${quest.target}`;
    text(ctx, done ? '✓' : '○', 36, 134 + i * 22, 16, done ? '#8fe3c0' : '#9db8c6', 'center', 900);
    text(ctx, quest.label, 54, 134 + i * 22, 15.5, done ? '#8fe3c0' : INK, 'left', 650);
    text(ctx, `${shown} · +${quest.reward}c`, 402, 134 + i * 22, 14.5, '#ffd9a0', 'right', 750);
  });
}

function catchLog(ctx, state) {
  if (state.panel === 'shop') return;
  const x = 948, y = 88, w = 316;
  const rows = state.log.slice(-6);
  const h = 74 + Math.max(rows.length, 1) * 37 + 44;
  panel(ctx, x, y, w, h, 16);
  text(ctx, 'Today’s catch log', x + 18, y + 26, 19, '#ffd9a0', 'left', 900);
  text(ctx, `${state.catches} landed`, x + w - 18, y + 26, 15, '#bcd8e2', 'right', 750);
  ctx.strokeStyle = 'rgba(255,205,140,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 16, y + 44); ctx.lineTo(x + w - 16, y + 44); ctx.stroke();
  if (rows.length === 0) {
    text(ctx, 'No fish yet — the first cast is yours.', x + 18, y + 72, 15, '#bcd8e2');
  }
  rows.forEach((row, i) => {
    const ry = y + 66 + i * 37;
    if (row.species) drawFish(ctx, x + 40, ry, 52, row.species, {});
    text(ctx, row.name, x + 78, ry - 8, 15.5, RARITY_COLOR[row.rarity] || INK, 'left', 800);
    text(ctx, `${row.kg.toFixed(1)} kg · ${row.rarity}`, x + 78, ry + 11, 13.5, '#a9c6d4', 'left', 600);
    coinIcon(ctx, x + w - 58, ry, 9);
    text(ctx, `${row.coins}`, x + w - 42, ry + 1, 17, '#ffe3ae', 'left', 900);
  });
  const fy = y + h - 24;
  ctx.strokeStyle = 'rgba(255,205,140,0.35)';
  ctx.beginPath(); ctx.moveTo(x + 16, fy - 18); ctx.lineTo(x + w - 16, fy - 18); ctx.stroke();
  text(ctx, 'Day’s worth', x + 18, fy, 16, INK, 'left', 850);
  coinIcon(ctx, x + w - 124, fy, 10);
  text(ctx, `${state.dayCoins} coins`, x + w - 18, fy, 17, '#ffe3ae', 'right', 900);
}

function gauges(ctx, state) {
  if (state.charging) {
    const x = 388, y = 380, h = 190;
    panel(ctx, x - 14, y - 34, 64, h + 66, 14);
    text(ctx, 'POWER', x + 18, y - 16, 13, '#ffd9a0', 'center', 900);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, x, y, 36, h, 10); ctx.fill();
    const grad = ctx.createLinearGradient(0, y + h, 0, y);
    grad.addColorStop(0, '#2a9d8f'); grad.addColorStop(0.65, '#ffd166'); grad.addColorStop(1, '#e63946');
    ctx.fillStyle = grad;
    const fh = h * state.power;
    if (fh > 4) { roundRect(ctx, x, y + h - fh, 36, fh, 10); ctx.fill(); }
    text(ctx, `${Math.round(state.power * 100)}%`, x + 18, y + h + 18, 15, INK, 'center', 900);
  }
  if (state.phase === 'reel') {
    const x = 330, y = 612, w = 620, h = 76;
    panel(ctx, x - 18, y - 16, w + 36, h + 30, 16);
    text(ctx, 'LINE TENSION — hold to reel, ease off in the red', x, y + 2, 15.5, '#ffd9a0', 'left', 900);
    const [lo, hi] = safeZone(state);
    const barY = y + 26, barH = 24;
    ctx.fillStyle = '#31556b';
    roundRect(ctx, x, barY, w, barH, 12); ctx.fill();
    ctx.fillStyle = '#e63946';
    roundRect(ctx, x + w * 0.86, barY, w * 0.14, barH, 12); ctx.fill();
    ctx.fillStyle = '#f4a259';
    ctx.fillRect(x + w * hi, barY, w * (0.86 - hi), barH);
    ctx.fillStyle = '#37c978';
    ctx.fillRect(x + w * lo, barY, w * (hi - lo), barH);
    const needleX = x + w * clamp(state.tension, 0, 1);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(needleX, barY - 8); ctx.lineTo(needleX - 9, barY - 20); ctx.lineTo(needleX + 9, barY - 20);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(needleX - 2.5, barY - 4, 5, barH + 8);
    text(ctx, 'slack', x + 6, barY + barH / 2 + 1, 13, '#d7ecf5', 'left', 800);
    text(ctx, 'SAFE', x + w * (lo + hi) / 2, barY + barH / 2 + 1, 14, '#0d3524', 'center', 950);
    text(ctx, 'SNAP!', x + w - 8, barY + barH / 2 + 1, 13.5, '#fff', 'right', 950);
    // fish stamina + distance
    text(ctx, 'Fish stamina', x, y + 70, 13.5, '#bcd8e2', 'left', 750);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, x + 104, y + 63, 190, 13, 6); ctx.fill();
    ctx.fillStyle = '#7cc7ff';
    if (state.fishStamina > 0.02) { roundRect(ctx, x + 104, y + 63, 190 * clamp(state.fishStamina, 0, 1), 13, 6); ctx.fill(); }
    text(ctx, 'Distance', x + 326, y + 70, 13.5, '#bcd8e2', 'left', 750);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, x + 404, y + 63, 216, 13, 6); ctx.fill();
    ctx.fillStyle = '#ffd166';
    const distFrac = 1 - clamp(state.fishDist, 0, 1);
    if (distFrac > 0.02) { roundRect(ctx, x + 404, y + 63, 216 * distFrac, 13, 6); ctx.fill(); }
  }
}

function banner(ctx, state) {
  if (!state.banner) return;
  const w = 520, x = (VIEW.w - w) / 2, y = 96;
  panel(ctx, x, y, w, 104, 20);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, 104, 20); ctx.stroke();
  text(ctx, state.banner.title, VIEW.w / 2, y + 38, 38, '#ffe3ae', 'center', 950);
  text(ctx, state.banner.sub, VIEW.w / 2, y + 76, 19, INK, 'center', 750);
}

function gearIcon(ctx, kind, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#ffd9a0';
  ctx.fillStyle = '#ffd9a0';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (kind === 'rod') {
    ctx.beginPath(); ctx.moveTo(-24, 26); ctx.quadraticCurveTo(6, -8, 30, -30); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,236,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(30, -30); ctx.lineTo(30, 4); ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(30, 10, 6, 0, 6.29); ctx.fill();
  } else if (kind === 'line') {
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.29); ctx.stroke();
  } else if (kind === 'bait') {
    ctx.beginPath(); ctx.ellipse(0, 4, 26, 15, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#10202f';
    ctx.beginPath(); ctx.arc(14, 0, 3.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd166';
    for (const [dx, dy] of [[-34, -18], [30, -24], [4, -30]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 3.4, 0, 6.29); ctx.fill();
    }
  } else {
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 25, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(146,80,30,0.85)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 25, 0, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#5b3a24';
    ctx.fillRect(-13, -32, 26, 7);
    ctx.fillRect(-13, 25, 26, 7);
  }
  ctx.restore();
}

function shop(ctx, state) {
  if (state.panel !== 'shop') return;
  ctx.fillStyle = 'rgba(8,16,30,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 282, y = 104, w = 716, h = 524;
  panel(ctx, x, y, w, h, 22);
  text(ctx, 'Lantern Shop', x + 34, y + 44, 34, '#ffe3ae', 'left', 950);
  text(ctx, 'Gear that changes the cast, the fight and the odds.', x + 34, y + 76, 16.5, '#bcd8e2', 'left', 600);
  coinIcon(ctx, x + w - 206, y + 44, 13);
  text(ctx, `${state.coins} coins`, x + w - 184, y + 45, 22, '#ffe3ae', 'left', 900);
  ctx.fillStyle = 'rgba(255,248,236,0.12)';
  roundRect(ctx, 922, 122, 44, 40, 12); ctx.fill();
  text(ctx, '✕', 944, 143, 20, INK, 'center', 900);
  UPGRADES.forEach((up, i) => {
    const cx = 322 + (i % 2) * 336;
    const cy = 206 + Math.floor(i / 2) * 168;
    const level = state.gear[up.id];
    const maxed = level >= up.max;
    const price = maxed ? null : up.prices[level];
    ctx.fillStyle = 'rgba(255,248,236,0.07)';
    roundRect(ctx, cx, cy, 320, 152, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,140,0.4)'; ctx.lineWidth = 1.8;
    roundRect(ctx, cx, cy, 320, 152, 16); ctx.stroke();
    gearIcon(ctx, up.icon, cx + 48, cy + 52);
    text(ctx, up.name, cx + 92, cy + 34, 22, INK, 'left', 900);
    for (let p = 0; p < up.max; p++) {
      ctx.fillStyle = p < level ? '#ffd166' : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(cx + 100 + p * 24, cy + 62, 8, 0, 6.29); ctx.fill();
    }
    text(ctx, `Lv ${level}/${up.max}`, cx + 178, cy + 63, 15, '#bcd8e2', 'left', 800);
    text(ctx, up.blurb, cx + 24, cy + 96, 15.5, '#d7ecf5', 'left', 600);
    text(ctx, up.effect, cx + 24, cy + 120, 14.5, '#8fe3c0', 'left', 700);
    const bx = cx + 196, by = cy + 104;
    const afford = !maxed && state.coins >= price;
    ctx.fillStyle = maxed ? 'rgba(255,255,255,0.14)' : afford ? '#37c978' : 'rgba(230,57,70,0.55)';
    roundRect(ctx, bx, by, 112, 42, 12); ctx.fill();
    text(ctx, maxed ? 'MAX' : `${price} coins`, bx + 56, by + 22, 17, '#fff', 'center', 900);
  });
  const ly = y + h - 38;
  ctx.strokeStyle = 'rgba(255,205,140,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 30, ly - 22); ctx.lineTo(x + w - 30, ly - 22); ctx.stroke();
  text(ctx,
    `Day ledger: ${state.catches} fish landed · heaviest ${state.heaviest.toFixed(1)} kg · earned ${state.dayCoins} coins today`,
    x + w / 2, ly, 17.5, '#ffe3ae', 'center', 850);
}

function overlays(ctx, state) {
  if (state.help) {
    ctx.fillStyle = 'rgba(8,16,30,0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    panel(ctx, 340, 120, 600, 470, 22);
    text(ctx, 'How to fish', 640, 168, 34, '#ffe3ae', 'center', 950);
    const lines = [
      'Mouse aims the cast ring. Hold mouse / Space to charge,',
      'release to cast. Deeper, farther water holds rarer fish.',
      '',
      'When the bobber plunges and “!” flashes, click fast to hook.',
      'Then hold to reel: keep the needle in the green SAFE zone.',
      'When the fish runs, ease off — red tension snaps the line.',
      'Slack line lets it escape; a tired fish comes in on its own.',
      '',
      'Coins buy gear in the Shop (S). Goals pay bonus coins.',
      'Keys: Space cast/hook/reel · S shop · P pause · M mute · H help',
    ];
    lines.forEach((line, i) => text(ctx, line, 640, 222 + i * 32, 18.5, INK, 'center', 650));
    text(ctx, 'Click or press H to close', 640, 548, 16, '#bcd8e2', 'center', 750);
  }
  if (state.paused && !state.help) {
    ctx.fillStyle = 'rgba(8,16,30,0.45)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    text(ctx, 'Paused', 640, 330, 52, INK, 'center', 950);
    text(ctx, 'Press P to keep fishing', 640, 382, 20, '#bcd8e2', 'center', 700);
  }
  if (state.toast) {
    const w = 560;
    panel(ctx, (VIEW.w - w) / 2, 632, w, 46, 14);
    text(ctx, state.toast.text, VIEW.w / 2, 656, 18, '#8fe3c0', 'center', 850);
  }
}

function messageBar(ctx, state) {
  if (state.panel === 'shop' || state.phase === 'reel') return;
  const label = state.message;
  ctx.font = '750 18px system-ui, sans-serif';
  const w = Math.min(860, ctx.measureText(label).width + 64);
  panel(ctx, (VIEW.w - w) / 2, 656, w, 44, 14);
  text(ctx, label, VIEW.w / 2, 679, 18, INK, 'center', 750);
}

export function renderUi(ctx, state) {
  hud(ctx, state, !state.banner && state.panel !== 'shop');
  catchLog(ctx, state);
  gauges(ctx, state);
  banner(ctx, state);
  messageBar(ctx, state);
  shop(ctx, state);
  drawButtons(ctx, state);
  overlays(ctx, state);
}

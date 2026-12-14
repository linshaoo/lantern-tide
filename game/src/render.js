// Scenic renderer: layered dawn lake, dock, fisher, fish and water effects. All drawn, no assets.
import { VIEW } from './config.js';
import { clamp } from './random.js';
import { ROD_TIP } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { roundRect };

function skyAndMountains(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 40);
  sky.addColorStop(0, '#2e3a68');
  sky.addColorStop(0.45, '#7a5a8c');
  sky.addColorStop(0.78, '#d97b6c');
  sky.addColorStop(1, '#f7c489');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.horizon + 2);
  // early stars fading near the top
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % VIEW.w;
    const y = (i * 61) % 130;
    ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 18;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // sun low over the water
  const sunX = 796, sunY = 306;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  glow.addColorStop(0, 'rgba(255,214,150,0.85)');
  glow.addColorStop(0.35, 'rgba(255,170,110,0.35)');
  glow.addColorStop(1, 'rgba(255,170,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 380);
  ctx.fillStyle = '#ffe3ae';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, 6.29); ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,205,190,0.5)';
  const cloud = (x, y, s) => {
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -12, 24]]) {
      ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.42 * s, 0, 0, 6.29); ctx.fill();
    }
  };
  cloud(210 + Math.sin(state.time * 0.05) * 8, 96, 1.15);
  cloud(620, 66, 0.85);
  cloud(1080, 128, 1.3);
  cloud(430, 158, 0.7);
  // birds
  ctx.strokeStyle = 'rgba(40,36,70,0.8)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = 520 + i * 54 + Math.sin(state.time * 0.4 + i) * 6;
    const by = 118 + (i % 3) * 20 + Math.cos(state.time * 0.7 + i * 2) * 4;
    const flap = Math.sin(state.time * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
  // mountain layers
  const ridge = (base, amp, color, seed) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.horizon);
    for (let x = 0; x <= VIEW.w; x += 64) {
      const y = base - Math.abs(Math.sin(x * 0.006 + seed)) * amp - Math.sin(x * 0.021 + seed * 3) * amp * 0.3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.w, VIEW.horizon);
    ctx.closePath(); ctx.fill();
  };
  ridge(300, 120, 'rgba(90,80,140,0.75)', 1.3);
  ridge(312, 82, 'rgba(62,66,112,0.9)', 4.1);
  // pine shore silhouette
  ctx.fillStyle = '#24354f';
  ctx.fillRect(0, VIEW.horizon - 14, VIEW.w, 16);
  for (let x = 6; x < VIEW.w; x += 26) {
    const h = 34 + ((x * 37) % 40);
    if (x > 660 && x < 940) continue; // keep the sun gap open
    pine(ctx, x, VIEW.horizon - 8, h, '#1d2c44');
  }
  // mist bands
  ctx.fillStyle = 'rgba(255,225,205,0.16)';
  for (const [y, h] of [[292, 16], [312, 12]]) {
    ctx.beginPath(); ctx.ellipse(640, y, 720, h, 0, 0, 6.29); ctx.fill();
  }
}

function pine(ctx, x, baseY, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, baseY - h * 0.25, 4, h * 0.25);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.52 - i * 0.12);
    const y = baseY - h * 0.2 - i * h * 0.26;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - h * 0.42);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath(); ctx.fill();
  }
}

function water(ctx, state) {
  const g = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  g.addColorStop(0, '#c97e6d');
  g.addColorStop(0.12, '#5e8b8f');
  g.addColorStop(0.45, '#256a76');
  g.addColorStop(1, '#0e3547');
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.horizon, VIEW.w, VIEW.h - VIEW.horizon);
  // sun reflection column
  for (let i = 0; i < 42; i++) {
    const y = VIEW.horizon + 8 + i * 9.4;
    const spread = 26 + i * 3.4;
    const wob = Math.sin(state.time * 2.1 + i * 1.7) * 14;
    const w = spread * (0.45 + ((i * 29) % 10) / 16);
    ctx.fillStyle = `rgba(255,196,120,${0.34 - i * 0.006})`;
    roundRect(ctx, 796 + wob - w / 2, y, w, 3.4, 2);
    ctx.fill();
  }
  // drifting ripple strokes
  ctx.strokeStyle = 'rgba(210,240,235,0.20)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 56; i++) {
    const x = (i * 211 + Math.sin(state.time * 0.6 + i) * 16) % VIEW.w;
    const y = VIEW.horizon + 26 + ((i * 83) % 350);
    const len = 22 + (i % 5) * 13;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 3, x + len, y);
    ctx.stroke();
  }
  // lily pads with one blossom
  const pad = (x, y, r, flower) => {
    ctx.fillStyle = '#2f7d5b';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0.35, 5.9); ctx.fill();
    ctx.fillStyle = '#3f9a6e';
    ctx.beginPath(); ctx.ellipse(x - r * 0.18, y - 2, r * 0.72, r * 0.25, 0, 0.35, 5.9); ctx.fill();
    if (flower) {
      ctx.fillStyle = '#ffb7c9';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.28;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 7, y - 8 + Math.sin(a) * 3, 7, 4.4, a, 0, 6.29);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(x, y - 8, 4, 0, 6.29); ctx.fill();
    }
  };
  pad(560, 648, 40, true); pad(640, 676, 30, false); pad(1140, 620, 44, false);
  pad(1046, 668, 30, true); pad(470, 690, 26, false);
  // reeds at the right shore
  ctx.strokeStyle = '#1f5c46';
  ctx.lineWidth = 4;
  for (let i = 0; i < 16; i++) {
    const x = 1196 + (i % 8) * 11;
    const h = 74 + ((i * 43) % 58);
    const sway = Math.sin(state.time * 1.3 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x, 720);
    ctx.quadraticCurveTo(x + sway, 720 - h * 0.6, x + sway * 1.8, 720 - h);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = '#7a4a2b';
      roundRect(ctx, x + sway * 1.8 - 4, 720 - h - 22, 8, 26, 4); ctx.fill();
    }
  }
}

export function drawFish(ctx, x, y, len, species, opts = {}) {
  const flip = opts.flip ? -1 : 1;
  const h = len * (species.id === 'eel' ? 0.2 : species.id === 'pike' ? 0.3 : 0.42);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(opts.angle || 0);
  ctx.scale(flip, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  const wiggle = Math.sin(opts.wiggle || 0) * len * 0.05;
  // tail
  ctx.fillStyle = opts.shadow ? '#0b2c3a' : species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.68, -h * 0.85 + wiggle, -len * 0.62, -h * 0.1 + wiggle);
  ctx.quadraticCurveTo(-len * 0.7, h * 0.55 + wiggle, -len * 0.42, h * 0.18);
  ctx.closePath(); ctx.fill();
  // body
  const body = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  if (opts.shadow) { body.addColorStop(0, '#0e3444'); body.addColorStop(1, '#0b2c3a'); }
  else { body.addColorStop(0, species.body); body.addColorStop(0.62, species.body); body.addColorStop(1, species.belly); }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.28, -h * 0.4);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.12, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, h * 0.16, len * 0.26, h * 0.42);
  ctx.quadraticCurveTo(-len * 0.12, h * 0.6, -len * 0.46, 0);
  ctx.closePath(); ctx.fill();
  if (!opts.shadow) {
    // dorsal + pectoral fins
    ctx.fillStyle = species.fin;
    ctx.beginPath();
    ctx.moveTo(-len * 0.16, -h * 0.42);
    ctx.quadraticCurveTo(len * 0.02, -h * 0.95, len * 0.2, -h * 0.4);
    ctx.quadraticCurveTo(0, -h * 0.3, -len * 0.16, -h * 0.42);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(len * 0.08, h * 0.3, len * 0.13, h * 0.2, 0.7, 0, 6.29);
    ctx.fill();
    drawPattern(ctx, len, h, species);
    // gill + eye + mouth
    ctx.strokeStyle = 'rgba(20,40,50,0.35)';
    ctx.lineWidth = Math.max(1.6, len * 0.014);
    ctx.beginPath();
    ctx.arc(len * 0.26, 0, h * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.13, Math.max(3, len * 0.045), 0, 6.29); ctx.fill();
    ctx.fillStyle = '#14242e';
    ctx.beginPath(); ctx.arc(len * 0.395, -h * 0.13, Math.max(1.8, len * 0.026), 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,50,0.55)';
    ctx.beginPath();
    ctx.arc(len * 0.47, h * 0.08, len * 0.045, 0.4, 2.2);
    ctx.stroke();
    if (species.pattern === 'whiskers') {
      ctx.strokeStyle = '#dfe7ff';
      ctx.lineWidth = 2.4;
      for (const s of [1, -1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, h * 0.1 * s);
        ctx.quadraticCurveTo(len * 0.66, h * 0.3 * s, len * 0.74, h * 0.12 * s);
        ctx.stroke();
      }
      // the lantern lure that names it
      ctx.strokeStyle = '#39477e';
      ctx.beginPath();
      ctx.moveTo(len * 0.3, -h * 0.42);
      ctx.quadraticCurveTo(len * 0.44, -h * 0.95, len * 0.58, -h * 0.8);
      ctx.stroke();
      const lure = ctx.createRadialGradient(len * 0.58, -h * 0.78, 1, len * 0.58, -h * 0.78, len * 0.16);
      lure.addColorStop(0, 'rgba(255,230,160,0.95)');
      lure.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = lure;
      ctx.beginPath(); ctx.arc(len * 0.58, -h * 0.78, len * 0.16, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(len * 0.58, -h * 0.78, Math.max(3, len * 0.035), 0, 6.29); ctx.fill();
    }
  }
  ctx.restore();
}

function drawPattern(ctx, len, h, species) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.28, -h * 0.4);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.12, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, h * 0.16, len * 0.26, h * 0.42);
  ctx.quadraticCurveTo(-len * 0.12, h * 0.6, -len * 0.46, 0);
  ctx.closePath(); ctx.clip();
  if (species.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(146,64,20,0.5)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.3 + i * len * 0.17, -h / 2, len * 0.07, h);
  } else if (species.pattern === 'lace' || species.pattern === 'speckle') {
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = 0; i < 22; i++) {
      const x = -len * 0.4 + ((i * 53) % 80) / 100 * len;
      const y = -h * 0.32 + ((i * 31) % 60) / 100 * h;
      ctx.beginPath(); ctx.arc(x, y, Math.max(1.6, len * 0.016), 0, 6.29); ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(150,104,20,0.55)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.34 + i * len * 0.14, -h * 0.22 + r * h * 0.24, len * 0.075, 0.15, 2.9);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'stars') {
    ctx.fillStyle = '#fff7c9';
    for (let i = 0; i < 7; i++) {
      const x = -len * 0.32 + i * len * 0.11;
      const y = Math.sin(i * 2.2) * h * 0.16;
      ctx.beginPath(); ctx.arc(x, y, Math.max(2, len * 0.024), 0, 6.29); ctx.fill();
    }
  } else if (species.pattern === 'ribbon' || species.pattern === 'aurora') {
    const bands = species.pattern === 'aurora'
      ? ['rgba(94,234,212,0.55)', 'rgba(167,139,250,0.5)', 'rgba(255,209,102,0.5)']
      : ['rgba(255,209,255,0.55)', 'rgba(94,234,212,0.4)'];
    bands.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-len * 0.5, -h * 0.2 + i * h * 0.24);
      ctx.quadraticCurveTo(0, -h * 0.45 + i * h * 0.3, len * 0.55, -h * 0.1 + i * h * 0.24);
      ctx.lineTo(len * 0.55, h * 0.05 + i * h * 0.24);
      ctx.quadraticCurveTo(0, -h * 0.28 + i * h * 0.3, -len * 0.5, -h * 0.02 + i * h * 0.24);
      ctx.closePath(); ctx.fill();
    });
  }
  ctx.restore();
}

function lantern(ctx, x, y, s, time, bright) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 64 * s * bright);
  glow.addColorStop(0, 'rgba(255,205,120,0.75)');
  glow.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 64 * s * bright, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5b3a24';
  roundRect(ctx, x - 11 * s, y - 20 * s, 22 * s, 6 * s, 3 * s); ctx.fill();
  roundRect(ctx, x - 11 * s, y + 14 * s, 22 * s, 6 * s, 3 * s); ctx.fill();
  const body = ctx.createLinearGradient(x, y - 16 * s, x, y + 16 * s);
  body.addColorStop(0, '#ffe9b0');
  body.addColorStop(0.5, '#ffb85c');
  body.addColorStop(1, '#f08c3c');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(x, y, 15 * s, 17 * s, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(146,80,30,0.65)';
  ctx.lineWidth = 1.6 * s;
  for (const dx of [-9, -4.5, 0, 4.5, 9]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 15 * s);
    ctx.quadraticCurveTo(x + dx * 1.5 * s, y, x + dx * s, y + 15 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.ellipse(x, y + Math.sin(time * 7 + x) * 1.2, 5 * s, 8 * s, 0, 0, 6.29);
  ctx.fill();
}

function dockAndFisher(ctx, state) {
  const bright = 1 + state.gear.lantern * 0.22;
  // dock posts into the water
  ctx.fillStyle = '#4a3220';
  for (const [x, y] of [[70, 560], [210, 585], [352, 600]]) ctx.fillRect(x, y, 20, 130);
  // dock deck with perspective
  const deck = ctx.createLinearGradient(0, 492, 0, 640);
  deck.addColorStop(0, '#9a6b42');
  deck.addColorStop(1, '#6e4a2c');
  ctx.fillStyle = deck;
  ctx.beginPath();
  ctx.moveTo(0, 500); ctx.lineTo(398, 540); ctx.lineTo(398, 588); ctx.lineTo(0, 560);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,20,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    ctx.beginPath();
    ctx.moveTo(t * 398, 500 + t * 40);
    ctx.lineTo(t * 398, 560 + t * 28);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 530); ctx.lineTo(398, 564); ctx.stroke();
  // front face
  ctx.fillStyle = '#54381f';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.lineTo(398, 588); ctx.lineTo(398, 640); ctx.lineTo(0, 620);
  ctx.closePath(); ctx.fill();
  // crate + bucket with a caught fish tail
  ctx.fillStyle = '#7d5733';
  roundRect(ctx, 52, 452, 74, 54, 5); ctx.fill();
  ctx.strokeStyle = '#54381f'; ctx.lineWidth = 4;
  ctx.strokeRect(56, 456, 66, 46);
  ctx.beginPath(); ctx.moveTo(56, 479); ctx.lineTo(122, 479); ctx.stroke();
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.moveTo(150, 470); ctx.lineTo(196, 470); ctx.lineTo(190, 512); ctx.lineTo(156, 512);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9fd8e8';
  ctx.beginPath(); ctx.ellipse(173, 470, 23, 6, 0, 0, 6.29); ctx.fill();
  drawFish(ctx, 176, 462, 44, { id: 'perch', body: '#f2a65a', belly: '#ffe3b3', fin: '#c96f2e', pattern: 'stripes' },
    { angle: -0.9, wiggle: state.time * 6 });
  // lantern posts + string of lanterns
  ctx.fillStyle = '#3d2a18';
  ctx.fillRect(96, 300, 10, 212);
  ctx.fillRect(368, 392, 9, 158);
  ctx.strokeStyle = 'rgba(40,28,18,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(101, 304);
  ctx.quadraticCurveTo(238, 372, 372, 396);
  ctx.stroke();
  const stringAt = (t) => {
    const x = (1 - t) * (1 - t) * 101 + 2 * (1 - t) * t * 238 + t * t * 372;
    const y = (1 - t) * (1 - t) * 304 + 2 * (1 - t) * t * 372 + t * t * 396;
    return [x, y];
  };
  for (const t of [0.16, 0.42, 0.68, 0.92]) {
    const [x, y] = stringAt(t);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 14); ctx.stroke();
    lantern(ctx, x, y + 34, 0.92, state.time + t * 9, bright);
  }
  lantern(ctx, 101, 282, 1.15, state.time, bright);
  drawFisher(ctx, state);
}

function drawFisher(ctx, state) {
  const feetY = 528;
  const lean = state.phase === 'reel' ? -7 : state.charging ? 5 : 0;
  const hipX = 262 + lean, hipY = feetY - 86;
  const shoulderX = 270 + lean * 1.6, shoulderY = hipY - 74;
  // shadow
  ctx.fillStyle = 'rgba(30,20,12,0.35)';
  ctx.beginPath(); ctx.ellipse(268, feetY + 8, 62, 11, 0, 0, 6.29); ctx.fill();
  // legs + boots
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hipX - 6, hipY); ctx.lineTo(244, feetY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 10, hipY); ctx.lineTo(292, feetY - 6); ctx.stroke();
  ctx.fillStyle = '#4a3220';
  roundRect(ctx, 222, feetY - 12, 36, 13, 5); ctx.fill();
  roundRect(ctx, 278, feetY - 10, 38, 13, 5); ctx.fill();
  // coat
  const coat = ctx.createLinearGradient(shoulderX - 30, shoulderY, shoulderX + 34, hipY + 30);
  coat.addColorStop(0, '#2a9d8f');
  coat.addColorStop(1, '#1d6f66');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 27, shoulderY);
  ctx.quadraticCurveTo(shoulderX + 4, shoulderY - 16, shoulderX + 28, shoulderY + 4);
  ctx.lineTo(hipX + 30, hipY + 34);
  ctx.quadraticCurveTo(hipX, hipY + 46, hipX - 32, hipY + 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4a259';
  ctx.fillRect(hipX - 29, hipY + 12, 58, 9); // belt
  ctx.fillStyle = '#ffe3b3';
  ctx.fillRect(hipX - 6, hipY + 12, 13, 9);
  // scarf
  ctx.fillStyle = '#e76f51';
  ctx.beginPath(); ctx.ellipse(shoulderX + 2, shoulderY - 4, 24, 11, 0.15, 0, 6.29); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(shoulderX - 14, shoulderY + 2);
  ctx.quadraticCurveTo(shoulderX - 34, shoulderY + 34 + Math.sin(state.time * 2.4) * 4, shoulderX - 22, shoulderY + 58);
  ctx.lineTo(shoulderX - 4, shoulderY + 52);
  ctx.quadraticCurveTo(shoulderX - 12, shoulderY + 26, shoulderX - 2, shoulderY + 4);
  ctx.closePath(); ctx.fill();
  // head + hat
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(shoulderX + 6, shoulderY - 34, 21, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5b3a24';
  ctx.beginPath(); ctx.arc(shoulderX - 6, shoulderY - 30, 15, 1.2, 3.6); ctx.fill(); // hair
  ctx.fillStyle = '#14242e';
  ctx.beginPath(); ctx.arc(shoulderX + 17, shoulderY - 36, 2.8, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#b9703f';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(shoulderX + 15, shoulderY - 26, 6, 0.3, 1.7); ctx.stroke();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(shoulderX + 4, shoulderY - 50, 40, 10, -0.06, 0, 6.29); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(shoulderX - 20, shoulderY - 50);
  ctx.quadraticCurveTo(shoulderX + 2, shoulderY - 86, shoulderX + 27, shoulderY - 50);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e76f51';
  ctx.fillRect(shoulderX - 19, shoulderY - 56, 47, 8);
  // arms to the rod grip
  const gripX = 322 + lean, gripY = 424;
  ctx.strokeStyle = '#22776c';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 18, shoulderY + 14);
  ctx.quadraticCurveTo(shoulderX + 48, shoulderY + 52, gripX - 16, gripY + 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(shoulderX + 8, shoulderY + 22);
  ctx.quadraticCurveTo(shoulderX + 40, shoulderY + 66, gripX + 4, gripY - 4);
  ctx.stroke();
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(gripX - 14, gripY + 12, 8, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX + 5, gripY - 5, 8, 0, 6.29); ctx.fill();
  // rod, bent by charge or tension
  const bend = state.charging ? state.power * 46
    : state.phase === 'reel' ? state.tension * 54
    : state.phase === 'caught' ? 18 : 8;
  ctx.strokeStyle = '#6e4a2c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(gripX - 34, gripY + 34);
  ctx.quadraticCurveTo(gripX + 60, gripY - 74 + bend * 0.3, ROD_TIP.x, ROD_TIP.y + bend * 0.55);
  ctx.stroke();
  ctx.strokeStyle = '#a9743f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(gripX - 34, gripY + 34);
  ctx.quadraticCurveTo(gripX + 60, gripY - 74 + bend * 0.3, ROD_TIP.x, ROD_TIP.y + bend * 0.55);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c9ced6';
  ctx.beginPath(); ctx.arc(gripX - 2, gripY + 20, 13, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5b6472';
  ctx.beginPath(); ctx.arc(gripX - 2, gripY + 20, 6, 0, 6.29); ctx.fill();
  state.rodTipNow = { x: ROD_TIP.x, y: ROD_TIP.y + bend * 0.55 };
}

function lineAndBobber(ctx, state) {
  const tip = state.rodTipNow || ROD_TIP;
  ctx.strokeStyle = 'rgba(245,250,255,0.92)';
  ctx.lineWidth = 2;
  if (state.phase === 'caught' && state.fish) {
    const fx = 470, fy = 336 + Math.sin(state.time * 2.2) * 5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, Math.min(tip.y, fy) - 26, fx + 34, fy - 34);
    ctx.stroke();
    drawFish(ctx, fx, fy, 196, state.fish.species, { angle: -0.32, wiggle: state.time * 7 });
    return;
  }
  if (!state.bobber) {
    if (state.phase === 'aim') {
      // dangling lure + aim marker + cast arc preview
      const lureX = tip.x + 26, lureY = tip.y + 74 + Math.sin(state.time * 2) * 5;
      ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(lureX, lureY); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(lureX, lureY + 7, 6, 0, 6.29); ctx.fill();
      const ax = clamp(state.aimX, 470, 1210);
      const ay = clamp(state.mouse.y, 400, 660);
      ctx.strokeStyle = 'rgba(255,225,160,0.85)';
      ctx.setLineDash([7, 8]);
      ctx.beginPath(); ctx.ellipse(ax, ay, 44 + Math.sin(state.time * 4) * 5, 13, 0, 0, 6.29); ctx.stroke();
      ctx.setLineDash([]);
      if (state.charging) {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.setLineDash([3, 9]);
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const x = tip.x + (ax - tip.x) * t;
          const y = tip.y + (ay - tip.y) * t - Math.sin(t * Math.PI) * (60 + state.power * 130);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    return;
  }
  const b = state.bobber;
  const sag = state.phase === 'reel' ? 8 : 44;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y);
  ctx.stroke();
  if (state.phase !== 'reel') {
    const bobY = b.y + (state.phase === 'wait' ? Math.sin(state.time * 3.4) * 3 : 0)
      + (state.phase === 'bite' ? 7 : 0);
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(b.x, bobY, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.arc(b.x, bobY, 9, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(b.x - 2, bobY - 20, 4, 12);
    if (state.phase === 'bite') {
      ctx.fillStyle = '#ffd166';
      ctx.font = '900 54px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(90,40,10,0.85)';
      ctx.lineWidth = 7;
      ctx.strokeText('!', b.x, bobY - 42);
      ctx.fillText('!', b.x, bobY - 42);
    }
  }
}

function shadowsAndEffects(ctx, state) {
  const alpha = 0.27 + state.gear.lantern * 0.08;
  for (const s of state.shadows) {
    drawFish(ctx, s.x, s.y, s.size * 1.75, s.species, {
      shadow: true, alpha, flip: s.dir < 0, wiggle: state.time * 5 + s.phase,
    });
  }
  if (state.phase === 'reel' && state.fish) {
    const f = state.fish;
    drawFish(ctx, f.x, f.y, 74 + f.kg * 17, f.species, {
      flip: true, angle: Math.sin(state.time * 5) * 0.16 - 0.08, wiggle: state.time * 11,
    });
  }
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(220,245,240,${0.55 * r.life})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, 6.29); ctx.stroke();
  }
  for (const p of state.splashes) {
    ctx.fillStyle = `rgba(235,250,255,${clamp(p.life, 0, 1)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 6.29); ctx.fill();
  }
  for (const p of state.sparks) {
    ctx.fillStyle = `rgba(255,214,120,${clamp(p.life, 0, 1)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, 0, 6.29); ctx.fill();
  }
  // rocky islet with its own lantern, mid-right
  ctx.fillStyle = '#3c4a5e';
  ctx.beginPath();
  ctx.moveTo(1006, 452); ctx.lineTo(1052, 414); ctx.lineTo(1118, 420); ctx.lineTo(1158, 452);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#54657c';
  ctx.beginPath();
  ctx.moveTo(1030, 452); ctx.lineTo(1066, 424); ctx.lineTo(1110, 428); ctx.lineTo(1136, 452);
  ctx.closePath(); ctx.fill();
  pine(ctx, 1096, 424, 74, '#1d3a34');
  ctx.fillStyle = '#3d2a18';
  ctx.fillRect(1038, 356, 7, 66);
  lantern(ctx, 1042, 340, 0.95, state.time + 3, 1 + state.gear.lantern * 0.22);
  ctx.fillStyle = 'rgba(255,196,120,0.28)';
  for (let i = 0; i < 7; i++) {
    roundRect(ctx, 1024 + Math.sin(state.time * 2 + i * 2) * 8, 458 + i * 11, 38 - i * 3, 3, 2);
    ctx.fill();
  }
}

export function renderScene(ctx, state) {
  skyAndMountains(ctx, state);
  water(ctx, state);
  shadowsAndEffects(ctx, state);
  dockAndFisher(ctx, state);
  lineAndBobber(ctx, state);
  const vignette = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vignette.addColorStop(0, 'rgba(10,16,34,0)');
  vignette.addColorStop(1, 'rgba(10,16,34,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

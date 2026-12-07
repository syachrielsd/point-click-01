// scene.js — paints the lamp room. One job: everything the eye sees
// except Mara (character.js), the hotspot hints (hotspots.js) and the
// HUD text (dialogue.js / inventory.js). Dusk blues against warm lamp
// amber, painted in layered gradients and soft shapes — no borrowed art,
// every pixel drawn by these functions.

import { FLOOR_Y } from './state.js';

export const W = 1280;
export const H = 720;
export const HUD_Y = 600;

// Window openings in the back wall: [x, y, w, h] with arched tops.
const WINDOWS = [
  [70, 60, 230, 360],
  [500, 50, 280, 370],
  [980, 60, 230, 360],
];

// Pre-seeded grain specks so the paint has a hand-worked texture.
const GRAIN = Array.from({ length: 260 }, (_, i) => ({
  x: (i * 7919) % W,
  y: (i * 104729) % HUD_Y,
  r: 0.6 + ((i * 37) % 10) / 12,
  a: 0.02 + ((i * 13) % 10) / 220,
}));

function skyGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, '#131b31');
  g.addColorStop(0.45, '#2a3a5e');
  g.addColorStop(0.75, '#6b4a63');
  g.addColorStop(0.92, '#c96a2e');
  g.addColorStop(1, '#e8833a');
  return g;
}

function drawSkyAndSea(ctx, t, lit) {
  ctx.fillStyle = skyGradient(ctx);
  ctx.fillRect(0, 0, W, 430);
  // Storm clouds, drifting slowly, darker bellies lit from below.
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * (8 + i * 2)) % (W + 360)) - 180;
    const cy = 30 + i * 34;
    const cw = 300 + (i % 3) * 90;
    ctx.fillStyle = i % 2 ? 'rgba(24, 30, 54, 0.75)' : 'rgba(44, 52, 84, 0.7)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 34 + (i % 3) * 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(201, 106, 46, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 26, cw / 2.4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The sea: dark teal with amber road where the sun went down.
  const sea = ctx.createLinearGradient(0, 300, 0, 430);
  sea.addColorStop(0, '#274b5c');
  sea.addColorStop(0.5, '#122c38');
  sea.addColorStop(1, '#0a1c26');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, W, 130);
  ctx.fillStyle = 'rgba(232, 131, 58, 0.28)';
  ctx.fillRect(540, 300, 220, 130);
  for (let i = 0; i < 14; i++) {
    const wy = 312 + i * 8;
    const wob = Math.sin(t * 1.4 + i * 1.7) * 14;
    ctx.strokeStyle = `rgba(190, 220, 230, ${0.10 + (i % 3) * 0.04})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60 + wob, wy);
    ctx.bezierCurveTo(400 + wob, wy - 5, 820 - wob, wy + 5, 1220 - wob, wy);
    ctx.stroke();
  }
  // (The ferry is painted after the windows, in drawScene — the window
  // glass is opaque, so anything drawn here would be hidden behind it.)
}

function drawFerry(ctx, t) {
  const bob = Math.sin(t * 0.9) * 3;
  const fx = 1010;
  const fy = 352 + bob;
  ctx.fillStyle = '#0b1520';
  ctx.beginPath();
  ctx.moveTo(fx - 70, fy);
  ctx.lineTo(fx + 70, fy);
  ctx.lineTo(fx + 52, fy + 16);
  ctx.lineTo(fx - 52, fy + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(fx - 42, fy - 26, 84, 26);
  ctx.fillRect(fx - 20, fy - 44, 40, 18);
  ctx.fillStyle = 'rgba(255, 190, 90, 0.95)';
  for (let i = 0; i < 5; i++) ctx.fillRect(fx - 36 + i * 15, fy - 20, 8, 9);
  ctx.fillStyle = 'rgba(255, 190, 90, 0.5)';
  ctx.beginPath();
  ctx.arc(fx, fy - 52, 5 + Math.sin(t * 2) * 1.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoom(ctx) {
  // Back wall: deep blue-grey timber with vertical planks.
  const wall = ctx.createLinearGradient(0, 0, 0, HUD_Y);
  wall.addColorStop(0, '#232c42');
  wall.addColorStop(1, '#2e3852');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, HUD_Y);
  ctx.strokeStyle = 'rgba(10, 14, 26, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HUD_Y);
    ctx.stroke();
  }
  // Wainscot rail.
  ctx.fillStyle = '#1b2233';
  ctx.fillRect(0, 440, W, 10);
  ctx.fillStyle = 'rgba(201, 151, 63, 0.5)';
  ctx.fillRect(0, 448, W, 2);
  // Floor: warm boards in perspective, catching the lamp's warmth.
  const floor = ctx.createLinearGradient(0, 450, 0, HUD_Y);
  floor.addColorStop(0, '#4a3423');
  floor.addColorStop(1, '#2e2013');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 450, W, HUD_Y - 450);
  ctx.strokeStyle = 'rgba(12, 8, 4, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 462 + i * 20;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x0 = i * 160 - 40;
    ctx.beginPath();
    ctx.moveTo(x0, 450);
    ctx.lineTo(x0 - 60, HUD_Y);
    ctx.stroke();
  }
}

function drawWindow(ctx, x, y, w, h, t, lit) {
  // Glass: the storm outside, clipped to the arch.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 50);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 50);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = skyGradient(ctx);
  ctx.fillRect(x, y - 40, w, h + 40);
  ctx.fillStyle = '#122c38';
  ctx.fillRect(x, y + h - 120, w, 120);
  ctx.fillStyle = 'rgba(232, 131, 58, 0.25)';
  ctx.fillRect(x + w / 2 - 60, y + h - 120, 120, 120);
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = '#171d2e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 50);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 50);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 8);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // Sill.
  ctx.fillStyle = '#1b2233';
  ctx.fillRect(x - 12, y + h, w + 24, 12);
  ctx.fillStyle = 'rgba(201, 151, 63, 0.55)';
  ctx.fillRect(x - 12, y + h, w + 24, 2);
}

// The tide chart: a pinned paper, its corner lifted — the crank handle
// hides behind it.
function drawChart(ctx, state) {
  const revealed = state.flags.crankRevealed;
  ctx.save();
  ctx.translate(400, 205);
  ctx.rotate(revealed ? -0.06 : 0.01);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(-70, -90, 140, 180);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(-70, 80, 140, 10);
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2;
  ctx.strokeRect(-70, -90, 140, 180);
  ctx.fillStyle = '#2c3a5e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE TABLE', 0, -62);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('dawn  05:12', 0, -38);
  ctx.fillText('dusk  18:47', 0, -20);
  ctx.strokeStyle = '#7a5a3a';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const yy = -8 + i * 11;
    ctx.moveTo(-52, yy);
    ctx.quadraticCurveTo(-26, yy - 10 + (i % 2) * 12, 0, yy);
    ctx.quadraticCurveTo(26, yy + 10 - (i % 2) * 12, 52, yy);
  }
  ctx.stroke();
  ctx.fillStyle = '#8a2f2f';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('FERRY AT DAWN', 0, 66);
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(-58, -78, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (revealed && !state.flags.hasCrank) {
    // The handle's brass grip peeking from behind the lifted paper.
    ctx.fillStyle = '#c9973f';
    ctx.beginPath();
    ctx.arc(338, 268, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a2a';
    ctx.fillRect(332, 268, 12, 26);
  }
}

// The footlocker: iron-banded, padlocked until the Brass Key opens it.
function drawLocker(ctx, state) {
  const open = state.flags.lockerOpen;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(210, 588, 110, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(110, 500, 200, 82);
  ctx.fillStyle = '#6d4c31';
  ctx.fillRect(110, 500, 200, 16);
  ctx.strokeStyle = '#2e2013';
  ctx.lineWidth = 2;
  for (let x = 150; x < 310; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 500);
    ctx.lineTo(x, 582);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a3a3f';
  ctx.fillRect(126, 500, 14, 82);
  ctx.fillRect(280, 500, 14, 82);
  if (open) {
    // The lid stands open behind the chest, hinged at its back edge.
    ctx.fillStyle = '#7a5a3a';
    ctx.save();
    ctx.translate(110, 500);
    ctx.rotate(-1.25);
    ctx.fillRect(0, -14, 200, 14);
    ctx.restore();
    ctx.fillStyle = '#1c130a';
    ctx.fillRect(122, 512, 176, 60);
    if (!state.flags.hasOilCan) {
      // The oil can, waiting in the dark of the chest.
      ctx.fillStyle = '#b08a3a';
      ctx.fillRect(180, 528, 44, 34);
      ctx.fillStyle = '#8a6a2a';
      ctx.beginPath();
      ctx.moveTo(224, 536);
      ctx.lineTo(248, 522);
      ctx.lineTo(248, 530);
      ctx.lineTo(224, 544);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8c96a';
      ctx.fillRect(192, 520, 18, 10);
    }
  } else {
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(110, 486, 200, 14);
    // Padlock.
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(196, 500, 28, 24);
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(210, 500, 11, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#3a2c1c';
    ctx.beginPath();
    ctx.arc(210, 512, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The great lens: concentric brass rings and fluted glass, the room's
// focal point. It burns amber once the lamp is lit.
function drawLens(ctx, state, t) {
  const lit = state.flags.lampLit;
  const cx = 640;
  const cy = 300;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(cx, 596, 120, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pedestal.
  const ped = ctx.createLinearGradient(600, 470, 700, 600);
  ped.addColorStop(0, '#4a3a28');
  ped.addColorStop(1, '#241a10');
  ctx.fillStyle = ped;
  ctx.fillRect(598, 470, 84, 126);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(590, 462, 100, 10);
  ctx.fillRect(590, 588, 100, 8);
  // Brass housing ring.
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.arc(cx, cy, 148, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(cx, cy, 140, 0, Math.PI * 2);
  ctx.fill();
  // Glass: concentric flutes, dim blue-grey until lit.
  const glass = ctx.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, 132);
  if (lit) {
    glass.addColorStop(0, '#fff3c4');
    glass.addColorStop(0.4, '#ffb347');
    glass.addColorStop(1, '#c96a2e');
  } else {
    glass.addColorStop(0, '#5a6a8a');
    glass.addColorStop(0.6, '#3a4a68');
    glass.addColorStop(1, '#22304e');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(cx, cy, 132, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? 'rgba(255, 220, 140, 0.7)' : 'rgba(180, 200, 230, 0.28)';
  ctx.lineWidth = 3;
  for (let r = 28; r <= 126; r += 24) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = lit ? 'rgba(255, 230, 160, 0.55)' : 'rgba(180, 200, 230, 0.18)';
  ctx.lineWidth = 2;
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 20, cy + Math.sin(ang) * 20);
    ctx.lineTo(cx + Math.cos(ang) * 130, cy + Math.sin(ang) * 130);
    ctx.stroke();
  }
  // The reservoir hatch at the lens base.
  ctx.fillStyle = '#6d4c31';
  ctx.fillRect(612, 428, 56, 26);
  ctx.fillStyle = state.flags.reservoirFilled ? '#3a6a4a' : '#8a2f2f';
  ctx.beginPath();
  ctx.arc(640, 441, 7, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.5)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 320, cy - 320, 640, 640);
  }
}

// The winding mechanism bolted to the pedestal's side.
function drawCrank(ctx, state, t) {
  const fitted = state.flags.crankFitted;
  const turns = state.flags.crankTurns;
  ctx.fillStyle = '#3a3a3f';
  ctx.fillRect(700, 480, 74, 96);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(700, 480, 74, 8);
  ctx.fillRect(700, 568, 74, 8);
  ctx.fillStyle = '#2a2a2e';
  ctx.beginPath();
  ctx.arc(737, 528, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(737, 528, 8, 0, Math.PI * 2);
  ctx.fill();
  if (fitted) {
    // The handle turns a little further with every wind.
    const ang = turns * 1.9 + (state.mara.walking ? 0 : Math.sin(t * 0.6) * 0.02);
    ctx.save();
    ctx.translate(737, 528);
    ctx.rotate(ang);
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(34, 0);
    ctx.stroke();
    ctx.fillStyle = '#8a6a2a';
    ctx.fillRect(28, -6, 14, 26);
    ctx.restore();
    // Wind progress: three brass ticks that fill in.
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < turns ? '#ffb347' : 'rgba(255, 179, 71, 0.25)';
      ctx.beginPath();
      ctx.arc(712 + i * 25, 592, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#8a6a2a';
    ctx.beginPath();
    ctx.arc(737, 528, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Captain Beak, the old gull on the sill, in his captain's cap.
function drawGull(ctx, state, t) {
  const bob = Math.sin(t * 1.8) * 2;
  const x = 232;
  const y = 398 + bob;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, 424, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#e8e8e2';
  ctx.beginPath();
  ctx.ellipse(x, y, 26, 20, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#b8bcc4';
  ctx.beginPath();
  ctx.ellipse(x - 6, y + 2, 20, 11, -0.35, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = '#f2f2ec';
  ctx.beginPath();
  ctx.arc(x + 20, y - 18, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8833a';
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 20);
  ctx.lineTo(x + 46, y - 15);
  ctx.lineTo(x + 30, y - 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#14181f';
  ctx.beginPath();
  ctx.arc(x + 24, y - 21, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Captain's cap.
  ctx.fillStyle = '#f2f2ec';
  ctx.fillRect(x + 6, y - 36, 30, 7);
  ctx.fillStyle = '#2c3a5e';
  ctx.fillRect(x + 8, y - 42, 26, 7);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(x + 6, y - 36, 30, 2);
  // Legs.
  ctx.strokeStyle = '#e8833a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 18);
  ctx.lineTo(x - 8, y + 26);
  ctx.moveTo(x + 6, y + 18);
  ctx.lineTo(x + 6, y + 26);
  ctx.stroke();
}

export function drawRain(ctx, state, t) {
  ctx.strokeStyle = 'rgba(180, 200, 230, 0.28)';
  ctx.lineWidth = 1.4;
  for (const drop of state.rain) {
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 3, drop.y + drop.len);
    ctx.stroke();
  }
}

export function drawBeam(ctx, state, t) {
  const lit = state.flags.lampLit;
  if (!lit) return;
  const cx = 640;
  const cy = 300;
  // A slow sweep across the sea, the way a real lamp turns.
  state.beamAngle += 0.12 * (1 / 60);
  const a = -0.9 + Math.sin(state.beamAngle * 0.5) * 0.9;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255, 190, 90, 0.16)';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a - 0.1) * 900, cy + Math.sin(a - 0.1) * 900);
  ctx.lineTo(cx + Math.cos(a + 0.1) * 900, cy + Math.sin(a + 0.1) * 900);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 140, 0.10)';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a + Math.PI - 0.08) * 700, cy + Math.sin(a + Math.PI - 0.08) * 700);
  ctx.lineTo(cx + Math.cos(a + Math.PI + 0.08) * 700, cy + Math.sin(a + Math.PI + 0.08) * 700);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 340, 260, 640, 340, 760);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(5, 8, 16, 0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HUD_Y);
  ctx.fillStyle = 'rgba(201, 151, 63, 0.10)';
  for (const s of GRAIN) {
    ctx.globalAlpha = s.a;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(8, 12, 24, 0.72)';
  ctx.fillRect(0, 0, W, HUD_Y);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('L A M P L I G H T', 640, 250);
  ctx.fillStyle = '#e8e8e2';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText("The Keeper's Last Night", 640, 296);
  ctx.fillStyle = '#b8bcc4';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The ferry comes at dawn. The lamp is dark. Light it before the storm takes the night.', 640, 350);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', 640, 420);
}

export function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(10, 10, 4, 0.45)';
  ctx.fillRect(0, 0, W, HUD_Y);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('THE LAMP BURNS', 640, 240);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The ferry answers with three blasts of its horn.', 640, 292);
  ctx.fillStyle = '#e8e8e2';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Mara watches the beam sweep the black water — her last night,', 640, 340);
  ctx.fillText('and the finest light the old lamp ever threw.', 640, 366);
  ctx.fillStyle = '#b8bcc4';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click to keep the lamp burning again', 640, 430);
}

// The full scene, in paint order. Mara is drawn by character.js between
// the room and the rain so she stands in the room, not pasted on top.
export function drawScene(ctx, state, t) {
  drawSkyAndSea(ctx, t, state.flags.lampLit);
  drawRoom(ctx);
  for (const [x, y, w, h] of WINDOWS) drawWindow(ctx, x, y, w, h, t, state.flags.lampLit);
  // The ferry, waiting out in the dark — painted after the windows so it
  // shows through the right window's glass once the lamp burns.
  if (state.flags.lampLit) drawFerry(ctx, t);
  drawChart(ctx, state);
  drawLocker(ctx, state);
  drawLens(ctx, state, t);
  drawCrank(ctx, state, t);
  drawGull(ctx, state, t);
}

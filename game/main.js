// main.js — boot and the game loop. One job: wire the canvas, the
// input and the frame, and hand each frame to the modules that own it.
// Fixed logical resolution 1280x720, DPR-aware backing store, clamped
// delta time, pause on tab-hide. Nothing here knows the puzzle rules.

import { createState, FLOOR_Y, hasItem } from './state.js';
import { AudioEngine } from './audio.js';
import {
  W, H, HUD_Y, drawScene, drawRain, drawBeam, drawVignette, drawTitle, drawEnding,
} from './scene.js';
import { updateMara, drawMara } from './character.js';
import { hotspotAt, hotspotById, drawHotspotHints, drawCursor } from './hotspots.js';
import { drawDialogueBox, setDialogue, gullSpeaks } from './dialogue.js';
import { drawInventory, itemAt } from './inventory.js';
import { actOnHotspot, applyShot } from './puzzles.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const audio = new AudioEngine();

// Rain seeded once so the storm is steady, not re-rolled per frame.
for (let i = 0; i < 90; i++) {
  state.rain.push({
    x: Math.random() * W,
    y: Math.random() * HUD_Y,
    len: 14 + Math.random() * 18,
    speed: 520 + Math.random() * 260,
  });
}

let mouse = { x: null, y: null };
let hovered = null;
let lastTime = performance.now();
let running = true;

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function toLogical(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}

function onMove(e) {
  mouse = toLogical(e);
  hovered = mouse.y < HUD_Y ? hotspotAt(mouse.x, mouse.y) : null;
}

function onClick(e) {
  audio.resume();
  audio.startAmbience();
  const p = toLogical(e);
  if (!state.flags.titleDismissed) {
    state.flags.titleDismissed = true;
    audio.click();
    return;
  }
  if (state.flags.ended) {
    // A fresh night: reset and play again.
    const rain = state.rain;
    const fresh = createState();
    fresh.rain = rain;
    fresh.flags.titleDismissed = true;
    Object.assign(state, fresh);
    setDialogue(state, 'Captain Beak', gullSpeaks(state));
    return;
  }
  // Inventory first: picking an item up.
  if (p.y >= HUD_Y) {
    const item = itemAt(state, p.x, p.y);
    if (item) {
      state.selected = state.selected === item.id ? null : item.id;
      audio.click();
    }
    return;
  }
  const h = hotspotAt(p.x, p.y);
  if (!h) {
    // An empty click is a walk order, not a shrug.
    if (p.y < HUD_Y - 10 && p.y > 420) {
      state.mara.targetX = Math.max(110, Math.min(1190, p.x));
      state.pendingAction = null;
    }
    return;
  }
  state.mara.targetX = h.walkTo;
  state.pendingAction = h.id;
  audio.click();
}

function onKey(e) {
  if (e.code === 'KeyM') {
    audio.setMuted(!audio.muted);
    state.muted = audio.muted;
  }
  if (e.code === 'KeyR' && state.flags.ended) {
    const rain = state.rain;
    const fresh = createState();
    fresh.rain = rain;
    fresh.flags.titleDismissed = true;
    Object.assign(state, fresh);
  }
}

function update(dt) {
  state.time += dt;
  for (const drop of state.rain) {
    drop.y += drop.speed * dt;
    drop.x -= drop.speed * dt * 0.06;
    if (drop.y > HUD_Y) {
      drop.y = -20;
      drop.x = Math.random() * (W + 80);
    }
  }
  const arrived = updateMara(state, dt, audio);
  if (arrived && state.pendingAction) {
    const h = hotspotById(state.pendingAction);
    state.pendingAction = null;
    if (h) actOnHotspot(state, h, state.selected, audio);
  }
}

function render() {
  ctx.clearRect(0, 0, W, H);
  // The HUD band: a dark timber panel under the scene.
  ctx.fillStyle = '#171d2e';
  ctx.fillRect(0, HUD_Y, W, H - HUD_Y);
  ctx.fillStyle = 'rgba(201, 151, 63, 0.6)';
  ctx.fillRect(0, HUD_Y, W, 3);
  drawScene(ctx, state, state.time);
  drawMara(ctx, state, state.time);
  drawRain(ctx, state, state.time);
  drawBeam(ctx, state, state.time);
  drawHotspotHints(ctx, state, hovered, state.time);
  drawVignette(ctx);
  drawDialogueBox(ctx, state);
  drawInventory(ctx, state);
  const cursorPos = state.shotCursor || mouse;
  drawCursor(ctx, cursorPos.x, cursorPos.y, hovered);
  if (!state.flags.titleDismissed) drawTitle(ctx, state);
  if (state.flags.ended) drawEnding(ctx, state);
  if (state.muted) {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.8)';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('muted — press M', 1264, 24);
    ctx.textAlign = 'left';
  }
}

function frame(now) {
  if (!running) return;
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  if (dt > 0.25) dt = 0.25; // tab-away clamp: never simulate a long sleep
  if (dt < 0) dt = 0;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

document.addEventListener('visibilitychange', () => {
  running = !document.hidden;
  if (running) {
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }
});

canvas.addEventListener('pointermove', onMove);
canvas.addEventListener('pointerdown', onClick);
canvas.addEventListener('pointerdown', () => audio.resume());
window.addEventListener('keydown', onKey);
window.addEventListener('resize', fitCanvas);

// Screenshot states: ?shot=cover|locker|crank|ending renders the game
// in a real state the player reaches by playing, for the cover shots.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(state, shot, audio);

fitCanvas();
requestAnimationFrame(frame);

// Test hooks: the playtest reads these, the game never needs them.
window.__lamplight = { state, audio };
window.__shotReady = true;

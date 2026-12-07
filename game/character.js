// character.js — Mara, the keeper. One job: how she looks and how she
// walks. She reads by silhouette: a hooded oilskin cloak, a small hand
// lantern, amber rim light on the storm side. She walks to the clicked
// hotspot and only then does the game answer — that walk is the feel.

import { FLOOR_Y, WALK_SPEED } from './state.js';

// Step toward the target. Returns true on the frame she arrives.
export function updateMara(state, dt, audio) {
  const m = state.mara;
  if (m.targetX === null) {
    m.walking = false;
    return false;
  }
  const dx = m.targetX - m.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    m.x = m.targetX;
    m.targetX = null;
    m.walking = false;
    m.bob = 0;
    return true;
  }
  m.facing = dx > 0 ? 1 : -1;
  m.walking = true;
  m.bob += dt * 11;
  m.x += Math.sign(dx) * step;
  // A soft footstep on every other half-cycle.
  if (audio && Math.sin(m.bob) > 0.92 && !m._stepped) {
    audio.step();
    m._stepped = true;
  } else if (Math.sin(m.bob) < 0.5) {
    m._stepped = false;
  }
  return false;
}

export function drawMara(ctx, state, t) {
  const m = state.mara;
  const x = m.x;
  const y = FLOOR_Y;
  const walk = m.walking ? Math.sin(m.bob) : 0;
  const bobY = m.walking ? Math.abs(Math.cos(m.bob)) * 3 : Math.sin(t * 1.6) * 1.2;

  ctx.save();
  ctx.translate(x, y - bobY);
  ctx.scale(m.facing, 1);

  // Shadow on the boards.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, bobY + 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs: two dark strides under the cloak hem when walking.
  if (m.walking) {
    ctx.strokeStyle = '#1c1a22';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.lineTo(-4 + walk * 9, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - walk * 9, 0);
    ctx.stroke();
  }

  // The cloak: one long bell shape, dark oilskin with an amber rim
  // on the lamp side so she reads against the blue room.
  const cloak = ctx.createLinearGradient(-26, -110, 26, 0);
  cloak.addColorStop(0, '#2e2a3e');
  cloak.addColorStop(0.7, '#1c1a26');
  cloak.addColorStop(1, '#12101a');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.bezierCurveTo(16, -104, 22, -84, 24, -58);
  ctx.bezierCurveTo(26, -34, 30, -14, 30, 0);
  ctx.lineTo(-30, 0);
  ctx.bezierCurveTo(-30, -16, -26, -36, -23, -60);
  ctx.bezierCurveTo(-20, -84, -14, -104, 0, -108);
  ctx.closePath();
  ctx.fill();
  // Amber rim light along the cloak's lamp-facing edge.
  ctx.strokeStyle = state.flags.lampLit ? 'rgba(255, 190, 90, 0.85)' : 'rgba(232, 131, 58, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(2, -106);
  ctx.bezierCurveTo(17, -100, 23, -80, 25, -56);
  ctx.bezierCurveTo(27, -32, 30, -14, 30, -2);
  ctx.stroke();
  // A brass clasp at the throat.
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(4, -88, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Hood and the shadowed face beneath it.
  ctx.fillStyle = '#241f33';
  ctx.beginPath();
  ctx.arc(2, -116, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -118);
  ctx.quadraticCurveTo(2, -140, 18, -118);
  ctx.quadraticCurveTo(10, -104, 2, -104);
  ctx.quadraticCurveTo(-8, -104, -14, -118);
  ctx.closePath();
  ctx.fill();
  // Her face: a sliver of warm skin, two eyes catching the lamp.
  ctx.fillStyle = '#d9a878';
  ctx.beginPath();
  ctx.ellipse(6, -114, 7, 9, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14181f';
  ctx.beginPath();
  ctx.arc(9, -116, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Her hand lantern, swinging gently as she walks.
  const swing = m.walking ? Math.sin(m.bob) * 0.12 : Math.sin(t * 1.2) * 0.05;
  ctx.save();
  ctx.translate(26, -52);
  ctx.rotate(swing);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(4, 12);
  ctx.stroke();
  ctx.fillStyle = '#2a2a2e';
  ctx.fillRect(-2, 12, 16, 20);
  ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#ffb347';
  ctx.fillRect(1, 15, 10, 14);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-4, 10, 20, 3);
  ctx.fillRect(-4, 32, 20, 3);
  const glow = ctx.createRadialGradient(6, 22, 2, 6, 22, 34);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.5)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-28, -12, 68, 68);
  ctx.restore();

  ctx.restore();
}

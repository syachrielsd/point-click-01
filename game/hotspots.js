// hotspots.js — the five things in the room that answer back.
// One job: know where they are, what they are called, and how the
// cursor should look over each. A hotspot that looks usable is a
// promise the game keeps: every one here always does something.

// kind: 'use' (hand) | 'examine' (eye) | 'talk' (speech bubble)
export const HOTSPOTS = [
  { id: 'locker', label: 'Footlocker', x: 105, y: 475, w: 210, h: 115, kind: 'use', walkTo: 330 },
  { id: 'lens', label: 'The Great Lens', x: 590, y: 150, w: 200, h: 300, kind: 'use', walkTo: 520 },
  { id: 'chart', label: 'Tide Chart', x: 330, y: 115, w: 140, h: 185, kind: 'examine', walkTo: 420 },
  { id: 'crank', label: 'Winding Crank', x: 700, y: 465, w: 92, h: 115, kind: 'use', walkTo: 830 },
  { id: 'gull', label: 'Captain Beak', x: 170, y: 350, w: 140, h: 100, kind: 'talk', walkTo: 330 },
];

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}

// The pulse that says "I am usable": a soft amber ring breathing
// around each hotspot, brighter on the one under the cursor.
export function drawHotspotHints(ctx, state, hovered, t) {
  for (const h of HOTSPOTS) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const pulse = 0.5 + Math.sin(t * 2.2 + h.x) * 0.22;
    const isHover = hovered && hovered.id === h.id;
    const alpha = isHover ? 0.85 : 0.28 + pulse * 0.18;
    ctx.strokeStyle = `rgba(255, 179, 71, ${alpha})`;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, h.w / 2 + 6, h.h / 2 + 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small dot at the hotspot's heart so it reads even shrunk.
    ctx.fillStyle = `rgba(255, 179, 71, ${isHover ? 0.9 : 0.45})`;
    ctx.beginPath();
    ctx.arc(cx, cy, isHover ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (isHover) {
      // The name tag, floating just above the hotspot.
      ctx.font = 'bold 15px Georgia, serif';
      const tw = ctx.measureText(h.label).width;
      const tx = Math.max(8, Math.min(1280 - tw - 28, cx - tw / 2 - 10));
      const ty = Math.max(24, h.y - 34);
      ctx.fillStyle = 'rgba(10, 14, 26, 0.88)';
      ctx.fillRect(tx, ty - 20, tw + 20, 26);
      ctx.strokeStyle = 'rgba(201, 151, 63, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tx, ty - 20, tw + 20, 26);
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'left';
      ctx.fillText(h.label, tx + 10, ty - 2);
    }
  }
}

// The cursor is drawn by the game itself so it can be a hand, an eye
// or a speech bubble — and so it shows in the screenshots.
export function drawCursor(ctx, x, y, hovered) {
  if (x === null || y === null) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(10, 14, 26, 0.9)';
  ctx.lineWidth = 4;
  ctx.fillStyle = '#ffe9a8';
  if (!hovered) {
    // Plain arrow.
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 18);
    ctx.lineTo(5, 13);
    ctx.lineTo(9, 21);
    ctx.lineTo(12, 19);
    ctx.lineTo(8, 11);
    ctx.lineTo(14, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hovered.kind === 'talk') {
    // Speech bubble.
    ctx.beginPath();
    ctx.arc(8, -8, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.lineTo(-2, 10);
    ctx.lineTo(8, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#14181f';
    ctx.beginPath();
    ctx.arc(4, -9, 1.4, 0, Math.PI * 2);
    ctx.arc(9, -9, 1.4, 0, Math.PI * 2);
    ctx.arc(14, -9, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (hovered.kind === 'examine') {
    // An eye.
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(8, -14, 22, 0);
    ctx.quadraticCurveTo(8, 14, -6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#14181f';
    ctx.beginPath();
    ctx.arc(8, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(9.5, -1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // A pointing hand.
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -12);
    ctx.quadraticCurveTo(0, -17, 4, -16);
    ctx.quadraticCurveTo(7, -15, 7, -11);
    ctx.lineTo(7, -4);
    ctx.lineTo(11, -8);
    ctx.quadraticCurveTo(15, -11, 17, -7);
    ctx.lineTo(17, 4);
    ctx.quadraticCurveTo(17, 12, 9, 13);
    ctx.lineTo(3, 13);
    ctx.quadraticCurveTo(-2, 12, -2, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

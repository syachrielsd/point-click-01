// inventory.js — the strip at the bottom of the screen. One job: show
// what Mara carries and let her pick an item up to use it. The strip
// opens with exactly two objects (Brass Key, Box of Matches); pickups
// join them as the story unfolds.

export const STRIP = { x: 800, y: 612, w: 464, h: 96, slot: 84, gap: 10 };

export const ITEM_DEFS = {
  key: { name: 'Brass Key', blurb: 'My father’s key. It opens the footlocker.' },
  matches: { name: 'Box of Matches', blurb: 'Six matches left. Enough for one lamp.' },
  oilcan: { name: 'Oil Can', blurb: 'Full and heavy. The lamp has been thirsty.' },
  crank: { name: 'Crank Handle', blurb: 'Brass, cold, eager to turn.' },
};

// Slot geometry for slot i (left to right).
export function slotRect(i) {
  return {
    x: STRIP.x + 14 + i * (STRIP.slot + STRIP.gap),
    y: STRIP.y + 8,
    w: STRIP.slot,
    h: 62,
  };
}

export function itemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return state.inventory[i];
    }
  }
  return null;
}

function drawKeyIcon(ctx, x, y, s) {
  ctx.strokeStyle = '#c9973f';
  ctx.fillStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 8 * s, 7 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - 1 * s);
  ctx.lineTo(x + 16 * s, y - 1 * s);
  ctx.moveTo(x + 16 * s, y - 1 * s);
  ctx.lineTo(x + 16 * s, y + 6 * s);
  ctx.moveTo(x + 11 * s, y - 1 * s);
  ctx.lineTo(x + 11 * s, y + 4 * s);
  ctx.stroke();
}

function drawMatchesIcon(ctx, x, y, s) {
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(x - 14 * s, y - 8 * s, 28 * s, 18 * s);
  ctx.fillStyle = '#e8e8e2';
  ctx.fillRect(x - 14 * s, y - 8 * s, 28 * s, 6 * s);
  ctx.strokeStyle = '#d9c9a3';
  ctx.lineWidth = 2 * s;
  for (let i = 0; i < 3; i++) {
    const mx = x - 8 * s + i * 8 * s;
    ctx.beginPath();
    ctx.moveTo(mx, y + 2 * s);
    ctx.lineTo(mx + 3 * s, y + 12 * s);
    ctx.stroke();
    ctx.fillStyle = '#e8833a';
    ctx.beginPath();
    ctx.arc(mx, y + 1 * s, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOilCanIcon(ctx, x, y, s) {
  ctx.fillStyle = '#b08a3a';
  ctx.fillRect(x - 12 * s, y - 6 * s, 22 * s, 18 * s);
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.moveTo(x + 10 * s, y - 2 * s);
  ctx.lineTo(x + 20 * s, y - 12 * s);
  ctx.lineTo(x + 20 * s, y - 6 * s);
  ctx.lineTo(x + 10 * s, y + 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.fillRect(x - 4 * s, y - 12 * s, 8 * s, 7 * s);
}

function drawCrankIcon(ctx, x, y, s) {
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.arc(x - 4 * s, y, 8 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 4 * s, y);
  ctx.lineTo(x + 16 * s, y);
  ctx.lineTo(x + 16 * s, y + 10 * s);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(x + 12 * s, y + 8 * s, 8 * s, 6 * s);
}

const ICONS = { key: drawKeyIcon, matches: drawMatchesIcon, oilcan: drawOilCanIcon, crank: drawCrankIcon };

export function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(12, 16, 28, 0.92)';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.strokeStyle = 'rgba(201, 151, 63, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = '#c9973f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('CARRYING', STRIP.x + 14, STRIP.y + 88);
  for (let i = 0; i < state.inventory.length; i++) {
    const item = state.inventory[i];
    const r = slotRect(i);
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 179, 71, 0.28)' : 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? '#ffb347' : 'rgba(201, 151, 63, 0.5)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    const draw = ICONS[item.id];
    if (draw) draw(ctx, r.x + r.w / 2, r.y + r.h / 2 + 2, 1.15);
    ctx.fillStyle = selected ? '#ffe9a8' : '#d9d2c2';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_DEFS[item.id].name, r.x + r.w / 2, r.y + r.h - 6);
    ctx.textAlign = 'left';
  }
  // The selected item's blurb, or a quiet hint when nothing is held.
  ctx.fillStyle = 'rgba(255, 233, 168, 0.75)';
  ctx.font = 'italic 13px Georgia, serif';
  const blurb = state.selected
    ? ITEM_DEFS[state.selected].blurb
    : 'Click an object, then click where it belongs.';
  ctx.fillText(blurb, STRIP.x + 120, STRIP.y + 88);
}

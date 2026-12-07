// dialogue.js — every word spoken in the lamp room. One job: the lines
// and the box they sit in. Captain Beak REMEMBERS: his greeting changes
// after each puzzle step, so the room feels like it is listening back.

import { storyStep } from './state.js';
// Beak's lines, indexed by storyStep(): 0 = dark lamp, 1 = locker open,
// 2 = reservoir filled, 3 = mechanism wound, 4 = the lamp burns.
export const GULL_LINES = [
  "Squawk! Storm's coming in sideways, keeper. Lamp's dark and the ferry's due at dawn.",
  "Oil, eh? You always did keep the good stuff under lock and key. The old girl's been thirsty for weeks.",
  "The reservoir's full — she smells like a proper lamp again. Wind her up, keeper. The crank's been waiting.",
  "That's the sound! Music to an old gull's ears. Now strike a light before the dark swallows us whole.",
  "There she burns! The ferry sees us, Mara. Last night — and what a night to end on.",
];

export const MARA_LINES = {
  lockerLocked: "Locked. The brass key my father left me should fit — it's in my pocket.",
  lockerOpen: 'The oil can — full and heavy. The lamp has been thirsty for weeks.',
  lockerEmpty: 'Empty now, save for dust and old charts. Everything useful is out.',
  lensDry: 'The great lens, dark as a held breath. The reservoir below it is dry.',
  lensFilled: 'Oil in the reservoir. Now the mechanism — it needs winding before she will burn.',
  lensLit: 'She burns! The beam is out over the water. The ferry will see us.',
  chartFirst: 'The tide chart. Dawn tide, 05:12 — the ferry. Something brass glints behind the paper…',
  chartAgain: 'Dawn tide, 05:12. The ferry waits for no keeper.',
  crankMissing: 'The winding crank, bare shaft and all. Its handle is somewhere in this room.',
  crankFitted: 'Handle fitted. Three good winds should wake the mechanism.',
  crankWound: 'Wound tight, ticking like a heart. One match is all she needs now.',
  crankPartial: 'The mechanism turns — stiff, but willing. Again.',
  noMatches: 'I need a light. The matches are in my pocket — strike one.',
  wrongItem: "That won't help here. Think, Mara — what does this need?",
  ferry: 'The ferry, out in the black water. Three blasts, when the lamp burns.',
};

export function setDialogue(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function gullSpeaks(state) {
  return GULL_LINES[storyStep(state)];
}

// The dialogue box: always on screen in the HUD band, so every
// screenshot carries a readable line.
export function drawDialogueBox(ctx, state) {
  const x = 16;
  const y = 612;
  const w = 764;
  const h = 96;
  ctx.fillStyle = 'rgba(12, 16, 28, 0.92)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(201, 151, 63, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // Speaker's name tab.
  ctx.fillStyle = '#c9973f';
  ctx.font = 'bold 14px Georgia, serif';
  const name = state.dialogue.speaker;
  const nw = ctx.measureText(name).width;
  ctx.fillRect(x + 12, y - 1, nw + 20, 24);
  ctx.fillStyle = '#14181f';
  ctx.textAlign = 'left';
  ctx.fillText(name, x + 22, y + 16);
  // The line, wrapped to the box.
  ctx.fillStyle = '#f2ede0';
  ctx.font = 'italic 19px Georgia, serif';
  const words = state.dialogue.text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 36 && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, x + 18, y + 48 + i * 24);
  });
  // A small "continue" hint when the gull has more to say.
  if (state.dialogue.speaker === 'Captain Beak') {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.7)';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click Beak to talk', x + w - 14, y + h - 10);
    ctx.textAlign = 'left';
  }
}

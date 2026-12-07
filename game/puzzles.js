// puzzles.js — the story's chain of puzzles. One job: decide what
// happens when Mara reaches a hotspot, with or without an item in hand.
// The chain is driven by the story, never by combining everything with
// everything: key → locker → oil → reservoir → crank → wind → match → light.

import { hasItem, giveItem, takeItem } from './state.js';
import { MARA_LINES, GULL_LINES, setDialogue, gullSpeaks } from './dialogue.js';
import { storyStep } from './state.js';

// Mara walks to `hotspot`, then this runs on arrival. `itemId` is the
// inventory item she was holding, or null.
export function actOnHotspot(state, hotspot, itemId, audio) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'locker': {
      if (f.lockerOpen) {
        setDialogue(state, 'Mara', f.hasOilCan ? MARA_LINES.lockerEmpty : MARA_LINES.lockerOpen);
        if (!f.hasOilCan) {
          giveItem(state, { id: 'oilcan', name: 'Oil Can' });
          f.hasOilCan = true;
          audio.unlock();
        }
        return;
      }
      if (itemId === 'key' || hasItem(state, 'key')) {
        f.lockerOpen = true;
        audio.unlock();
        setDialogue(state, 'Mara', MARA_LINES.lockerOpen);
        giveItem(state, { id: 'oilcan', name: 'Oil Can' });
        f.hasOilCan = true;
      } else {
        setDialogue(state, 'Mara', MARA_LINES.lockerLocked);
        audio.click();
      }
      return;
    }
    case 'chart': {
      if (!f.crankRevealed) {
        f.crankRevealed = true;
        audio.click();
        setDialogue(state, 'Mara', MARA_LINES.chartFirst);
        return;
      }
      if (!f.hasCrank) {
        giveItem(state, { id: 'crank', name: 'Crank Handle' });
        f.hasCrank = true;
        audio.unlock();
        setDialogue(state, 'Mara', 'The crank handle — brass, cold, and eager to turn. It fits the winding shaft.');
        return;
      }
      setDialogue(state, 'Mara', MARA_LINES.chartAgain);
      audio.click();
      return;
    }
    case 'crank': {
      if (!f.crankFitted) {
        if (itemId === 'crank' || hasItem(state, 'crank')) {
          f.crankFitted = true;
          takeItem(state, 'crank');
          audio.ratchet();
          setDialogue(state, 'Mara', MARA_LINES.crankFitted);
        } else {
          setDialogue(state, 'Mara', MARA_LINES.crankMissing);
          audio.click();
        }
        return;
      }
      if (f.crankTurns < 3) {
        f.crankTurns += 1;
        audio.ratchet();
        setDialogue(
          state,
          'Mara',
          f.crankTurns >= 3 ? MARA_LINES.crankWound : MARA_LINES.crankPartial,
        );
      } else {
        setDialogue(state, 'Mara', MARA_LINES.crankWound);
        audio.click();
      }
      return;
    }
    case 'lens': {
      if (f.lampLit) {
        setDialogue(state, 'Mara', MARA_LINES.lensLit);
        return;
      }
      if (!f.reservoirFilled) {
        if (itemId === 'oilcan' || hasItem(state, 'oilcan')) {
          f.reservoirFilled = true;
          takeItem(state, 'oilcan');
          audio.pour();
          setDialogue(state, 'Mara', MARA_LINES.lensFilled);
        } else {
          setDialogue(state, 'Mara', MARA_LINES.lensDry);
          audio.click();
        }
        return;
      }
      if (f.crankTurns < 3) {
        setDialogue(state, 'Mara', 'The reservoir is full, but the mechanism is unwound. She will not catch without the crank.');
        audio.click();
        return;
      }
      if (itemId === 'matches' || hasItem(state, 'matches')) {
        lightTheLamp(state, audio);
      } else {
        setDialogue(state, 'Mara', MARA_LINES.noMatches);
        audio.click();
      }
      return;
    }
    case 'gull': {
      // Beak remembers: the line is chosen from the story step, so
      // talking to him again after progress says something new.
      const step = storyStep(state);
      setDialogue(state, 'Captain Beak', GULL_LINES[step]);
      audio.blip(880, 0.09, 'triangle', 0.14);
      setTimeout(() => audio.blip(1170, 0.08, 'triangle', 0.12), 110);
      return;
    }
    default: {
      if (itemId) setDialogue(state, 'Mara', MARA_LINES.wrongItem);
      return;
    }
  }
}

function lightTheLamp(state, audio) {
  state.flags.lampLit = true;
  audio.strike();
  setTimeout(() => audio.lampOn(), 250);
  setDialogue(state, 'Mara', MARA_LINES.lensLit);
  // The ferry answers a breath later; the ending card follows.
  setTimeout(() => audio.horn(), 1800);
  setTimeout(() => {
    state.flags.ended = true;
    setDialogue(state, 'Captain Beak', GULL_LINES[4]);
  }, 2600);
}

// Scripted states for the screenshots: real game states, set by the
// same flags the player reaches by playing.
export function applyShot(state, shot, audio) {
  const f = state.flags;
  f.titleDismissed = true;
  state.mara.x = 560;
  state.mara.targetX = null;
  if (shot === 'cover') {
    setDialogue(state, 'Captain Beak', GULL_LINES[0]);
    state.mara.x = 470;
    state.shotCursor = { x: 210, y: 530 };
  } else if (shot === 'locker') {
    f.lockerOpen = true;
    f.hasOilCan = true;
    giveItem(state, { id: 'oilcan', name: 'Oil Can' });
    setDialogue(state, 'Mara', MARA_LINES.lockerOpen);
    state.mara.x = 340;
    state.shotCursor = { x: 210, y: 530 };
  } else if (shot === 'crank') {
    f.lockerOpen = true;
    f.hasOilCan = true;
    f.reservoirFilled = true;
    f.crankRevealed = true;
    f.hasCrank = true;
    f.crankFitted = true;
    f.crankTurns = 2;
    takeItem(state, 'oilcan');
    takeItem(state, 'crank');
    setDialogue(state, 'Captain Beak', GULL_LINES[2]);
    state.mara.x = 800;
    state.shotCursor = { x: 746, y: 528 };
  } else if (shot === 'ending') {
    f.lockerOpen = true;
    f.hasOilCan = true;
    f.reservoirFilled = true;
    f.crankRevealed = true;
    f.hasCrank = true;
    f.crankFitted = true;
    f.crankTurns = 3;
    f.lampLit = true;
    f.ended = true;
    takeItem(state, 'oilcan');
    takeItem(state, 'crank');
    setDialogue(state, 'Captain Beak', GULL_LINES[4]);
    state.mara.x = 470;
    state.shotCursor = null;
  }
  void audio;
}

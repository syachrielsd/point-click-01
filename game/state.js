// state.js — the single source of truth for LAMPLIGHT.
// One job: hold the game's progress, inventory and Mara's position, and
// expose the small helpers every other module reads. No drawing here,
// no puzzle rules here — those live in their own files.

export const FLOOR_Y = 585; // baseline Mara walks on
export const WALK_SPEED = 190; // px per second

// The puzzle chain, in story order. Each step unlocks the next.
export function createState() {
  return {
    // Puzzle flags, in the order the story needs them.
    flags: {
      lockerOpen: false, // footlocker opened with the Brass Key
      hasOilCan: false, // oil can taken from the locker
      reservoirFilled: false, // lamp reservoir filled with oil
      crankRevealed: false, // tide chart lifted, crank handle found
      hasCrank: false, // crank handle in the inventory
      crankFitted: false, // handle fitted to the mechanism
      crankTurns: 0, // winds so far; 3 winds the mechanism fully
      lampLit: false, // the lamp burns
      ended: false, // ending overlay showing
      titleDismissed: false, // title card clicked away
    },
    // The inventory always opens with exactly two objects.
    inventory: [
      { id: 'key', name: 'Brass Key' },
      { id: 'matches', name: 'Box of Matches' },
    ],
    selected: null, // id of the inventory item the player is holding, or null
    dialogue: {
      speaker: 'Captain Beak',
      text: "Squawk! Storm's coming in sideways, keeper. Lamp's dark and the ferry's due at dawn.",
    },
    mara: {
      x: 560,
      targetX: null, // null = standing still
      facing: 1, // 1 = right, -1 = left
      walking: false,
      bob: 0, // walk-cycle phase
    },
    pendingAction: null, // hotspot id to act on once Mara arrives
    time: 0, // seconds since boot, drives rain / clouds / beam
    beamAngle: -0.5,
    beamSweep: 1,
    muted: false,
    rain: [], // {x, y, len, speed} streaks, seeded at boot
    shotCursor: null, // {x, y} where the scripted cursor sits for screenshots
  };
}

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function giveItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selected === id) state.selected = null;
}

// How far along the story are we? Drives Captain Beak's memory.
export function storyStep(state) {
  const f = state.flags;
  if (f.lampLit) return 4;
  if (f.crankTurns >= 3) return 3;
  if (f.reservoirFilled) return 2;
  if (f.lockerOpen) return 1;
  return 0;
}

export function resetGame(state) {
  const fresh = createState();
  fresh.flags.titleDismissed = true; // a replay skips the title card
  fresh.rain = state.rain;
  Object.assign(state, fresh);
}

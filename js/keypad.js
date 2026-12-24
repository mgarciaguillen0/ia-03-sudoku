// Pure keypad module: computes how many times each number 1..9 still needs
// to be placed, and builds the keypad model the DOM layer renders. No DOM,
// no side effects: every function here is a pure function.
//
// Remaining count rule: 9 minus the number of INITIAL cells that contain it,
// minus the number of CORRECT cells that contain it. WRONG cells are NOT
// subtracted (they are errors, not placements), and EMPTY cells are not
// subtracted either.

import { CELL_STATE } from './state.js';

const SIZE = 9;
const CELLS = SIZE * SIZE;

// Returns an array indexed by number 1..9 (index 0 is unused): for each
// number, how many times it still needs to be placed.
export function getRemainingCounts(state) {
  if (state === null || typeof state !== 'object' || !Array.isArray(state.cells)) {
    throw new Error('getRemainingCounts requires a game state');
  }
  if (state.cells.length !== CELLS) {
    throw new Error(`state.cells must be an array of ${CELLS} cells`);
  }

  const counts = new Array(10).fill(9); // index 0 unused; every number starts at 9
  for (const cell of state.cells) {
    if (cell === null || typeof cell !== 'object') {
      throw new Error('state.cells must contain cell objects');
    }
    const { state: cellState, value } = cell;
    if (!Object.values(CELL_STATE).includes(cellState)) {
      throw new Error(`state.cells[].state must be one of: ${Object.values(CELL_STATE).join(', ')}`);
    }
    // Only initial and correct cells count as placed; wrong and empty do not.
    if (cellState === CELL_STATE.INITIAL || cellState === CELL_STATE.CORRECT) {
      counts[value] -= 1;
    }
  }
  return counts;
}

// Builds the keypad model from a game state: one button per number 1..9 plus
// a delete button. Each number button carries its remaining count and is
// disabled when the count reaches 0. The delete button has no count and is
// never disabled by count. The model is recomputed from the current state on
// every render, so the counts are always up to date after every move.
export function buildKeypadModel(state) {
  const counts = getRemainingCounts(state);
  const buttons = [];
  for (let value = 1; value <= 9; value++) {
    buttons.push({
      kind: 'number',
      value,
      remaining: counts[value],
      disabled: counts[value] === 0,
    });
  }
  buttons.push({ kind: 'delete', value: null, remaining: null, disabled: false });
  return { buttons };
}
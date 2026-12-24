// Pure number-entry module: places a number in a cell and judges it against
// the solution. A correct placement locks the cell ('correct'); a wrong
// placement marks it as an error ('wrong') and increases the state's error
// counter by one. No DOM, no side effects: every function here is a pure
// function, and every operation returns a new frozen state.

import { CELL_STATE } from './state.js';

const SIZE = 9;
const CELLS = SIZE * SIZE;

function isValidIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < CELLS;
}

function isValidValue(value) {
  return Number.isInteger(value) && value >= 0 && value <= 9;
}

// Pure check: returns true when the placed number matches the solution value
// at that cell. This is the judging rule; it has no side effects.
export function isCorrectPlacement(value, solutionValue) {
  return value === solutionValue;
}

// Places `value` in the cell at `index` and judges it against `solution`
// (the solution grid of the loaded puzzle). Returns a new frozen state:
//   - correct number: the cell becomes 'correct' (locked: it can no longer
//     be changed or deleted) and the error counter is unchanged;
//   - wrong number: the cell becomes 'wrong' (marked as an error, it can be
//     corrected or deleted) and the error counter increases by one.
// Refuses any change to an 'initial' or 'correct' cell and returns the
// state unchanged.
export function placeNumber(state, index, value, solution) {
  if (state === null || typeof state !== 'object' || !Array.isArray(state.cells)) {
    throw new Error('placeNumber requires a game state');
  }
  if (!isValidIndex(index)) {
    throw new Error(`index must be an integer from 0 to ${CELLS - 1}`);
  }
  if (!isValidValue(value)) {
    throw new Error('value must be an integer from 0 to 9');
  }
  if (!Array.isArray(solution) || solution.length !== CELLS) {
    throw new Error(`solution must be an array of ${CELLS} cells`);
  }
  const cell = state.cells[index];
  if (cell.state === CELL_STATE.INITIAL || cell.state === CELL_STATE.CORRECT) {
    return state; // initial cells can never be modified; correct cells are locked
  }
  const correct = isCorrectPlacement(value, solution[index]);
  const cells = state.cells.slice();
  cells[index] = {
    state: correct ? CELL_STATE.CORRECT : CELL_STATE.WRONG,
    value,
  };
  return Object.freeze({
    cells: Object.freeze(cells),
    errorCount: state.errorCount + (correct ? 0 : 1),
  });
}
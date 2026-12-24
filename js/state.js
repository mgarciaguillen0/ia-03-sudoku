// Pure game state module: represents the board as 81 cells.
// Each cell has a state ('initial', 'empty', 'correct' or 'wrong') and a value (0..9).
// The state also carries the error counter (errorCount), which only grows
// when a wrong number is placed (judging lives in js/entry.js).
// No DOM, no side effects: every function here is a pure function.
// The state is immutable: every operation returns a new state object.

export const CELL_STATE = Object.freeze({
  INITIAL: 'initial',
  EMPTY: 'empty',
  CORRECT: 'correct',
  WRONG: 'wrong',
});

const SIZE = 9;
const CELLS = SIZE * SIZE;

function isValidIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < CELLS;
}

function isValidValue(value) {
  return Number.isInteger(value) && value >= 0 && value <= 9;
}

// Creates the initial state from a loaded puzzle (the structure returned by
// loadPuzzle). Initial cells keep their value and state 'initial';
// the rest are 'empty' with value 0. The error counter starts at 0.
export function createInitialState(puzzle) {
  if (puzzle === null || typeof puzzle !== 'object' || !Array.isArray(puzzle.initial)) {
    throw new Error('createInitialState requires a loaded puzzle with an initial grid');
  }
  if (puzzle.initial.length !== CELLS) {
    throw new Error(`initial must be an array of ${CELLS} cells`);
  }
  const cells = [];
  for (let i = 0; i < CELLS; i++) {
    const value = puzzle.initial[i];
    if (!isValidValue(value)) {
      throw new Error('initial must contain only integers from 0 to 9');
    }
    cells.push(
      value === 0
        ? { state: CELL_STATE.EMPTY, value: 0 }
        : { state: CELL_STATE.INITIAL, value }
    );
  }
  return Object.freeze({ cells: Object.freeze(cells), errorCount: 0 });
}

// Returns a new state with the cell at `index` set to `value`.
// Refuses any change to an 'initial' or 'correct' cell and returns the
// state unchanged (initial cells are given; correct cells are locked).
// The cell state is not judged here (correct/wrong is decided in js/entry.js);
// a written cell is represented as 'empty' until it is judged.
export function setCell(state, index, value) {
  if (state === null || typeof state !== 'object' || !Array.isArray(state.cells)) {
    throw new Error('setCell requires a game state');
  }
  if (!isValidIndex(index)) {
    throw new Error(`index must be an integer from 0 to ${CELLS - 1}`);
  }
  if (!isValidValue(value)) {
    throw new Error('value must be an integer from 0 to 9');
  }
  const cell = state.cells[index];
  if (cell.state === CELL_STATE.INITIAL || cell.state === CELL_STATE.CORRECT) {
    return state; // initial cells can never be modified; correct cells are locked
  }
  const cells = state.cells.slice();
  cells[index] = { state: CELL_STATE.EMPTY, value };
  return Object.freeze({ cells: Object.freeze(cells), errorCount: state.errorCount });
}

// Returns a new state with the cell at `index` cleared (value 0, state 'empty').
// Only wrong cells can be deleted: refuses any change to an 'initial' or
// 'correct' cell and returns the state unchanged.
export function clearCell(state, index) {
  if (state === null || typeof state !== 'object' || !Array.isArray(state.cells)) {
    throw new Error('clearCell requires a game state');
  }
  if (!isValidIndex(index)) {
    throw new Error(`index must be an integer from 0 to ${CELLS - 1}`);
  }
  const cell = state.cells[index];
  if (cell.state === CELL_STATE.INITIAL || cell.state === CELL_STATE.CORRECT) {
    return state; // initial cells can never be modified; correct cells are locked
  }
  const cells = state.cells.slice();
  cells[index] = { state: CELL_STATE.EMPTY, value: 0 };
  return Object.freeze({ cells: Object.freeze(cells), errorCount: state.errorCount });
}

// Returns a new state where the cell at `index` has the given state and value.
// Low-level primitive: it does not decide correct/wrong (that logic lives in
// js/entry.js); it only represents a cell. Refuses any change to an 'initial'
// or 'correct' cell and returns the state unchanged.
export function setCellState(state, index, cellState, value) {
  if (state === null || typeof state !== 'object' || !Array.isArray(state.cells)) {
    throw new Error('setCellState requires a game state');
  }
  if (!Object.values(CELL_STATE).includes(cellState)) {
    throw new Error(`cellState must be one of: ${Object.values(CELL_STATE).join(', ')}`);
  }
  if (!isValidIndex(index)) {
    throw new Error(`index must be an integer from 0 to ${CELLS - 1}`);
  }
  if (!isValidValue(value)) {
    throw new Error('value must be an integer from 0 to 9');
  }
  const cell = state.cells[index];
  if (cell.state === CELL_STATE.INITIAL || cell.state === CELL_STATE.CORRECT) {
    return state; // initial cells can never be modified; correct cells are locked
  }
  const cells = state.cells.slice();
  cells[index] = { state: cellState, value };
  return Object.freeze({ cells: Object.freeze(cells), errorCount: state.errorCount });
}
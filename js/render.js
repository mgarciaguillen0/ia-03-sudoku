// Pure board rendering model: turns a game state into a plain data structure
// describing the 81 cells of the board. No DOM, no side effects: every
// function here is a pure function. The DOM layer (js/main.js) only renders
// what this module returns; no game logic lives here.

import { CELL_STATE } from './state.js';

const SIZE = 9;
const CELLS = SIZE * SIZE;

// Returns true when the cell at (row, col) sits on an internal 3x3 block
// boundary: its right edge separates two blocks (col 2 or 5) or its bottom
// edge separates two blocks (row 2 or 5). The outer edges of the board are
// drawn by the board container's border, not by these classes.
function isBlockRight(row, col) {
  return col % 3 === 2 && col !== SIZE - 1;
}

function isBlockBottom(row, col) {
  return row % 3 === 2 && row !== SIZE - 1;
}

// Builds the board model from a game state (the structure returned by
// createInitialState). Returns { cells: [...] } with exactly 81 entries in
// row-major order. Each entry describes one cell:
//   { index, row, col, value, state, isInitial, classes }
// where `classes` are the CSS class names the DOM layer should apply:
//   - 'cell' plus a state class ('cell-initial', 'cell-empty',
//     'cell-correct' or 'cell-wrong')
//   - 'block-right' / 'block-bottom' on internal 3x3 block boundaries
//   - 'cell-initial' also marks given cells (bold text, distinct from empty)
export function buildBoardModel(state) {
  if (state === null || typeof state !== 'object' || !Array.isArray(state.cells)) {
    throw new Error('buildBoardModel requires a game state');
  }
  if (state.cells.length !== CELLS) {
    throw new Error(`state.cells must be an array of ${CELLS} cells`);
  }

  const cells = [];
  for (let index = 0; index < CELLS; index++) {
    const cell = state.cells[index];
    if (cell === null || typeof cell !== 'object') {
      throw new Error(`state.cells[${index}] must be a cell object`);
    }
    const { state: cellState, value } = cell;
    if (!Object.values(CELL_STATE).includes(cellState)) {
      throw new Error(`state.cells[${index}].state must be one of: ${Object.values(CELL_STATE).join(', ')}`);
    }

    const row = Math.floor(index / SIZE);
    const col = index % SIZE;

    const classes = ['cell', `cell-${cellState}`];
    if (isBlockRight(row, col)) classes.push('block-right');
    if (isBlockBottom(row, col)) classes.push('block-bottom');

    cells.push({
      index,
      row,
      col,
      value,
      state: cellState,
      isInitial: cellState === CELL_STATE.INITIAL,
      classes,
    });
  }

  return { cells };
}

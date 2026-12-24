// Pure selected-number highlighting module (T09): decides which number is
// "selected" for highlighting, which cells are highlighted STRONGLY (every
// cell containing that number) and which rows and columns are highlighted
// SOFTLY (every row and column where the number already appears, entirely).
// No DOM, no side effects: every function here is a pure function. The DOM
// layer (js/main.js) only renders what these functions return.
//
// This is ADDITIVE to the T05 selection highlighting (js/selection.js): the
// selected cell's row/column/block soft highlight is untouched.

const SIZE = 9;
const CELLS = SIZE * SIZE;

function isValidIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < CELLS;
}

function isValidNumber(value) {
  return Number.isInteger(value) && value >= 1 && value <= 9;
}

function validateState(state) {
  if (state === null || typeof state !== 'object' || !Array.isArray(state.cells)) {
    throw new Error('requires a game state');
  }
  if (state.cells.length !== CELLS) {
    throw new Error(`state.cells must be an array of ${CELLS} cells`);
  }
}

// Returns the selected number for highlighting:
//   - the value of the selected cell, if it has one (initial, correct or
//     wrong cells all carry a value 1..9);
//   - otherwise the last keypad button pressed (`lastPressedNumber`, tracked
//     by the DOM layer);
//   - otherwise null (no number selected: no number highlighting).
// `selectedIndex` is null when no cell is selected. The result is derived on
// every call (never cached), so it follows the selection and the cell
// contents automatically.
export function getSelectedNumber(state, selectedIndex, lastPressedNumber) {
  validateState(state);
  if (selectedIndex !== null && !isValidIndex(selectedIndex)) {
    throw new Error(`selectedIndex must be null or an integer from 0 to ${CELLS - 1}`);
  }
  if (selectedIndex !== null) {
    const value = state.cells[selectedIndex].value;
    if (isValidNumber(value)) return value; // the selected cell has a number
  }
  if (lastPressedNumber !== null && lastPressedNumber !== undefined) {
    if (!isValidNumber(lastPressedNumber)) {
      throw new Error(`lastPressedNumber must be null or an integer from 1 to 9`);
    }
    return lastPressedNumber; // empty selected cell (or no selection): last button
  }
  return null;
}

// Returns the indices of the cells to highlight STRONGLY: every cell on the
// board whose value equals the selected number, whatever its state (initial,
// correct or wrong — a wrong cell with that number also contains it). Empty
// cells carry value 0 and never match a number 1..9. The result is sorted and
// free of duplicates. Returns [] when no number is selected.
export function getStrongHighlightCells(state, selectedNumber) {
  validateState(state);
  if (selectedNumber === null) return [];
  if (!isValidNumber(selectedNumber)) {
    throw new Error('selectedNumber must be null or an integer from 1 to 9');
  }
  const strong = [];
  for (let index = 0; index < CELLS; index++) {
    if (state.cells[index].value === selectedNumber) strong.push(index);
  }
  return strong;
}

// Returns the rows and columns to highlight SOFTLY, entirely: every row and
// column where the selected number already appears (this shows where it can
// no longer go). Each list is sorted and free of duplicates. Returns empty
// lists when no number is selected.
export function getSoftHighlightRowsCols(state, selectedNumber) {
  validateState(state);
  if (selectedNumber === null) return { rows: [], cols: [] };
  if (!isValidNumber(selectedNumber)) {
    throw new Error('selectedNumber must be null or an integer from 1 to 9');
  }
  const rows = new Set();
  const cols = new Set();
  for (let index = 0; index < CELLS; index++) {
    if (state.cells[index].value === selectedNumber) {
      rows.add(Math.floor(index / SIZE));
      cols.add(index % SIZE);
    }
  }
  return {
    rows: [...rows].sort((a, b) => a - b),
    cols: [...cols].sort((a, b) => a - b),
  };
}

// Returns a new board model (the structure returned by buildBoardModel) with
// the number-highlight classes applied from the pure results:
//   - 'cell-number-strong' on every strongly highlighted cell;
//   - 'cell-number-soft' on every cell of a softly highlighted row or column,
//     EXCEPT cells already strongly highlighted (the strong highlight takes
//     precedence: a cell that is both gets only the strong class).
// The input model is not mutated, and no cell state is changed.
export function applyNumberHighlightsToModel(model, strongIndices, softRows, softCols) {
  if (model === null || typeof model !== 'object' || !Array.isArray(model.cells)) {
    throw new Error('applyNumberHighlightsToModel requires a board model');
  }
  if (model.cells.length !== CELLS) {
    throw new Error(`model.cells must be an array of ${CELLS} cells`);
  }
  if (!Array.isArray(strongIndices) || !Array.isArray(softRows) || !Array.isArray(softCols)) {
    throw new Error('applyNumberHighlightsToModel requires arrays of indices');
  }

  const strong = new Set(strongIndices);
  const rows = new Set(softRows);
  const cols = new Set(softCols);
  const cells = model.cells.map((cell) => {
    const classes = cell.classes.slice();
    if (strong.has(cell.index)) {
      classes.push('cell-number-strong');
    } else if (rows.has(cell.row) || cols.has(cell.col)) {
      classes.push('cell-number-soft');
    }
    return { ...cell, classes };
  });
  return { cells };
}
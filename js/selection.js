// Pure selection module: decides which cell is selected and which cells are
// softly highlighted (the selected cell's entire row, column and 3x3 block).
// No DOM, no side effects: every function here is a pure function.
// The DOM layer (js/main.js) only renders what these functions return.

const SIZE = 9;
const CELLS = SIZE * SIZE;

function isValidIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < CELLS;
}

// Returns the indices of the cells to highlight softly for the selected cell:
// its entire row, entire column and entire 3x3 block, WITHOUT the selected
// cell itself (it has its own distinct selected style). The result is sorted
// and free of duplicates.
//
// Count for any valid cell (inclusion-exclusion): row 9 + column 9 + block 9
// = 27, minus the pairwise overlaps (row∩col = 1, row∩block = 3, col∩block = 3)
// = 20, plus the triple overlap (the selected cell) = 21 distinct cells;
// excluding the selected cell = 20.
export function getHighlightedCells(selectedIndex) {
  if (!isValidIndex(selectedIndex)) {
    throw new Error(`selectedIndex must be an integer from 0 to ${CELLS - 1}`);
  }
  const row = Math.floor(selectedIndex / SIZE);
  const col = selectedIndex % SIZE;
  const blockRow = Math.floor(row / 3) * 3;
  const blockCol = Math.floor(col / 3) * 3;

  const highlighted = new Set();
  for (let i = 0; i < SIZE; i++) {
    highlighted.add(row * SIZE + i); // entire row
    highlighted.add(i * SIZE + col); // entire column
  }
  for (let r = blockRow; r < blockRow + 3; r++) {
    for (let c = blockCol; c < blockCol + 3; c++) {
      highlighted.add(r * SIZE + c); // entire 3x3 block
    }
  }
  highlighted.delete(selectedIndex); // the selected cell is not softly highlighted
  return [...highlighted].sort((a, b) => a - b);
}

// Returns the new selection after selecting `index`: there is at most one
// selected cell at any time, so selecting a second cell deselects the first.
// `currentSelection` is the previously selected index or null.
export function selectCell(currentSelection, index) {
  if (!isValidIndex(index)) {
    throw new Error(`index must be an integer from 0 to ${CELLS - 1}`);
  }
  return index;
}

// Returns a new board model (the structure returned by buildBoardModel) with
// the selection classes applied from the pure highlight result:
//   - 'cell-selected' on the selected cell (clearly visible, distinct style)
//   - 'cell-highlight' on every softly highlighted cell
// The input model is not mutated.
export function applySelectionToModel(model, selectedIndex) {
  if (model === null || typeof model !== 'object' || !Array.isArray(model.cells)) {
    throw new Error('applySelectionToModel requires a board model');
  }
  if (model.cells.length !== CELLS) {
    throw new Error(`model.cells must be an array of ${CELLS} cells`);
  }
  if (!isValidIndex(selectedIndex)) {
    throw new Error(`selectedIndex must be an integer from 0 to ${CELLS - 1}`);
  }

  const highlighted = new Set(getHighlightedCells(selectedIndex));
  const cells = model.cells.map((cell) => {
    const classes = cell.classes.slice();
    if (cell.index === selectedIndex) {
      classes.push('cell-selected');
    } else if (highlighted.has(cell.index)) {
      classes.push('cell-highlight');
    }
    return { ...cell, classes };
  });
  return { cells };
}
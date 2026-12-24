import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getHighlightedCells,
  selectCell,
  applySelectionToModel,
} from '../js/selection.js';
import { buildBoardModel } from '../js/render.js';
import { createInitialState } from '../js/state.js';
import { loadPuzzle } from '../js/loader.js';
import easyPuzzle from '../data/puzzle-easy.js';

const game = loadPuzzle(easyPuzzle);
const state = createInitialState(game);
const model = buildBoardModel(state);

// Builds the expected soft-highlight set independently of the implementation:
// the entire row, column and 3x3 block of the selected cell, excluding the
// selected cell itself (it has its own distinct selected style).
function expectedHighlights(index) {
  const row = Math.floor(index / 9);
  const col = index % 9;
  const blockRow = Math.floor(row / 3) * 3;
  const blockCol = Math.floor(col / 3) * 3;
  const expected = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const inRow = r === row;
      const inCol = c === col;
      const inBlock = r >= blockRow && r < blockRow + 3 && c >= blockCol && c < blockCol + 3;
      if ((inRow || inCol || inBlock) && r * 9 + c !== index) {
        expected.add(r * 9 + c);
      }
    }
  }
  return expected;
}

test('the highlight function returns exactly the row, column and block cells', () => {
  // Check every cell of the board, not just one.
  for (let index = 0; index < 81; index++) {
    const highlighted = getHighlightedCells(index);
    const expected = expectedHighlights(index);

    // No duplicates, sorted, and exactly the expected set.
    assert.equal(new Set(highlighted).size, highlighted.length, `duplicates for ${index}`);
    assert.deepEqual(highlighted, [...expected].sort((a, b) => a - b), `set for ${index}`);

    // The selected cell itself is never in the soft-highlight list.
    assert.ok(!highlighted.includes(index), `selected cell ${index} must be excluded`);

    // Every highlighted cell shares the row, column or block of the selection.
    const row = Math.floor(index / 9);
    const col = index % 9;
    const blockRow = Math.floor(row / 3) * 3;
    const blockCol = Math.floor(col / 3) * 3;
    for (const h of highlighted) {
      const hRow = Math.floor(h / 9);
      const hCol = h % 9;
      const shares =
        hRow === row ||
        hCol === col ||
        (hRow >= blockRow && hRow < blockRow + 3 && hCol >= blockCol && hCol < blockCol + 3);
      assert.ok(shares, `cell ${h} does not share row/col/block with ${index}`);
    }
  }
});

test('a non-edge cell highlights exactly 20 distinct cells (inclusion-exclusion)', () => {
  // Row 9 + column 9 + block 9 = 27, minus the pairwise overlaps (row∩col = 1,
  // row∩block = 3, col∩block = 3) = 20, plus the triple overlap (the selected
  // cell) = 21 distinct cells; the selected cell is excluded from the
  // soft-highlight list (it has its own distinct selected style), leaving 20.
  for (const index of [4, 12, 30, 40, 58, 76]) {
    const highlighted = getHighlightedCells(index);
    assert.equal(new Set(highlighted).size, 20, `count for cell ${index}`);
    assert.equal(highlighted.length, 20, `no duplicates for cell ${index}`);
  }
});

test('the highlight function rejects invalid selections', () => {
  assert.throws(() => getHighlightedCells(-1), /integer from 0 to 80/);
  assert.throws(() => getHighlightedCells(81), /integer from 0 to 80/);
  assert.throws(() => getHighlightedCells(1.5), /integer from 0 to 80/);
  assert.throws(() => getHighlightedCells(null), /integer from 0 to 80/);
});

test('selecting a second cell deselects the first', () => {
  // There is at most one selected cell at any time: selectCell always returns
  // exactly the newly selected index, replacing any previous selection.
  assert.equal(selectCell(null, 40), 40);
  assert.equal(selectCell(40, 12), 12); // selecting 12 deselects 40
  assert.equal(selectCell(12, 12), 12); // re-selecting keeps the same cell
  assert.throws(() => selectCell(40, -1), /integer from 0 to 80/);
  assert.throws(() => selectCell(40, 81), /integer from 0 to 80/);
});

test('the rendered board shows the selected cell and the soft highlights', () => {
  const selectedIndex = 40; // row 4, col 4: a non-edge cell
  const selectedModel = applySelectionToModel(model, selectedIndex);

  // The selected cell carries the distinct selected class.
  assert.ok(selectedModel.cells[selectedIndex].classes.includes('cell-selected'));

  // Exactly the pure function's result carries the soft-highlight class.
  const highlighted = getHighlightedCells(selectedIndex);
  const highlightSet = new Set(highlighted);
  for (const cell of selectedModel.cells) {
    const isHighlighted = cell.classes.includes('cell-highlight');
    assert.equal(isHighlighted, highlightSet.has(cell.index), `highlight class for ${cell.index}`);
    assert.ok(!isHighlighted || cell.index !== selectedIndex);
  }
  assert.equal(
    selectedModel.cells.filter((c) => c.classes.includes('cell-highlight')).length,
    20
  );
  assert.equal(
    selectedModel.cells.filter((c) => c.classes.includes('cell-selected')).length,
    1
  );

  // The base model is not mutated by applying a selection.
  assert.ok(!model.cells[selectedIndex].classes.includes('cell-selected'));
  assert.ok(model.cells.every((c) => !c.classes.includes('cell-highlight')));
});

test('highlights are recalculated when the selection changes', () => {
  const first = applySelectionToModel(model, 40);
  const second = applySelectionToModel(model, 2); // row 0, col 2

  // The first selection is gone; the second selection is marked.
  assert.ok(!first.cells[2].classes.includes('cell-selected'));
  assert.ok(second.cells[2].classes.includes('cell-selected'));
  assert.ok(!second.cells[40].classes.includes('cell-selected'));

  // The soft highlights follow the new selection exactly.
  const expected = new Set(getHighlightedCells(2));
  for (const cell of second.cells) {
    assert.equal(
      cell.classes.includes('cell-highlight'),
      expected.has(cell.index),
      `highlight class for ${cell.index} after re-selection`
    );
  }
});
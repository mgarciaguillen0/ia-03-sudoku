import test from 'node:test';
import assert from 'node:assert/strict';

import { buildBoardModel } from '../js/render.js';
import { CELL_STATE, createInitialState } from '../js/state.js';
import { loadPuzzle } from '../js/loader.js';
import easyPuzzle from '../data/puzzle-easy.js';

const game = loadPuzzle(easyPuzzle);
const state = createInitialState(game);
const model = buildBoardModel(state);

test('the board model has exactly 81 cells in row-major order', () => {
  assert.equal(model.cells.length, 81);
  for (let index = 0; index < 81; index++) {
    const cell = model.cells[index];
    assert.equal(cell.index, index);
    assert.equal(cell.row, Math.floor(index / 9));
    assert.equal(cell.col, index % 9);
  }
});

test('initial cell values appear in the rendered board', () => {
  // Every given cell of the puzzle is rendered with its value and initial state.
  for (let index = 0; index < 81; index++) {
    const given = game.initial[index];
    const cell = model.cells[index];
    if (given === 0) {
      assert.equal(cell.state, CELL_STATE.EMPTY);
      assert.equal(cell.isInitial, false);
      assert.equal(cell.value, 0);
    } else {
      assert.equal(cell.state, CELL_STATE.INITIAL);
      assert.equal(cell.isInitial, true);
      assert.equal(cell.value, given);
      assert.ok(cell.classes.includes('cell-initial'));
    }
  }
  // Spot-check a known given and a known empty cell of the easy puzzle.
  assert.equal(model.cells[0].value, 5);
  assert.equal(model.cells[0].isInitial, true);
  assert.equal(model.cells[2].value, 0);
  assert.equal(model.cells[2].isInitial, false);
});

test('block separation classes are applied to the correct cells', () => {
  // Internal 3x3 boundaries: columns 2 and 5 get 'block-right',
  // rows 2 and 5 get 'block-bottom'. Outer edges do not (the board
  // container draws the frame).
  for (let index = 0; index < 81; index++) {
    const { row, col, classes } = model.cells[index];
    const expectRight = col % 3 === 2 && col !== 8;
    const expectBottom = row % 3 === 2 && row !== 8;
    assert.equal(classes.includes('block-right'), expectRight, `cell ${index} block-right`);
    assert.equal(classes.includes('block-bottom'), expectBottom, `cell ${index} block-bottom`);
  }
  // Counts: 9 rows x 2 internal column boundaries, 2 internal row boundaries x 9 cols.
  const rightCount = model.cells.filter((c) => c.classes.includes('block-right')).length;
  const bottomCount = model.cells.filter((c) => c.classes.includes('block-bottom')).length;
  assert.equal(rightCount, 18);
  assert.equal(bottomCount, 18);
  // Spot-checks: cell 0 (row 0, col 0) has no block classes; cell 8 (row 0,
  // col 8) is on the outer edge; cell 2 (row 0, col 2) is an internal boundary.
  assert.deepEqual(model.cells[0].classes, ['cell', 'cell-initial']);
  assert.ok(!model.cells[8].classes.includes('block-right'));
  assert.ok(model.cells[2].classes.includes('block-right'));
  assert.ok(model.cells[20].classes.includes('block-bottom')); // row 2, col 2
});

test('every cell carries the base class and a state class', () => {
  for (const cell of model.cells) {
    assert.ok(cell.classes.includes('cell'));
    assert.ok(cell.classes.includes(`cell-${cell.state}`));
  }
});

test('buildBoardModel does not mutate the state and rejects malformed input', () => {
  const snapshot = JSON.parse(JSON.stringify(state));
  buildBoardModel(state);
  assert.deepEqual(JSON.parse(JSON.stringify(state)), snapshot);

  assert.throws(() => buildBoardModel(null), /game state/);
  assert.throws(() => buildBoardModel({}), /game state/);
  assert.throws(() => buildBoardModel({ cells: [] }), /81 cells/);
  assert.throws(
    () => buildBoardModel({ cells: Array(81).fill({ state: 'magic', value: 0 }) }),
    /state must be one of/
  );
});

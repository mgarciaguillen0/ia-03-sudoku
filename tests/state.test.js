import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CELL_STATE,
  createInitialState,
  setCell,
  clearCell,
  setCellState,
} from '../js/state.js';
import { loadPuzzle } from '../js/loader.js';
import easyPuzzle from '../data/puzzle-easy.js';

const game = loadPuzzle(easyPuzzle);
const state = createInitialState(game);

test('createInitialState marks puzzle cells as initial and the rest as empty', () => {
  assert.equal(state.cells.length, 81);
  for (let i = 0; i < 81; i++) {
    const given = game.initial[i];
    if (given === 0) {
      assert.deepEqual(state.cells[i], { state: CELL_STATE.EMPTY, value: 0 });
    } else {
      assert.deepEqual(state.cells[i], { state: CELL_STATE.INITIAL, value: given });
    }
  }
  // Spot-check a known given and a known empty cell of the easy puzzle.
  assert.deepEqual(state.cells[0], { state: CELL_STATE.INITIAL, value: 5 });
  assert.deepEqual(state.cells[2], { state: CELL_STATE.EMPTY, value: 0 });
  // The error counter is part of the state and starts at 0.
  assert.equal(state.errorCount, 0);
});

test('the state can represent correct and wrong cells', () => {
  // The representation supports all four states (judging is out of scope here).
  const judged = setCellState(state, 2, CELL_STATE.CORRECT, 4);
  assert.deepEqual(judged.cells[2], { state: 'correct', value: 4 });
  const wrong = setCellState(state, 2, CELL_STATE.WRONG, 7);
  assert.deepEqual(wrong.cells[2], { state: 'wrong', value: 7 });
});

test('changing an initial cell leaves the state unchanged', () => {
  const before = state;
  const afterSet = setCell(state, 0, 9); // cell 0 is an initial cell (value 5)
  assert.equal(afterSet, before); // same object: refused, state unchanged
  assert.deepEqual(afterSet.cells[0], { state: CELL_STATE.INITIAL, value: 5 });

  const afterClear = clearCell(state, 0);
  assert.equal(afterClear, before);
  assert.deepEqual(afterClear.cells[0], { state: CELL_STATE.INITIAL, value: 5 });

  const afterState = setCellState(state, 0, CELL_STATE.EMPTY, 0);
  assert.equal(afterState, before);
  assert.deepEqual(afterState.cells[0], { state: CELL_STATE.INITIAL, value: 5 });
});

test('correct cells are locked: they can no longer be changed or deleted', () => {
  const emptyIndex = game.emptyCells[0];
  const locked = setCellState(state, emptyIndex, CELL_STATE.CORRECT, 4);
  assert.equal(locked.cells[emptyIndex].state, CELL_STATE.CORRECT);

  // Every change operation refuses a correct cell and returns the same object.
  assert.equal(setCell(locked, emptyIndex, 7), locked);
  assert.equal(clearCell(locked, emptyIndex), locked);
  assert.equal(setCellState(locked, emptyIndex, CELL_STATE.EMPTY, 0), locked);
  assert.deepEqual(locked.cells[emptyIndex], { state: CELL_STATE.CORRECT, value: 4 });
});

test('only wrong cells can be deleted', () => {
  const emptyIndex = game.emptyCells[0];
  const wrong = setCellState(state, emptyIndex, CELL_STATE.WRONG, 7);

  // A wrong cell can be deleted: back to empty with value 0.
  const cleared = clearCell(wrong, emptyIndex);
  assert.notEqual(cleared, wrong);
  assert.deepEqual(cleared.cells[emptyIndex], { state: CELL_STATE.EMPTY, value: 0 });

  // Deleting an initial cell is refused (same frozen object returned).
  assert.equal(clearCell(state, 0), state); // cell 0 is initial (value 5)

  // Deleting a correct cell is refused.
  const correct = setCellState(state, emptyIndex, CELL_STATE.CORRECT, 4);
  assert.equal(clearCell(correct, emptyIndex), correct);
});

test('state operations preserve the error counter', () => {
  const emptyIndex = game.emptyCells[0];
  // A state with a non-zero error counter (same shape as createInitialState).
  const withErrors = Object.freeze({ cells: state.cells, errorCount: 2 });

  const written = setCell(withErrors, emptyIndex, 4);
  assert.equal(written.errorCount, 2);
  const cleared = clearCell(written, emptyIndex);
  assert.equal(cleared.errorCount, 2);
  const judged = setCellState(written, emptyIndex, CELL_STATE.WRONG, 4);
  assert.equal(judged.errorCount, 2);
});

test('operations return a new state and do not mutate the previous one', () => {
  const emptyIndex = game.emptyCells[0]; // an empty cell of the easy puzzle

  const snapshot = JSON.parse(JSON.stringify(state));
  const written = setCell(state, emptyIndex, 4);
  assert.notEqual(written, state); // new state object
  assert.notEqual(written.cells, state.cells); // new cells array
  assert.deepEqual(written.cells[emptyIndex], { state: CELL_STATE.EMPTY, value: 4 });
  assert.deepEqual(JSON.parse(JSON.stringify(state)), snapshot); // previous state untouched

  const cleared = clearCell(written, emptyIndex);
  assert.notEqual(cleared, written);
  assert.deepEqual(cleared.cells[emptyIndex], { state: CELL_STATE.EMPTY, value: 0 });
  assert.deepEqual(written.cells[emptyIndex], { state: CELL_STATE.EMPTY, value: 4 });

  const judged = setCellState(written, emptyIndex, CELL_STATE.CORRECT, 4);
  assert.notEqual(judged, written);
  assert.deepEqual(judged.cells[emptyIndex], { state: 'correct', value: 4 });
  assert.deepEqual(written.cells[emptyIndex], { state: CELL_STATE.EMPTY, value: 4 });

  // The original state is still exactly as created.
  assert.deepEqual(JSON.parse(JSON.stringify(state)), snapshot);
});

test('createInitialState rejects malformed puzzles', () => {
  assert.throws(() => createInitialState(null), /loaded puzzle/);
  assert.throws(() => createInitialState({}), /loaded puzzle/);
  assert.throws(() => createInitialState({ initial: [1, 2, 3] }), /81 cells/);
  assert.throws(
    () => createInitialState({ initial: Array(81).fill(10) }),
    /integers from 0 to 9/
  );
});

test('change operations validate index and value', () => {
  assert.throws(() => setCell(state, -1, 4), /index/);
  assert.throws(() => setCell(state, 81, 4), /index/);
  assert.throws(() => setCell(state, 2, 10), /value/);
  assert.throws(() => clearCell(state, 2.5), /index/);
  assert.throws(() => setCellState(state, 2, 'magic', 4), /cellState/);
});
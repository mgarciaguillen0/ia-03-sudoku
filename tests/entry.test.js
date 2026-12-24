import test from 'node:test';
import assert from 'node:assert/strict';

import { isCorrectPlacement, placeNumber } from '../js/entry.js';
import { CELL_STATE, createInitialState, clearCell } from '../js/state.js';
import { loadPuzzle } from '../js/loader.js';
import easyPuzzle from '../data/puzzle-easy.js';

const game = loadPuzzle(easyPuzzle);
const state = createInitialState(game);
const emptyIndex = game.emptyCells[0];
const correctValue = game.solution[emptyIndex];
// Two distinct wrong digits for this cell (both differ from the solution).
const wrongValues = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== correctValue);
const [wrongValue, otherWrongValue] = wrongValues;

test('isCorrectPlacement compares the placed number with the solution', () => {
  assert.equal(isCorrectPlacement(5, 5), true);
  assert.equal(isCorrectPlacement(4, 5), false);
  assert.equal(isCorrectPlacement(0, 0), true);
});

test('a correct placement sets the cell to correct and locks it', () => {
  const placed = placeNumber(state, emptyIndex, correctValue, game.solution);
  assert.deepEqual(placed.cells[emptyIndex], {
    state: CELL_STATE.CORRECT,
    value: correctValue,
  });
  // The cell is locked: any further placement is refused (same frozen object).
  assert.equal(placeNumber(placed, emptyIndex, wrongValue, game.solution), placed);
  assert.equal(clearCell(placed, emptyIndex), placed);
});

test('a wrong placement sets the cell to wrong and increases the error counter by one', () => {
  const placed = placeNumber(state, emptyIndex, wrongValue, game.solution);
  assert.deepEqual(placed.cells[emptyIndex], {
    state: CELL_STATE.WRONG,
    value: wrongValue,
  });
  assert.equal(placed.errorCount, state.errorCount + 1);

  // Placing another wrong number increases the counter again.
  const again = placeNumber(placed, emptyIndex, otherWrongValue, game.solution);
  assert.equal(again.errorCount, state.errorCount + 2);
});

test('a wrong cell can be replaced by another number or deleted', () => {
  const wrong = placeNumber(state, emptyIndex, wrongValue, game.solution);

  // Replaced by the correct number: becomes correct, counter unchanged.
  const replaced = placeNumber(wrong, emptyIndex, correctValue, game.solution);
  assert.deepEqual(replaced.cells[emptyIndex], {
    state: CELL_STATE.CORRECT,
    value: correctValue,
  });
  assert.equal(replaced.errorCount, wrong.errorCount);

  // Replaced by another wrong number: stays wrong, counter increases by one.
  const other = placeNumber(wrong, emptyIndex, otherWrongValue, game.solution);
  assert.deepEqual(other.cells[emptyIndex], {
    state: CELL_STATE.WRONG,
    value: otherWrongValue,
  });
  assert.equal(other.errorCount, wrong.errorCount + 1);

  // Deleted: back to empty with value 0, counter unchanged.
  const cleared = clearCell(wrong, emptyIndex);
  assert.deepEqual(cleared.cells[emptyIndex], { state: CELL_STATE.EMPTY, value: 0 });
  assert.equal(cleared.errorCount, wrong.errorCount);
});

test('deleting an initial or correct cell is refused', () => {
  // Initial cell (cell 0 of the easy puzzle, value 5): refused, same object.
  assert.equal(clearCell(state, 0), state);

  // Correct cell: refused, same object.
  const correct = placeNumber(state, emptyIndex, correctValue, game.solution);
  assert.equal(clearCell(correct, emptyIndex), correct);
});

test('the error counter does not increase on correct placements or deletions', () => {
  // Correct placement: counter unchanged.
  const correct = placeNumber(state, emptyIndex, correctValue, game.solution);
  assert.equal(correct.errorCount, state.errorCount);

  // Deletion of a wrong cell: counter unchanged.
  const wrong = placeNumber(state, emptyIndex, wrongValue, game.solution);
  const cleared = clearCell(wrong, emptyIndex);
  assert.equal(cleared.errorCount, wrong.errorCount);

  // Refused deletions: counter unchanged.
  assert.equal(clearCell(state, 0).errorCount, state.errorCount);
  assert.equal(clearCell(correct, emptyIndex).errorCount, correct.errorCount);
});

test('placeNumber does not mutate the previous state and validates its input', () => {
  const snapshot = JSON.parse(JSON.stringify(state));
  const placed = placeNumber(state, emptyIndex, wrongValue, game.solution);
  assert.notEqual(placed, state); // new state object
  assert.notEqual(placed.cells, state.cells); // new cells array
  assert.deepEqual(JSON.parse(JSON.stringify(state)), snapshot); // previous untouched

  assert.throws(() => placeNumber(null, 0, 1, game.solution), /game state/);
  assert.throws(() => placeNumber(state, -1, 1, game.solution), /index/);
  assert.throws(() => placeNumber(state, 81, 1, game.solution), /index/);
  assert.throws(() => placeNumber(state, emptyIndex, 10, game.solution), /value/);
  assert.throws(() => placeNumber(state, emptyIndex, 1, []), /81 cells/);
});
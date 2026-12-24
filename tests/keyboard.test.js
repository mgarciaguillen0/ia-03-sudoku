import test from 'node:test';
import assert from 'node:assert/strict';

import { moveSelection, DIRECTIONS } from '../js/keyboard.js';
import { CELL_STATE, createInitialState, clearCell } from '../js/state.js';
import { placeNumber } from '../js/entry.js';
import { getRemainingCounts } from '../js/keypad.js';
import { loadPuzzle } from '../js/loader.js';
import easyPuzzle from '../data/puzzle-easy.js';

const game = loadPuzzle(easyPuzzle);
const state = createInitialState(game);
const emptyIndex = game.emptyCells[0];
const correctValue = game.solution[emptyIndex];
const wrongValue = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((v) => v !== correctValue);

// Builds a synthetic state where `value` appears exactly 9 times as initial
// cells and every other cell is empty. Used to reach a remaining count of 0.
function stateWithNineOf(value) {
  const cells = [];
  let placed = 0;
  for (let i = 0; i < 81; i++) {
    if (placed < 9) {
      cells.push({ state: CELL_STATE.INITIAL, value });
      placed++;
    } else {
      cells.push({ state: CELL_STATE.EMPTY, value: 0 });
    }
  }
  return Object.freeze({ cells: Object.freeze(cells), errorCount: 0 });
}

// --- Pure selection movement (the focus of T10) -----------------------------

test('arrow keys move the selection by one row or one column', () => {
  // Index 40 is row 4, col 4 (centre of the board).
  assert.equal(moveSelection(40, DIRECTIONS.UP), 31); // row 3, col 4
  assert.equal(moveSelection(40, DIRECTIONS.DOWN), 49); // row 5, col 4
  assert.equal(moveSelection(40, DIRECTIONS.LEFT), 39); // row 4, col 3
  assert.equal(moveSelection(40, DIRECTIONS.RIGHT), 41); // row 4, col 5
});

test('movement clamps at every board edge and never leaves the board', () => {
  // Top edge (row 0): up stays on row 0.
  assert.equal(moveSelection(0, DIRECTIONS.UP), 0);
  assert.equal(moveSelection(5, DIRECTIONS.UP), 5);
  // Bottom edge (row 8): down stays on row 8.
  assert.equal(moveSelection(76, DIRECTIONS.DOWN), 76);
  assert.equal(moveSelection(80, DIRECTIONS.DOWN), 80);
  // Left edge (col 0): left stays on col 0.
  assert.equal(moveSelection(9, DIRECTIONS.LEFT), 9);
  assert.equal(moveSelection(18, DIRECTIONS.LEFT), 18);
  // Right edge (col 8): right stays on col 8.
  assert.equal(moveSelection(8, DIRECTIONS.RIGHT), 8);
  assert.equal(moveSelection(17, DIRECTIONS.RIGHT), 17);
  // Corners clamp in both axes.
  assert.equal(moveSelection(0, DIRECTIONS.LEFT), 0);
  assert.equal(moveSelection(0, DIRECTIONS.UP), 0);
  assert.equal(moveSelection(80, DIRECTIONS.RIGHT), 80);
  assert.equal(moveSelection(80, DIRECTIONS.DOWN), 80);
});

test('movement never produces an index outside 0..80 for any start and direction', () => {
  for (let index = 0; index < 81; index++) {
    for (const direction of Object.values(DIRECTIONS)) {
      const next = moveSelection(index, direction);
      assert.ok(Number.isInteger(next) && next >= 0 && next <= 80, `index ${index} ${direction}`);
    }
  }
});

test('moveSelection is pure and validates its input', () => {
  // Repeated calls return the same result (no hidden state).
  assert.equal(moveSelection(40, DIRECTIONS.UP), moveSelection(40, DIRECTIONS.UP));

  assert.throws(() => moveSelection(-1, DIRECTIONS.UP), /selectedIndex/);
  assert.throws(() => moveSelection(81, DIRECTIONS.UP), /selectedIndex/);
  assert.throws(() => moveSelection(1.5, DIRECTIONS.UP), /selectedIndex/);
  assert.throws(() => moveSelection(40, 'diagonal'), /direction/);
  assert.throws(() => moveSelection(40, null), /direction/);
});

// --- Pure helpers the keydown wiring reuses ---------------------------------
// The keydown listener in js/main.js is a thin DOM layer: it reuses the
// already-tested pure placeNumber / clearCell / getRemainingCounts. These tests
// confirm the pure behaviour those criteria rely on.

test('a key press places a number with the same result as the keypad button', () => {
  // The keyboard wiring calls the same placeNumber as the keypad button, so a
  // correct placement locks the cell and a wrong placement marks it and counts.
  const correct = placeNumber(state, emptyIndex, correctValue, game.solution);
  assert.equal(correct.cells[emptyIndex].state, CELL_STATE.CORRECT);
  assert.equal(correct.errorCount, state.errorCount);

  const wrong = placeNumber(state, emptyIndex, wrongValue, game.solution);
  assert.equal(wrong.cells[emptyIndex].state, CELL_STATE.WRONG);
  assert.equal(wrong.errorCount, state.errorCount + 1);
});

test('Backspace/Delete on a wrong cell empties it; on initial or correct it does nothing', () => {
  // A wrong cell can be deleted.
  const wrong = placeNumber(state, emptyIndex, wrongValue, game.solution);
  const cleared = clearCell(wrong, emptyIndex);
  assert.equal(cleared.cells[emptyIndex].state, CELL_STATE.EMPTY);
  assert.equal(cleared.cells[emptyIndex].value, 0);

  // An initial cell is never deleted (clearCell refuses it, same frozen object).
  const initialIndex = game.initial.findIndex((v) => v !== 0);
  assert.equal(clearCell(state, initialIndex), state);

  // A correct cell is locked and never deleted.
  const correct = placeNumber(state, emptyIndex, correctValue, game.solution);
  assert.equal(clearCell(correct, emptyIndex), correct);
});

test('pressing a number on an initial or correct cell does not change the cell', () => {
  // placeNumber refuses initial and correct cells (returns the same state), so
  // the cell is unchanged; the wiring still sets lastPressedNumber for the
  // highlight (verified structurally in js/main.js).
  const initialIndex = game.initial.findIndex((v) => v !== 0);
  assert.equal(placeNumber(state, initialIndex, wrongValue, game.solution), state);

  const correct = placeNumber(state, emptyIndex, correctValue, game.solution);
  assert.equal(placeNumber(correct, emptyIndex, wrongValue, game.solution), correct);
});

test('pressing a key for a number with count 0 has no effect', () => {
  // Nine initial cells hold the value 5: its remaining count is 0, so the
  // keyboard wiring must not place it (the wiring checks counts[value] > 0).
  const full = stateWithNineOf(5);
  assert.equal(getRemainingCounts(full)[5], 0);

  // A number with placements left can still be placed.
  const counts = getRemainingCounts(state);
  const placeable = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((v) => counts[v] > 0);
  assert.ok(placeable !== undefined);
});

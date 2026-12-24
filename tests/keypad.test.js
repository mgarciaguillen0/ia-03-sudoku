import test from 'node:test';
import assert from 'node:assert/strict';

import { getRemainingCounts, buildKeypadModel } from '../js/keypad.js';
import { CELL_STATE, createInitialState } from '../js/state.js';
import { placeNumber } from '../js/entry.js';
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

test('the count function returns 9 for a number not present in any initial or correct cell', () => {
  // A number absent from every initial and correct cell still needs all 9
  // placements: an empty board has every count at 9.
  const emptyState = Object.freeze({
    cells: Object.freeze(Array(81).fill({ state: CELL_STATE.EMPTY, value: 0 })),
    errorCount: 0,
  });
  const counts = getRemainingCounts(emptyState);
  for (let value = 1; value <= 9; value++) {
    assert.equal(counts[value], 9, `count for ${value}`);
  }
  // On the loaded puzzle, every count is within the valid range.
  const loaded = getRemainingCounts(state);
  for (let value = 1; value <= 9; value++) {
    assert.ok(loaded[value] >= 0 && loaded[value] <= 9, `count for ${value}`);
  }
});

test('the count function subtracts initial and correct cells only; wrong cells are not subtracted', () => {
  const before = getRemainingCounts(state);

  // A wrong placement does NOT reduce the count of the placed number.
  const wrong = placeNumber(state, emptyIndex, wrongValue, game.solution);
  const afterWrong = getRemainingCounts(wrong);
  assert.equal(afterWrong[wrongValue], before[wrongValue]);

  // A correct placement reduces the count of the placed number by one.
  const correct = placeNumber(state, emptyIndex, correctValue, game.solution);
  const afterCorrect = getRemainingCounts(correct);
  assert.equal(afterCorrect[correctValue], before[correctValue] - 1);

  // Initial cells are subtracted: the count equals 9 minus the number of
  // initial cells holding that value (no correct cells yet).
  for (let value = 1; value <= 9; value++) {
    const initialCount = game.initial.filter((v) => v === value).length;
    assert.equal(before[value], 9 - initialCount);
  }
});

test('a button with count 0 is rendered disabled', () => {
  // Nine initial cells hold the value 5: its remaining count is 0.
  const full = stateWithNineOf(5);
  const counts = getRemainingCounts(full);
  assert.equal(counts[5], 0);

  const model = buildKeypadModel(full);
  assert.equal(model.buttons.length, 10); // 9 numbers + delete
  const fiveButton = model.buttons.find((b) => b.kind === 'number' && b.value === 5);
  assert.equal(fiveButton.remaining, 0);
  assert.equal(fiveButton.disabled, true); // disabled attribute in the DOM layer

  // Numbers with remaining placements are enabled.
  const other = model.buttons.find((b) => b.kind === 'number' && b.value !== 5);
  assert.equal(other.disabled, false);

  // The delete button has no count and is never disabled by count.
  const deleteButton = model.buttons.find((b) => b.kind === 'delete');
  assert.equal(deleteButton.disabled, false);
  assert.equal(deleteButton.remaining, null);
});

test('the counts change after a correct placement', () => {
  const before = getRemainingCounts(state);
  const placed = placeNumber(state, emptyIndex, correctValue, game.solution);
  const after = getRemainingCounts(placed);

  // The placed number lost exactly one remaining placement.
  assert.equal(after[correctValue], before[correctValue] - 1);
  // All other numbers are unchanged.
  for (let value = 1; value <= 9; value++) {
    if (value !== correctValue) {
      assert.equal(after[value], before[value], `count for ${value}`);
    }
  }
  // The keypad model reflects the new count.
  const model = buildKeypadModel(placed);
  const button = model.buttons.find((b) => b.kind === 'number' && b.value === correctValue);
  assert.equal(button.remaining, after[correctValue]);
});

test('getRemainingCounts does not mutate the state and validates its input', () => {
  const snapshot = JSON.parse(JSON.stringify(state));
  getRemainingCounts(state);
  assert.deepEqual(JSON.parse(JSON.stringify(state)), snapshot);

  assert.throws(() => getRemainingCounts(null), /game state/);
  assert.throws(() => getRemainingCounts({}), /game state/);
  assert.throws(() => getRemainingCounts({ cells: [] }), /81 cells/);
  assert.throws(
    () => getRemainingCounts({ cells: Array(81).fill({ state: 'magic', value: 0 }) }),
    /state must be one of/
  );
});
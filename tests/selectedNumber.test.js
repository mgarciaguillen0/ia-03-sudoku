import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getSelectedNumber,
  getStrongHighlightCells,
  getSoftHighlightRowsCols,
  applyNumberHighlightsToModel,
} from '../js/selectedNumber.js';
import { buildBoardModel } from '../js/render.js';
import { createInitialState, clearCell } from '../js/state.js';
import { placeNumber } from '../js/entry.js';
import { loadPuzzle } from '../js/loader.js';
import easyPuzzle from '../data/puzzle-easy.js';

const game = loadPuzzle(easyPuzzle);
const state = createInitialState(game);
const model = buildBoardModel(state);

// Independent expectations, computed straight from the state (never from the
// implementation under test).
function expectedStrong(s, number) {
  const result = [];
  for (let i = 0; i < 81; i++) {
    if (s.cells[i].value === number) result.push(i);
  }
  return result;
}

function expectedSoft(s, number) {
  const rows = new Set();
  const cols = new Set();
  for (let i = 0; i < 81; i++) {
    if (s.cells[i].value === number) {
      rows.add(Math.floor(i / 9));
      cols.add(i % 9);
    }
  }
  return { rows: [...rows].sort((a, b) => a - b), cols: [...cols].sort((a, b) => a - b) };
}

function firstIndexOf(s, predicate) {
  return s.cells.findIndex(predicate);
}

// ---------------------------------------------------------------------------
// The selected number
// ---------------------------------------------------------------------------

test('with a selected cell containing a number, the selected number is that number', () => {
  // An initial (given) cell: its value wins over any last-pressed number.
  const initialIndex = firstIndexOf(state, (c) => c.state === 'initial');
  const initialValue = state.cells[initialIndex].value;
  const otherNumber = (initialValue % 9) + 1; // a different number 1..9
  assert.notEqual(otherNumber, initialValue);
  assert.equal(getSelectedNumber(state, initialIndex, otherNumber), initialValue);
  assert.equal(getSelectedNumber(state, initialIndex, null), initialValue);

  // A wrong cell also carries a value: the selected number is that value.
  const emptyIndex = firstIndexOf(state, (c) => c.state === 'empty');
  const wrongValue = game.solution[emptyIndex] === 1 ? 2 : 1; // wrong on purpose
  const wrongState = placeNumber(state, emptyIndex, wrongValue, game.solution);
  assert.equal(wrongState.cells[emptyIndex].state, 'wrong');
  assert.equal(getSelectedNumber(wrongState, emptyIndex, null), wrongValue);

  // A correct (locked) cell: its value is the selected number too.
  const correctIndex = firstIndexOf(state, (c) => c.state === 'empty');
  const correctState = placeNumber(state, correctIndex, game.solution[correctIndex], game.solution);
  assert.equal(correctState.cells[correctIndex].state, 'correct');
  assert.equal(getSelectedNumber(correctState, correctIndex, null), game.solution[correctIndex]);
});

test('with an empty selected cell and a keypad button pressed, the selected number is the button number', () => {
  const emptyIndex = firstIndexOf(state, (c) => c.state === 'empty');
  assert.equal(state.cells[emptyIndex].value, 0); // the cell is empty
  assert.equal(getSelectedNumber(state, emptyIndex, 4), 4);
  assert.equal(getSelectedNumber(state, emptyIndex, 9), 9);

  // With no cell selected at all, the last pressed number still applies.
  assert.equal(getSelectedNumber(state, null, 6), 6);

  // Nothing selected and nothing pressed: no selected number.
  assert.equal(getSelectedNumber(state, null, null), null);
  assert.equal(getSelectedNumber(state, emptyIndex, null), null);
});

test('the selected-number function rejects invalid inputs', () => {
  assert.throws(() => getSelectedNumber(state, -1, null), /integer from 0 to 80/);
  assert.throws(() => getSelectedNumber(state, 81, null), /integer from 0 to 80/);
  assert.throws(() => getSelectedNumber(state, 1.5, null), /integer from 0 to 80/);
  assert.throws(() => getSelectedNumber(state, null, 0), /integer from 1 to 9/);
  assert.throws(() => getSelectedNumber(state, null, 10), /integer from 1 to 9/);
  assert.throws(() => getSelectedNumber(null, null, null), /game state/);
});

// ---------------------------------------------------------------------------
// Strong highlight: every cell containing the selected number
// ---------------------------------------------------------------------------

test('the strong highlight returns all initial and correct cells with the selected number', () => {
  for (const number of [1, 5, 9]) {
    const strong = getStrongHighlightCells(state, number);
    // Exactly the cells whose value equals the number (in the initial state
    // these are all initial cells; correct cells join once placed).
    assert.deepEqual(strong, expectedStrong(state, number), `strong set for ${number}`);
    // Every strongly highlighted cell contains the number, and every cell
    // containing the number is strongly highlighted.
    for (const index of strong) {
      assert.equal(state.cells[index].value, number);
    }
    // No duplicates, sorted.
    assert.equal(new Set(strong).size, strong.length);
    assert.deepEqual(strong, [...strong].sort((a, b) => a - b));
  }

  // A number that appears nowhere: no strong highlight.
  const absent = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(
    (n) => !state.cells.some((c) => c.value === n)
  );
  if (absent !== undefined) {
    assert.deepEqual(getStrongHighlightCells(state, absent), []);
  }

  // No selected number: no strong highlight.
  assert.deepEqual(getStrongHighlightCells(state, null), []);
});

test('the strong highlight includes correct cells placed by the player', () => {
  // Place a correct number in an empty cell: it becomes 'correct' and must
  // join the strong highlight of that number.
  const index = firstIndexOf(state, (c) => c.state === 'empty');
  const value = game.solution[index];
  const placed = placeNumber(state, index, value, game.solution);
  assert.equal(placed.cells[index].state, 'correct');

  const strong = getStrongHighlightCells(placed, value);
  assert.ok(strong.includes(index), 'the placed correct cell is strongly highlighted');
  assert.deepEqual(strong, expectedStrong(placed, value));
});

// ---------------------------------------------------------------------------
// Soft highlight: every row and column where the number already appears
// ---------------------------------------------------------------------------

test('the soft highlight returns every row and column containing the selected number', () => {
  for (const number of [1, 5, 9]) {
    const { rows, cols } = getSoftHighlightRowsCols(state, number);
    const expected = expectedSoft(state, number);
    assert.deepEqual(rows, expected.rows, `rows for ${number}`);
    assert.deepEqual(cols, expected.cols, `cols for ${number}`);

    // Every listed row really contains the number, and every row that
    // contains it is listed (same for columns).
    for (const r of rows) {
      assert.ok(
        state.cells.slice(r * 9, r * 9 + 9).some((c) => c.value === number),
        `row ${r} must contain ${number}`
      );
    }
    for (const c of cols) {
      assert.ok(
        state.cells.filter((_, i) => i % 9 === c).some((cell) => cell.value === number),
        `col ${c} must contain ${number}`
      );
    }
    // No duplicates, sorted.
    assert.equal(new Set(rows).size, rows.length);
    assert.equal(new Set(cols).size, cols.length);
  }

  // No selected number: no soft highlight.
  assert.deepEqual(getSoftHighlightRowsCols(state, null), { rows: [], cols: [] });
});

// ---------------------------------------------------------------------------
// Applying the highlights to the board model (strong wins over soft)
// ---------------------------------------------------------------------------

test('the model gets the strong and soft classes, strong winning over soft', () => {
  const number = 5;
  const strong = getStrongHighlightCells(state, number);
  const { rows, cols } = getSoftHighlightRowsCols(state, number);
  const highlighted = applyNumberHighlightsToModel(model, strong, rows, cols);

  const strongSet = new Set(strong);
  const rowSet = new Set(rows);
  const colSet = new Set(cols);
  for (const cell of highlighted.cells) {
    const isStrong = cell.classes.includes('cell-number-strong');
    const isSoft = cell.classes.includes('cell-number-soft');
    if (strongSet.has(cell.index)) {
      assert.ok(isStrong, `cell ${cell.index} must be strongly highlighted`);
      assert.ok(!isSoft, `a strongly highlighted cell never carries the soft class`);
    } else if (rowSet.has(cell.row) || colSet.has(cell.col)) {
      assert.ok(isSoft, `cell ${cell.index} in a soft row/col must be softly highlighted`);
      assert.ok(!isStrong);
    } else {
      assert.ok(!isStrong && !isSoft, `cell ${cell.index} must not be highlighted`);
    }
    // A cell never carries both classes at once.
    assert.ok(!(isStrong && isSoft));
  }

  // The input model is not mutated.
  assert.ok(model.cells.every((c) => !c.classes.includes('cell-number-strong')));
  assert.ok(model.cells.every((c) => !c.classes.includes('cell-number-soft')));
});

// ---------------------------------------------------------------------------
// Highlights are recalculated when the selection or a cell's content changes
// ---------------------------------------------------------------------------

test('highlights update after a cell content change', () => {
  const index = firstIndexOf(state, (c) => c.state === 'empty');
  const value = game.solution[index];

  // Before the change: the cell is empty, so the number is not there yet.
  const beforeStrong = getStrongHighlightCells(state, value);
  const beforeSoft = getSoftHighlightRowsCols(state, value);
  assert.ok(!beforeStrong.includes(index));

  // Place the correct number: the state changes, and the highlights are
  // recomputed from the NEW state (derived, never cached).
  const placed = placeNumber(state, index, value, game.solution);
  const afterStrong = getStrongHighlightCells(placed, value);
  const afterSoft = getSoftHighlightRowsCols(placed, value);

  assert.ok(afterStrong.includes(index), 'the placed cell joins the strong highlight');
  assert.deepEqual(afterStrong, expectedStrong(placed, value));
  assert.deepEqual(afterSoft, expectedSoft(placed, value));
  // The row and column of the placed cell are now soft-highlighted too.
  const row = Math.floor(index / 9);
  const col = index % 9;
  assert.ok(afterSoft.rows.includes(row));
  assert.ok(afterSoft.cols.includes(col));

  // Deleting the cell (a wrong placement can be deleted; here we clear the
  // same cell via clearCell on a wrong state) removes it from the highlights.
  const wrongIndex = firstIndexOf(placed, (c) => c.state === 'empty');
  const wrongValue = game.solution[wrongIndex] === 1 ? 2 : 1;
  const wrongState = placeNumber(placed, wrongIndex, wrongValue, game.solution);
  const cleared = clearCell(wrongState, wrongIndex);
  assert.ok(!getStrongHighlightCells(cleared, wrongValue).includes(wrongIndex));
});

test('highlights update when the selection changes', () => {
  // The selected number follows the selected cell: selecting a cell with a
  // number changes the highlights without any state change.
  const withNumber = firstIndexOf(state, (c) => c.state === 'initial');
  const empty = firstIndexOf(state, (c) => c.state === 'empty');

  const numberA = getSelectedNumber(state, withNumber, null);
  const strongA = getStrongHighlightCells(state, numberA);
  const softA = getSoftHighlightRowsCols(state, numberA);

  // The empty cell has no value: the selected number falls back to the last
  // pressed button, so the highlights follow the new selection.
  const numberB = getSelectedNumber(state, empty, 3);
  assert.equal(numberB, 3);
  const strongB = getStrongHighlightCells(state, numberB);
  const softB = getSoftHighlightRowsCols(state, numberB);

  assert.deepEqual(strongA, expectedStrong(state, numberA));
  assert.deepEqual(strongB, expectedStrong(state, numberB));
  assert.deepEqual(softA, expectedSoft(state, numberA));
  assert.deepEqual(softB, expectedSoft(state, numberB));
});
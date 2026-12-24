import test from 'node:test';
import assert from 'node:assert/strict';

import { getConflictCells, applyConflictsToModel } from '../js/conflicts.js';
import { CELL_STATE, createInitialState, clearCell } from '../js/state.js';
import { placeNumber } from '../js/entry.js';
import { buildBoardModel } from '../js/render.js';
import { loadPuzzle } from '../js/loader.js';
import easyPuzzle from '../data/puzzle-easy.js';

const game = loadPuzzle(easyPuzzle);
const state = createInitialState(game);

// Builds a synthetic state from a grid of values and a set of wrong indices.
// Every non-wrong cell keeps state 'empty' (or 'initial' when the value is a
// given); wrong cells get state 'wrong'. This gives full control over which
// cells are wrong and which cells hold the same number.
function makeState(values, wrongIndices = []) {
  const wrong = new Set(wrongIndices);
  const cells = values.map((value, index) => ({
    state: wrong.has(index) ? CELL_STATE.WRONG : CELL_STATE.EMPTY,
    value,
  }));
  return Object.freeze({ cells: Object.freeze(cells), errorCount: wrong.size });
}

// An independent, brute-force reference implementation of the conflict rule:
// a cell conflicts when it shares a row, column or 3x3 block with a wrong cell
// AND holds the same number as that wrong cell (the wrong cell itself excluded).
function expectedConflicts(values, wrongIndices) {
  const wrong = new Set(wrongIndices);
  const result = new Set();
  for (let w = 0; w < 81; w++) {
    if (!wrong.has(w)) continue;
    const value = values[w];
    const row = Math.floor(w / 9);
    const col = w % 9;
    const blockRow = Math.floor(row / 3) * 3;
    const blockCol = Math.floor(col / 3) * 3;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const inRow = r === row;
        const inCol = c === col;
        const inBlock = r >= blockRow && r < blockRow + 3 && c >= blockCol && c < blockCol + 3;
        if (!(inRow || inCol || inBlock)) continue;
        const candidate = r * 9 + c;
        if (candidate === w) continue;
        if (values[candidate] !== value) continue;
        result.add(candidate);
      }
    }
  }
  return [...result].sort((a, b) => a - b);
}

test('with one wrong cell, the function returns the same-number cells in its row, column and block', () => {
  // A controlled 9x9 grid. The wrong cell is at index 40 (row 4, col 4) with
  // value 7. We place other 7s in its row, column and block, plus 7s that are
  // NOT in any of those units (they must NOT be marked).
  const values = new Array(81).fill(0);
  values[40] = 7; // the wrong cell
  // Same row (row 4): indices 36..44. Put 7s at 37 and 43.
  values[37] = 7;
  values[43] = 7;
  // Same column (col 4): indices 4, 13, 22, 31, 49, 58, 67, 76. Put 7 at 58.
  values[58] = 7;
  // Same block (block rows 3-5, cols 3-5): indices 30,31,32,39,40,41,48,49,50.
  // Put a 7 inside the block but not in row 4 or col 4: index 30 (row 3, col 3).
  values[30] = 7;
  // A 7 far away (row 8, col 8 = index 80): must NOT be marked.
  values[80] = 7;

  const wrongIndex = 40;
  const result = getConflictCells(makeState(values, [wrongIndex]));

  // The same-number cells in the row, column and block are marked.
  assert.ok(result.includes(37), 'same row');
  assert.ok(result.includes(43), 'same row');
  assert.ok(result.includes(58), 'same column');
  assert.ok(result.includes(30), 'same block');
  // The wrong cell itself is excluded (it keeps its own 'cell-wrong' mark).
  assert.ok(!result.includes(wrongIndex), 'wrong cell excluded');
  // A same-number cell outside the row/column/block is NOT marked.
  assert.ok(!result.includes(80), 'outside units not marked');

  // Cross-check against the independent reference implementation.
  assert.deepEqual(result, expectedConflicts(values, [wrongIndex]));
});

test('with no wrong cells, the function returns no conflicts', () => {
  // The initial state has no wrong cells.
  assert.deepEqual(getConflictCells(state), []);

  // A synthetic state with values but no wrong cells also returns no conflicts.
  const values = new Array(81).fill(0);
  values[0] = 5;
  values[1] = 5; // duplicate, but neither is wrong
  assert.deepEqual(getConflictCells(makeState(values, [])), []);
});

test('correcting the wrong cell removes its conflicts from the result', () => {
  const emptyIndex = game.emptyCells[0];
  const correctValue = game.solution[emptyIndex];
  const wrongValues = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== correctValue);
  const wrongValue = wrongValues[0];

  // Place a wrong number: the cell becomes 'wrong'.
  const wrong = placeNumber(state, emptyIndex, wrongValue, game.solution);
  assert.equal(wrong.cells[emptyIndex].state, CELL_STATE.WRONG);

  // Correct it: the cell becomes 'correct' (locked), so it is no longer wrong.
  const corrected = placeNumber(wrong, emptyIndex, correctValue, game.solution);
  assert.equal(corrected.cells[emptyIndex].state, CELL_STATE.CORRECT);

  // The conflict marking is derived from the current state: with no wrong cell,
  // there are no conflicts.
  assert.deepEqual(getConflictCells(corrected), []);
});

test('deleting the wrong cell removes its conflicts from the result', () => {
  const emptyIndex = game.emptyCells[0];
  const correctValue = game.solution[emptyIndex];
  const wrongValues = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== correctValue);
  const wrongValue = wrongValues[0];

  // Place a wrong number, then delete it: the cell becomes 'empty' with value 0.
  const wrong = placeNumber(state, emptyIndex, wrongValue, game.solution);
  const cleared = clearCell(wrong, emptyIndex);
  assert.deepEqual(cleared.cells[emptyIndex], { state: CELL_STATE.EMPTY, value: 0 });

  // With no wrong cell, there are no conflicts.
  assert.deepEqual(getConflictCells(cleared), []);
});

test('the conflict mark is recalculated from the current state, not cached', () => {
  // Two different wrong cells in the same state shape produce different results.
  const valuesA = new Array(81).fill(0);
  valuesA[40] = 7;
  valuesA[37] = 7; // same row as 40
  const stateA = makeState(valuesA, [40]);

  const valuesB = new Array(81).fill(0);
  valuesB[40] = 7;
  valuesB[37] = 9; // no longer the same number
  const stateB = makeState(valuesB, [40]);

  // The result depends only on the current state: changing the value removes
  // the conflict even though the wrong cell is unchanged.
  assert.ok(getConflictCells(stateA).includes(37));
  assert.ok(!getConflictCells(stateB).includes(37));
});

test('multiple wrong cells union their conflicts without duplicates', () => {
  const values = new Array(81).fill(0);
  values[40] = 7; // wrong, row 4 col 4
  values[37] = 7; // same row as 40
  values[49] = 7; // same column as 40
  values[13] = 3; // wrong, row 1 col 4
  values[22] = 3; // same column as 13

  const result = getConflictCells(makeState(values, [40, 13]));
  // No duplicates, sorted.
  assert.equal(new Set(result).size, result.length);
  assert.deepEqual(result, [...result].sort((a, b) => a - b));
  // Cross-check against the reference implementation.
  assert.deepEqual(result, expectedConflicts(values, [40, 13]));
});

test('applyConflictsToModel adds the conflict class without changing cell states', () => {
  const values = new Array(81).fill(0);
  values[40] = 7;
  values[37] = 7;
  values[58] = 7;
  const conflictState = makeState(values, [40]);
  const conflicts = getConflictCells(conflictState);
  const model = buildBoardModel(conflictState);
  const marked = applyConflictsToModel(model, conflicts);

  // Exactly the conflict indices carry the 'cell-conflict' class.
  const conflictSet = new Set(conflicts);
  for (const cell of marked.cells) {
    const hasMark = cell.classes.includes('cell-conflict');
    assert.equal(hasMark, conflictSet.has(cell.index), `conflict class for ${cell.index}`);
  }

  // No cell state is changed: the wrong cell stays 'wrong', others stay 'empty'.
  assert.equal(marked.cells[40].state, CELL_STATE.WRONG);
  assert.equal(marked.cells[37].state, CELL_STATE.EMPTY);

  // The input model is not mutated.
  assert.ok(!model.cells[37].classes.includes('cell-conflict'));
});

test('getConflictCells validates its input and does not mutate the state', () => {
  const snapshot = JSON.parse(JSON.stringify(state));
  getConflictCells(state);
  assert.deepEqual(JSON.parse(JSON.stringify(state)), snapshot);

  assert.throws(() => getConflictCells(null), /game state/);
  assert.throws(() => getConflictCells({}), /game state/);
  assert.throws(() => getConflictCells({ cells: [] }), /81 cells/);
});

import test from 'node:test';
import assert from 'node:assert/strict';

import { isGameComplete, getEndMessage } from '../js/gameEnd.js';
import { CELL_STATE, createInitialState, setCellState } from '../js/state.js';
import { placeNumber } from '../js/entry.js';
import { loadPuzzle } from '../js/loader.js';
import easyPuzzle from '../data/puzzle-easy.js';

const game = loadPuzzle(easyPuzzle);
const state = createInitialState(game);

// Builds a state where every empty cell is filled with the solution value,
// except the cells in `skipIndices` (left empty) and `wrongIndices` (marked
// 'wrong'). Used to construct states with a precise mix of cell states.
function buildState({ skipIndices = [], wrongIndices = [] } = {}) {
  let current = state;
  for (let i = 0; i < 81; i++) {
    if (current.cells[i].state !== CELL_STATE.EMPTY) continue;
    if (skipIndices.includes(i)) continue; // leave this cell empty
    if (wrongIndices.includes(i)) {
      current = setCellState(current, i, CELL_STATE.WRONG, game.solution[i]);
    } else {
      current = placeNumber(current, i, game.solution[i], game.solution);
    }
  }
  return current;
}

test('isGameComplete returns false while any cell is empty', () => {
  // The initial state has empty cells: not complete.
  assert.equal(isGameComplete(state), false);

  // All cells filled except one left empty: still not complete.
  const lastEmpty = game.emptyCells[game.emptyCells.length - 1];
  const withOneEmpty = buildState({ skipIndices: [lastEmpty] });
  assert.equal(withOneEmpty.cells[lastEmpty].state, CELL_STATE.EMPTY);
  assert.equal(isGameComplete(withOneEmpty), false);
});

test('isGameComplete returns false while any cell is wrong', () => {
  // All cells filled, but one is wrong: not complete.
  const wrongIndex = game.emptyCells[0];
  const withWrong = buildState({ wrongIndices: [wrongIndex] });
  assert.equal(withWrong.cells[wrongIndex].state, CELL_STATE.WRONG);
  assert.equal(isGameComplete(withWrong), false);

  // A wrong cell among otherwise correct ones: still not complete.
  const withTwoWrong = buildState({ wrongIndices: [wrongIndex, game.emptyCells[1]] });
  assert.equal(isGameComplete(withTwoWrong), false);
});

test('isGameComplete returns true when all cells are initial or correct', () => {
  // Every empty cell filled with its solution value: complete.
  const solved = buildState();
  assert.equal(isGameComplete(solved), true);

  // The complete state really is all initial/correct (no empty, no wrong).
  assert.equal(
    solved.cells.every(
      (cell) => cell.state === CELL_STATE.INITIAL || cell.state === CELL_STATE.CORRECT
    ),
    true
  );
});

test('isGameComplete validates its input', () => {
  assert.throws(() => isGameComplete(null), /game state/);
  assert.throws(() => isGameComplete({ cells: [] }), /81 cells/);
});

test('getEndMessage includes the number of errors', () => {
  assert.equal(getEndMessage(0), 'Solved! You made 0 errors.');
  assert.equal(getEndMessage(1), 'Solved! You made 1 error.');
  assert.equal(getEndMessage(3), 'Solved! You made 3 errors.');
});

test('the end message derives from the state error count when the game ends', () => {
  // One wrong placement first: the error counter is 1 and the game is not
  // complete (the other cells are still empty).
  const wrongIndex = game.emptyCells[0];
  const wrongValue = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((v) => v !== game.solution[wrongIndex]);
  const wrong = placeNumber(state, wrongIndex, wrongValue, game.solution);
  assert.equal(wrong.errorCount, 1);
  assert.equal(isGameComplete(wrong), false);

  // Fill every remaining empty cell correctly: the wrong cell is still wrong,
  // so the game is not complete yet.
  let current = wrong;
  for (let i = 0; i < 81; i++) {
    if (current.cells[i].state === CELL_STATE.EMPTY) {
      current = placeNumber(current, i, game.solution[i], game.solution);
    }
  }
  assert.equal(isGameComplete(current), false);
  assert.equal(current.errorCount, 1);

  // Correcting the wrong cell completes the game; the message carries the count.
  const solved = placeNumber(current, wrongIndex, game.solution[wrongIndex], game.solution);
  assert.equal(isGameComplete(solved), true);
  assert.equal(solved.errorCount, 1);
  assert.equal(getEndMessage(solved.errorCount), 'Solved! You made 1 error.');
});
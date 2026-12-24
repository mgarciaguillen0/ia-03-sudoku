import test from 'node:test';
import assert from 'node:assert/strict';

import { restartGame, selectLevel, freshGame } from '../js/restart.js';
import { CELL_STATE, createInitialState } from '../js/state.js';
import { loadPuzzle } from '../js/loader.js';
import { placeNumber } from '../js/entry.js';
import { buildBoardModel } from '../js/render.js';
import { buildKeypadModel } from '../js/keypad.js';
import { isGameComplete } from '../js/gameEnd.js';
import easyPuzzle from '../data/puzzle-easy.js';
import hardPuzzle from '../data/puzzle-hard.js';

const easy = loadPuzzle(easyPuzzle);
const hard = loadPuzzle(hardPuzzle);
const games = [easy, hard];

// A digit different from the solution at `index` (a wrong placement).
function wrongValueFor(game, index) {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].find((v) => v !== game.solution[index]);
}

// A played state for `game`: one correct cell and one wrong cell (one error).
function playedState(game) {
  const [correctIndex, wrongIndex] = game.emptyCells;
  let state = createInitialState(game);
  state = placeNumber(state, correctIndex, game.solution[correctIndex], game.solution);
  state = placeNumber(state, wrongIndex, wrongValueFor(game, wrongIndex), game.solution);
  return state;
}

test('restartGame returns the initial state: entered cells cleared, error counter zeroed', () => {
  const played = playedState(easy);
  // Sanity: the played state has one error, one correct and one wrong cell.
  assert.equal(played.errorCount, 1);
  assert.equal(played.cells.filter((c) => c.state === CELL_STATE.CORRECT).length, 1);
  assert.equal(played.cells.filter((c) => c.state === CELL_STATE.WRONG).length, 1);

  const restarted = restartGame(easy);

  // The error counter is zeroed.
  assert.equal(restarted.errorCount, 0);
  // The restarted state is exactly the initial state of the same puzzle.
  assert.deepEqual(restarted, createInitialState(easy));
  // No correct or wrong cells remain.
  assert.equal(
    restarted.cells.some((c) => c.state === CELL_STATE.CORRECT || c.state === CELL_STATE.WRONG),
    false
  );
});

test('restartGame preserves the initial cells and clears the entered ones', () => {
  const restarted = restartGame(easy);
  for (let i = 0; i < 81; i++) {
    const cell = restarted.cells[i];
    if (easy.initial[i] !== 0) {
      // Given cells keep their value and state.
      assert.equal(cell.state, CELL_STATE.INITIAL);
      assert.equal(cell.value, easy.initial[i]);
    } else {
      // Every other cell is empty again.
      assert.equal(cell.state, CELL_STATE.EMPTY);
      assert.equal(cell.value, 0);
    }
  }
});

test('selectLevel returns the loaded puzzle for the chosen level', () => {
  assert.equal(selectLevel('easy', games), easy);
  assert.equal(selectLevel('hard', games), hard);
  assert.equal(selectLevel('easy', games).level, 'easy');
  assert.equal(selectLevel('hard', games).level, 'hard');
});

test('easy and hard are different puzzles (different initial cells and solutions)', () => {
  assert.notDeepEqual(easy.initial, hard.initial);
  assert.notDeepEqual(easy.solution, hard.solution);
});

test('selectLevel throws for an unknown level or a malformed collection', () => {
  assert.throws(() => selectLevel('medium', games), /Unknown level/);
  assert.throws(() => selectLevel('easy', null), /array of loaded puzzles/);
});

test('a level change starts a new game with a fresh state', () => {
  // Play the easy game first: it has errors and a selection.
  const played = playedState(easy);
  assert.equal(played.errorCount, 1);

  // Choosing hard loads the hard puzzle and starts a fresh game.
  const chosen = selectLevel('hard', games);
  const fresh = freshGame(chosen);

  assert.equal(fresh.state.errorCount, 0);
  assert.deepEqual(fresh.state, createInitialState(hard));
  assert.equal(fresh.selectedIndex, null);
  assert.equal(fresh.lastPressedNumber, null);
  // The fresh state reflects the hard puzzle, not the played easy one.
  assert.notDeepEqual(fresh.state.cells, played.cells);
});

test('freshGame resets the state, the selection and the last pressed number', () => {
  const fresh = freshGame(easy);
  assert.deepEqual(fresh.state, createInitialState(easy));
  assert.equal(fresh.state.errorCount, 0);
  assert.equal(fresh.selectedIndex, null);
  assert.equal(fresh.lastPressedNumber, null);
});

test('after restart the keypad counts match the initial state', () => {
  // A correct placement reduces the remaining count of its digit.
  const [correctIndex] = easy.emptyCells;
  const played = placeNumber(
    createInitialState(easy),
    correctIndex,
    easy.solution[correctIndex],
    easy.solution
  );
  const playedModel = buildKeypadModel(played);
  const initialModel = buildKeypadModel(createInitialState(easy));

  // The played keypad differs from the initial one...
  assert.notDeepEqual(playedModel, initialModel);
  // ...and after restart the counts are back to the initial state.
  assert.deepEqual(buildKeypadModel(restartGame(easy)), initialModel);
});

test('the board model of a fresh state has no correct/wrong classes and keeps the givens', () => {
  const played = playedState(easy);
  const playedModel = buildBoardModel(played);
  assert.ok(
    playedModel.cells.some((c) => c.classes.includes('cell-correct') || c.classes.includes('cell-wrong'))
  );

  const freshModel = buildBoardModel(restartGame(easy));
  for (const cell of freshModel.cells) {
    assert.equal(cell.classes.includes('cell-correct'), false);
    assert.equal(cell.classes.includes('cell-wrong'), false);
    if (easy.initial[cell.index] !== 0) {
      assert.equal(cell.isInitial, true);
      assert.equal(cell.value, easy.initial[cell.index]);
    }
  }
});

test('a fresh state is not complete, so the end message is cleared after restart', () => {
  // The end message is derived from the state on every render: a fresh state
  // is never complete (the puzzles have empty cells), so the message clears.
  assert.equal(isGameComplete(playedState(easy)), false);
  assert.equal(isGameComplete(restartGame(easy)), false);
  assert.equal(restartGame(easy).errorCount, 0); // the counter shows 0
});
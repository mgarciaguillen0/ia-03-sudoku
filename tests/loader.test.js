import test from 'node:test';
import assert from 'node:assert/strict';

import { loadPuzzle, isValidSolution, matchesInitial, countSolutions } from '../js/loader.js';
import easyPuzzle from '../data/puzzle-easy.js';
import hardPuzzle from '../data/puzzle-hard.js';

// A known valid Sudoku solution (used as a base for building test cases).
const VALID_SOLUTION = [
  5, 3, 4, 6, 7, 8, 9, 1, 2,
  6, 7, 2, 1, 9, 5, 3, 4, 8,
  1, 9, 8, 3, 4, 2, 5, 6, 7,
  8, 5, 9, 7, 6, 1, 4, 2, 3,
  4, 2, 6, 8, 5, 3, 7, 9, 1,
  7, 1, 3, 9, 2, 4, 8, 5, 6,
  9, 6, 1, 5, 3, 7, 2, 8, 4,
  2, 8, 7, 4, 1, 9, 6, 3, 5,
  3, 4, 5, 2, 8, 6, 1, 7, 9,
];

// Initial cells matching VALID_SOLUTION (the easy puzzle's givens).
const MATCHING_INITIAL = easyPuzzle.initial;

function makePuzzle(overrides = {}) {
  return {
    id: 'test',
    level: 'test',
    initial: MATCHING_INITIAL.slice(),
    solution: VALID_SOLUTION.slice(),
    ...overrides,
  };
}

test('loader accepts a valid puzzle and returns initial cells and solution', () => {
  const game = loadPuzzle(makePuzzle());
  assert.deepEqual(game.initial, MATCHING_INITIAL);
  assert.deepEqual(game.solution, VALID_SOLUTION);
  assert.equal(game.level, 'test');
  // emptyCells lists exactly the indices where the initial cells are 0.
  const expectedEmpty = MATCHING_INITIAL
    .map((cell, index) => (cell === 0 ? index : -1))
    .filter((index) => index !== -1);
  assert.deepEqual(game.emptyCells, expectedEmpty);
  assert.equal(game.emptyCells.length, 81 - MATCHING_INITIAL.filter((c) => c !== 0).length);
});

test('loader rejects a solution with a duplicate in a row', () => {
  const solution = VALID_SOLUTION.slice();
  solution[1] = solution[0]; // duplicate 5 in row 0
  assert.throws(() => loadPuzzle(makePuzzle({ solution })), /not a valid Sudoku/);
});

test('loader rejects a solution with a duplicate in a column', () => {
  const solution = VALID_SOLUTION.slice();
  solution[9] = solution[0]; // duplicate 5 in column 0
  assert.throws(() => loadPuzzle(makePuzzle({ solution })), /not a valid Sudoku/);
});

test('loader rejects a solution with a duplicate in a block', () => {
  const solution = VALID_SOLUTION.slice();
  solution[10] = solution[0]; // duplicate 5 in the top-left block
  assert.throws(() => loadPuzzle(makePuzzle({ solution })), /not a valid Sudoku/);
});

test('loader rejects a solution that does not match the initial cells', () => {
  const initial = MATCHING_INITIAL.slice();
  initial[0] = 9; // given 9 where the solution has 5
  assert.throws(() => loadPuzzle(makePuzzle({ initial })), /does not match/);
});

test('loader rejects a puzzle with more than one solution', () => {
  // A puzzle with a single given has many solutions.
  const initial = new Array(81).fill(0);
  initial[0] = 5;
  assert.throws(
    () => loadPuzzle(makePuzzle({ initial })),
    /more than one solution/,
  );
});

test('loader rejects malformed puzzles', () => {
  assert.throws(() => loadPuzzle(null), /must be an object/);
  assert.throws(() => loadPuzzle(makePuzzle({ level: '' })), /level identifier/);
  assert.throws(
    () => loadPuzzle(makePuzzle({ initial: new Array(80).fill(0) })),
    /81 cells/,
  );
  assert.throws(
    () => loadPuzzle(makePuzzle({ initial: new Array(81).fill(10) })),
    /0 to 9/,
  );
});

test('isValidSolution and matchesInitial are pure predicates', () => {
  assert.equal(isValidSolution(VALID_SOLUTION), true);
  assert.equal(isValidSolution(new Array(81).fill(0)), false);
  assert.equal(matchesInitial(MATCHING_INITIAL, VALID_SOLUTION), true);
  const mismatched = MATCHING_INITIAL.slice();
  mismatched[0] = 1;
  assert.equal(matchesInitial(mismatched, VALID_SOLUTION), false);
});

test('countSolutions finds exactly one solution for the valid puzzle', () => {
  assert.equal(countSolutions(MATCHING_INITIAL, 2), 1);
});

test('data/puzzle-easy.js is a valid, unique easy puzzle', () => {
  const game = loadPuzzle(easyPuzzle);
  assert.equal(game.level, 'easy');
  assert.equal(game.initial.length, 81);
  assert.equal(game.solution.length, 81);
  assert.ok(game.emptyCells.length > 0);
});

test('data/puzzle-hard.js is a valid, unique hard puzzle', () => {
  const game = loadPuzzle(hardPuzzle);
  assert.equal(game.level, 'hard');
  assert.equal(game.initial.length, 81);
  assert.equal(game.solution.length, 81);
  assert.ok(game.emptyCells.length > 0);
});

test('the two puzzles have different levels', () => {
  assert.notEqual(easyPuzzle.level, hardPuzzle.level);
});
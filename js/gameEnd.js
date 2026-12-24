// Pure end-of-game module: detects when the game is complete and builds the
// end message. The game ends when all 81 cells are 'initial' or 'correct'
// (no cell is 'empty' or 'wrong'). No DOM, no side effects: every function
// here is a pure function.

import { CELL_STATE } from './state.js';

const SIZE = 9;
const CELLS = SIZE * SIZE;

// Pure check: returns true when every one of the 81 cells is 'initial' or
// 'correct' — i.e. no cell is 'empty' or 'wrong'. This is the end-of-game
// rule; it has no side effects.
export function isGameComplete(state) {
  if (state === null || typeof state !== 'object' || !Array.isArray(state.cells)) {
    throw new Error('isGameComplete requires a game state');
  }
  if (state.cells.length !== CELLS) {
    throw new Error(`cells must be an array of ${CELLS} cells`);
  }
  return state.cells.every(
    (cell) => cell.state === CELL_STATE.INITIAL || cell.state === CELL_STATE.CORRECT
  );
}

// Pure helper: the end message shown when the game is complete, including the
// number of errors made. Singular/plural is handled by the count itself.
export function getEndMessage(errorCount) {
  return `Solved! You made ${errorCount} ${errorCount === 1 ? 'error' : 'errors'}.`;
}
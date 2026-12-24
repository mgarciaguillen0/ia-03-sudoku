// Pure restart/level module: restarting returns the same Sudoku to its
// initial state (entered cells cleared, error counter zeroed), and level
// selection picks the loaded puzzle for a level ("easy" or "hard").
// No DOM, no side effects: every function here is a pure function.

import { createInitialState } from './state.js';

// Returns a fresh initial state for the given loaded puzzle (the structure
// returned by loadPuzzle): every entered cell is cleared, the error counter
// is zero and the initial cells are preserved. Restarting a game is exactly
// this: createInitialState of the same puzzle.
export function restartGame(loadedPuzzle) {
  return createInitialState(loadedPuzzle);
}

// Returns the loaded puzzle whose `level` matches `levelName` from the given
// collection of loaded puzzles (e.g. the easy and hard puzzles). Throws for
// an unknown level or a malformed collection. Pure: it never mutates the
// puzzles and returns the same object it found.
export function selectLevel(levelName, puzzles) {
  if (!Array.isArray(puzzles)) {
    throw new Error('selectLevel requires an array of loaded puzzles');
  }
  const match = puzzles.find(
    (puzzle) => puzzle !== null && typeof puzzle === 'object' && puzzle.level === levelName
  );
  if (match === undefined) {
    throw new Error(`Unknown level: ${String(levelName)}`);
  }
  return match;
}

// Returns the fresh game context used by both the restart button and the
// level selector: a fresh state for the given puzzle (errorCount 0, no
// correct/wrong cells) with the selection and the last pressed number reset.
// The DOM layer applies this to start a new game; the error counter and the
// end message are derived from the fresh state on the next render, so they
// are cleared automatically.
export function freshGame(loadedPuzzle) {
  return {
    state: restartGame(loadedPuzzle),
    selectedIndex: null,
    lastPressedNumber: null,
  };
}
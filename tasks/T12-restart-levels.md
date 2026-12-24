# T12 · Restart and level selection

Depends on: T11

## Goal

Implement restart and choosing another Sudoku or level: restart returns the same Sudoku to its initial state and zeroes the error counter; choosing another Sudoku or level starts a new game.

## Context

Playability rules: restart returns the same Sudoku to its initial state and sets the error counter to zero. Choosing another Sudoku or level starts a new game. Puzzles and levels come from `data/` (see T02).

## Do not

- Do not implement automatic Sudoku generation.
- Do not implement persistence or saving.
- Do not change the game rules.

## Acceptance criteria

- A restart button returns the current Sudoku to its initial state: entered cells are cleared, the error counter is set to zero.
- A level or Sudoku selector starts a new game with the chosen puzzle: fresh state, zero errors.
- After restart or level change, the board, keypad counts and highlights reflect the new state.

## Tests

- Restart clears all entered cells and zeroes the error counter.
- Choosing another level loads the new puzzle with a fresh state.
- After restart, the keypad counts match the initial state.
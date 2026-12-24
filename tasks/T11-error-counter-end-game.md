# T11 · Error counter display and end of game

Depends on: T06, T10

## Goal

Show the error counter and detect the end of the game: when all 81 cells are initial or correct, show a message with the number of errors and stop accepting moves.

## Context

Playability rules: the game ends when all 81 cells are initial or correct. When it ends, a message is shown with the number of errors and the board stops accepting moves. The end detection must be a pure function tested without a browser.

## Do not

- Do not implement restart or level selection yet.
- Do not change the existing cell states.
- Do not add a timer or score.

## Acceptance criteria

- The error counter is displayed and updates after every wrong placement.
- A pure function detects the end of the game: true when all 81 cells are `initial` or `correct`.
- When the game ends, a message is shown with the number of errors.
- When the game ends, the board stops accepting moves: no cell can be selected, changed or deleted.

## Tests

- The end-detection function returns false while any cell is empty or wrong.
- The end-detection function returns true when all cells are initial or correct.
- The message with the error count appears when the game ends.
- After the game ends, moves are refused.
# T02 · Sudoku data format and loading

Depends on: T01

## Goal

Define the data format for a Sudoku puzzle and load it, so the game has a board with initial cells and its complete solution.

## Context

Each Sudoku is stored with its complete solution. The solution must be valid and unique, and must match the initial cells. Data lives in `data/` as plain JavaScript or JSON modules so a small agent can read them with little context.

## Do not

- Do not implement automatic Sudoku generation.
- Do not implement the UI rendering of the board.
- Do not implement game state or move logic.

## Acceptance criteria

- A puzzle module exports: the 81 initial cells (0 for empty), the complete solution, and a level identifier.
- At least two puzzles with different levels exist in `data/`.
- A loader function validates that the solution is a valid, unique Sudoku and matches the initial cells; it rejects invalid data.
- Loading a puzzle returns a game-ready structure: initial cells, solution, and empty cells for the rest.

## Tests

- The loader accepts a valid puzzle and returns initial cells and solution.
- The loader rejects a puzzle whose solution is invalid (duplicate in a row, column or block).
- The loader rejects a puzzle whose solution does not match the initial cells.
- The uniqueness check rejects a puzzle with more than one solution.
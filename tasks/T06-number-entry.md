# T06 · Number entry, solution check and cell states

Depends on: T03, T05

## Goal

Implement placing a number in a cell: it is compared with the solution, becoming `correct` (locked) or `wrong` (marked, error counter increases). Only wrong cells can be deleted.

## Context

Playability rules: when the player places a number, it is compared with the solution. If correct, the cell becomes `correct`: shown with its own style, different from initial cells, and locked — it can no longer be changed or deleted. If incorrect, the cell becomes `wrong`: clearly marked as an error, the error counter increases by one, and the cell can be corrected or deleted. Only wrong cells can be deleted. The check must be a pure function tested without a browser.

## Do not

- Do not implement the keypad UI yet.
- Do not implement the error counter display yet.
- Do not implement conflict marking with same-number cells yet.

## Acceptance criteria

- A pure function checks a placed number against the solution and returns whether it is correct.
- Placing a correct number sets the cell to `correct` with its own style, different from initial cells; the cell is locked: it can no longer be changed or deleted.
- Placing a wrong number sets the cell to `wrong`, clearly marked as an error, and increases the error counter by one.
- A wrong cell can be corrected (replaced by another number) or deleted (back to `empty`).
- Deleting an `initial` or `correct` cell is refused.
- The error counter is part of the state and increases only on wrong placements.

## Tests

- A correct placement sets the cell to `correct` and locks it.
- A wrong placement sets the cell to `wrong` and increases the error counter by one.
- A wrong cell can be replaced by another number or deleted.
- Deleting an `initial` or `correct` cell is refused.
- The error counter does not increase on correct placements or deletions.
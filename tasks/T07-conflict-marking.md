# T07 · Conflict marking with same-number cells

Depends on: T06

## Goal

While there is a wrong number, mark also the cells in the same row, column or block that contain that same number.

## Context

Playability rule: while there is a wrong number, the cells in the same row, column or block that contain that same number are also marked. This is a pure function over the state, tested without a browser.

## Do not

- Do not change the cell states: this task only adds marking.
- Do not implement the selected-number highlighting.
- Do not implement the keypad.

## Acceptance criteria

- A pure function returns the cells that must be marked as conflicting: for each wrong cell, the cells in its row, column and block that contain the same number.
- The conflicting cells are rendered with a distinct mark.
- The marking disappears when the wrong cell is corrected or deleted.
- The marking is recalculated after every state change.

## Tests

- With one wrong cell, the function returns the same-number cells in its row, column and block.
- With no wrong cells, the function returns no conflicts.
- Correcting or deleting the wrong cell removes its conflicts from the result.
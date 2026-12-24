# T09 · Selected number and board highlighting

Depends on: T05, T08

## Goal

Implement the selected number and its highlighting: strong highlight for all cells containing it, soft highlight for the rows and columns where it already appears.

## Context

Playability rules: the selected number is the one in the selected cell, if it has one, or the one of the numeric keypad button that was pressed. All cells on the board that contain the selected number, initial or correct, are highlighted with a strong tone. All rows and columns where the selected number already appears are highlighted with a soft tone, entirely: this shows where it can no longer go. Highlights are recalculated every time the selection or the content of a cell changes. The highlight calculation must be a pure function tested without a browser.

## Do not

- Do not implement keyboard input yet.
- Do not change the existing selection highlighting.
- Do not implement the end-of-game logic.

## Acceptance criteria

- A pure function returns the selected number: the value of the selected cell if it has one, otherwise the last keypad button pressed.
- A pure function returns the cells to highlight strongly: all cells containing the selected number, initial or correct.
- A pure function returns the rows and columns to highlight softly: every row and column where the selected number already appears, entirely.
- Pressing a keypad button selects that number for highlighting.
- Highlights are recalculated when the selection or a cell's content changes.

## Tests

- With a selected cell containing a number, the selected number is that number.
- With an empty selected cell and a keypad button pressed, the selected number is the button's number.
- The strong-highlight function returns all initial and correct cells with the selected number.
- The soft-highlight function returns every row and column containing the selected number.
- Highlights update after a cell content change.
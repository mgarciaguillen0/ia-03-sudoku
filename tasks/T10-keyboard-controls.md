# T10 · Keyboard navigation and input

Depends on: T06, T08, T09

## Goal

Support full keyboard play: arrow keys move the selection, keys 1–9 place a number, Backspace or Delete deletes a wrong cell.

## Context

Playability rules: with the keyboard, arrow keys move the selection, keys 1 to 9 place a number, and Backspace or Delete deletes a wrong cell. Pressing a number on an initial or correct cell does not change the cell: it only selects that number for highlighting. A number whose remaining count is 0 cannot be entered with the physical keyboard.

## Do not

- Do not change the mouse/touch behaviour.
- Do not implement the end-of-game logic.
- Do not add shortcuts beyond the specified keys.

## Acceptance criteria

- Arrow keys move the selection within the board; the selection never leaves the board.
- Keys 1–9 place a number in the selected cell, following the same rules as the keypad (correct locks, wrong marks and counts).
- Backspace or Delete deletes the selected cell only if it is wrong.
- Pressing a number on an initial or correct cell does not change the cell: it only selects that number for highlighting.
- A number with remaining count 0 cannot be entered with the physical keyboard.

## Tests

- Arrow keys move the selection and clamp at the board edges.
- A key press places a number with the same result as the keypad button.
- Backspace/Delete on a wrong cell empties it; on an initial or correct cell it does nothing.
- Pressing a number on an initial or correct cell selects that number without changing the cell.
- Pressing a key for a number with count 0 has no effect.
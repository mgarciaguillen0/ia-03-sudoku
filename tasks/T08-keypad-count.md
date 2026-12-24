# T08 · Numeric keypad with remaining count

Depends on: T06

## Goal

Render the numeric keypad below the board: numbers 1 to 9 and a delete button, each number button showing how many times it still needs to be placed.

## Context

Playability rules: below the board there is a keypad with the numbers 1 to 9 and a delete button. Each button shows how many times that number still needs to be placed, with a visual style less prominent than the button's numeric value: 9 minus the initial and correct cells that contain it. Wrong cells do not count. When a number has none left to place, its button becomes disabled with a dimmed style. The count is updated after every move. The count calculation must be a pure function tested without a browser.

## Do not

- Do not implement keyboard input yet.
- Do not implement the selected-number highlighting.
- Do not disable buttons based on anything other than the remaining count.

## Acceptance criteria

- A pure function returns, for each number 1–9, how many times it still needs to be placed: 9 minus the initial and correct cells that contain it. Wrong cells do not count.
- The keypad renders below the board with buttons 1–9 and a delete button.
- Each button shows its remaining count in a style less prominent than the numeric value.
- A button whose count is 0 is disabled with a dimmed style.
- The counts are updated after every move.

## Tests

- The count function returns 9 for a number not present in any initial or correct cell.
- The count function subtracts initial and correct cells only; wrong cells are not subtracted.
- A button with count 0 is rendered disabled.
- The counts change after a correct placement.
# T04 · Board rendering with 3×3 blocks

Depends on: T01, T03

## Goal

Render the 9×9 board from the game state, with clear visual differentiation of the 3×3 blocks.

## Context

The interface only renders what the state and logic functions return. The visual design follows the `japanese-design` skill: traditional Japanese aesthetic, modern, functional and clear.

## Do not

- Do not implement cell selection or highlighting.
- Do not implement the keypad.
- Do not add decorative elements beyond the design skill.

## Acceptance criteria

- The board renders 81 cells from the game state, showing the value of initial cells.
- The 3×3 blocks are visually differentiated with thicker lines between blocks.
- Initial cells are visually distinct from empty cells.
- The board is rendered from the state only; no game logic lives in the rendering code.

## Tests

- Rendering produces 81 cells.
- Initial cell values appear in the rendered board.
- Block separation classes or styles are applied to the correct cells.
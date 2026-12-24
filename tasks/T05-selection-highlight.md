# T05 · Selection and row/column/block highlighting

Depends on: T03, T04

## Goal

Implement selection of a single cell and the soft highlighting of its entire row, column and 3×3 block, as pure functions plus rendering.

## Context

Playability rules: there is always at most one selected cell, with a clearly visible style. The entire row, entire column and entire 3×3 block of the selected cell are highlighted with a soft tone. Highlights are recalculated every time the selection changes. The highlight calculation must be a pure function tested without a browser.

## Do not

- Do not implement the selected-number highlighting yet.
- Do not implement number entry.
- Do not implement keyboard navigation yet.

## Acceptance criteria

- A pure function returns the list of cells to highlight softly for a given selected cell: its entire row, entire column and entire 3×3 block.
- Clicking or tapping a cell selects it; there is at most one selected cell at any time.
- The selected cell has a clearly visible style, distinct from highlighted cells.
- The soft highlights are rendered from the pure function's result.
- Highlights are recalculated when the selection changes.

## Tests

- The highlight function returns exactly the row, column and block cells of the selected cell (81-cell board: 20 distinct cells for a non-edge cell, without duplicates).
- Selecting a second cell deselects the first.
- The rendered board shows the selected cell and the soft highlights after a selection change.
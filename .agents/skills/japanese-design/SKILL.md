---
name: Japanese design
description: Visual design skill for the Sudoku UI: traditional Japanese aesthetic applied to a modern, functional, clear interface
---

# Japanese design

Keep an aesthetic inspired by **traditional Japanese design**, applied to a modern, functional and clear interface. Avoid an excessively decorative aesthetic.

## Color palette

Inspired by traditional Japanese colors:

- `sumi` (ink black, #2b2b2b): main text and board lines.
- `washi` (paper white, #f7f4ec): background.
- `ai` (indigo, #264573): selection and highlights.
- `shu` / `aka` (vermilion red, #e34234): errors and warnings.

Use a restrained palette: few colors, high contrast, no gradients.

## Typography

- One clean sans-serif family for the interface and one for the board numbers.
- Board numbers large and legible; initial cells heavier than entered numbers.
- Clear size hierarchy: title, board, keypad, counters.

## Visual hierarchy

- The board is the main element, centered and dominant.
- Keypad and controls below the board.
- Error counter and game messages secondary but visible.

## Sudoku board

- 9×9 grid with clear 3×3 block separation (thicker lines between blocks).
- Initial cells visually distinct from entered cells.
- Cell states (initial, empty, correct, wrong, selected, highlighted) distinguishable at first glance.
- No state depends on color alone: add a second signal (letter weight, border, or icon).

## Buttons

- Keypad buttons 1–9 and a delete button, large touch targets.
- Each button shows the remaining count of its number in a less prominent style.
- Disabled buttons dimmed and clearly non-interactive.

## Focus, selection and errors

- Selected cell: strong, clearly visible style.
- Row, column and block of the selection: soft highlight.
- Cells with the selected number: strong highlight.
- Wrong cells: vermilion mark plus a second signal (weight or border).
- Correct cells: locked style, distinct from initial cells.

## Interactive states

- Hover, focus, active and disabled states defined for every interactive element.
- Focus visible with a clear outline, never removed.

## Responsive

- Board scales to the viewport; keypad stays reachable on small screens.
- Layout works from mobile to desktop without horizontal scrolling.

## Accessibility

- All interactive elements keyboard reachable with visible focus.
- Sufficient color contrast (WCAG AA).
- Errors and messages announced to screen readers (aria-live, aria-label).
- No information conveyed by color alone.
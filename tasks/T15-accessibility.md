# T15 · Accessibility

Depends on: T10, T13

## Goal

Make the game accessible: all interactive elements keyboard reachable with visible focus, sufficient color contrast, errors and messages announced to screen readers, and no information conveyed by color alone.

## Context

The design skill requires: all interactive elements keyboard reachable with visible focus; sufficient color contrast (WCAG AA); errors and messages announced to screen readers (aria-live, aria-label); no information conveyed by color alone.

## Do not

- Do not change game logic.
- Do not change the visual design beyond accessibility requirements.
- Do not add features.

## Acceptance criteria

- Every interactive element (cells, keypad buttons, restart, level selector) is reachable by keyboard with a visible focus outline.
- Color contrast meets WCAG AA for text and states.
- The error counter and the end-of-game message are announced to screen readers (aria-live).
- Cells and buttons have appropriate aria-labels.
- No information is conveyed by color alone (second signals from T13 are present).

## Tests

- If a browser tool is available: tab navigation reaches all interactive elements and focus is visible; the end message is in an aria-live region.
- Otherwise: the DOM contains the required aria attributes and focus styles, verified by tests.
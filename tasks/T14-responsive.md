# T14 · Responsive layout

Depends on: T04, T08

## Goal

Make the layout responsive: the board scales to the viewport and the keypad stays reachable on small screens, from mobile to desktop without horizontal scrolling.

## Context

The design skill requires: the board scales to the viewport; the keypad stays reachable on small screens; the layout works from mobile to desktop without horizontal scrolling.

## Do not

- Do not change game logic.
- Do not change the visual states defined in T13.
- Do not add new features.

## Acceptance criteria

- The board scales to the viewport width on small screens.
- The keypad remains visible and reachable on small screens.
- No horizontal scrolling at any viewport size from mobile to desktop.
- Touch targets on the keypad are large enough for touch use.

## Tests

- If a browser tool is available: the layout has no horizontal overflow at mobile and desktop widths, and the keypad is visible at mobile width.
- Otherwise: the CSS contains the responsive rules (media queries or fluid sizing) covering board and keypad.
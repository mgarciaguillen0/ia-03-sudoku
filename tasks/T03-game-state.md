# T03 · Game state and cell states

Depends on: T02

## Goal

Implement the game state as pure functions: a cell can be in four states (initial, empty, correct, wrong), and initial cells can never be modified.

## Context

The playability logic must be in pure functions, separated from the interface, so it can be tested with JavaScript tests without a browser. The interface will only render what these functions return.

## Do not

- Do not render anything.
- Do not implement move validation against the solution yet.
- Do not implement highlighting or keypad logic.

## Acceptance criteria

- The state module represents the board as 81 cells, each with a state: `initial`, `empty`, `correct` or `wrong`, plus its value.
- A pure function creates the initial state from a loaded puzzle: initial cells keep their value and state `initial`; the rest are `empty`.
- A pure function refuses any change to an `initial` cell and returns the state unchanged.
- The state is immutable: every operation returns a new state.

## Tests

- Creating the initial state marks the puzzle cells as `initial` and the rest as `empty`.
- Attempting to change an `initial` cell leaves the state unchanged.
- Operations return a new state object and do not mutate the previous one.
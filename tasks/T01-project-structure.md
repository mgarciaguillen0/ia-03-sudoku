# T01 · Project structure and test setup

Depends on: —

## Goal

Create the project skeleton and the test setup so later tasks can add logic and UI with tests from the start.

## Context

The project is a simple Sudoku web app based on HTML, CSS and JavaScript, with few dependencies. The architecture must be easy to understand so a small agent can modify it without loading much context. Tests must be part of the plan from the beginning and must be cumulative.

## Do not

- Do not implement any game logic or UI.
- Do not add frameworks or build tools unless strictly necessary for the test runner.
- Do not create task files or PLAN.md.

## Acceptance criteria

- The project has this structure: `index.html`, `css/style.css`, `js/` (logic modules), `tests/`, `data/` (Sudoku puzzles with solutions).
- `index.html` loads the CSS and the JavaScript modules and contains an empty placeholder for the board.
- A test runner is configured and can run plain JavaScript tests without a browser.
- One smoke test exists and passes.
- The test command is documented in the project README or in `index.html` comments.

## Tests

- Smoke test: the test runner executes and reports one passing test.
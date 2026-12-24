# Sudoku

Simple Sudoku web game built with HTML, CSS and JavaScript. No frameworks, no build tools, zero dependencies.

## Structure

- `index.html` — app shell; loads the CSS and the JavaScript modules
- `css/style.css` — styles
- `js/` — logic modules (pure functions, testable without a browser)
- `tests/` — plain JavaScript tests
- `data/` — Sudoku puzzles with solutions

## Tests

Tests run with the Node.js built-in test runner (`node:test`), no browser needed.

```sh
npm test
```

This runs `node --test tests/`.
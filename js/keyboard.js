// Pure keyboard module: decides how the selection moves when an arrow key is
// pressed. No DOM, no side effects: every function here is a pure function.
// The DOM layer (js/main.js) only wires the keydown listener to these results.
//
// Movement rule: the board is a 9x9 grid. Up decreases the row by 1, Down
// increases it, Left decreases the column by 1, Right increases it. The
// selection is clamped so it never leaves the board: moving off an edge keeps
// the selection on that edge (the same index is returned).

const SIZE = 9;
const CELLS = SIZE * SIZE;

const DIRECTIONS = Object.freeze({
  UP: 'up',
  DOWN: 'down',
  LEFT: 'left',
  RIGHT: 'right',
});

function isValidIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < CELLS;
}

function isValidDirection(direction) {
  return Object.values(DIRECTIONS).includes(direction);
}

// Returns the new selected index after moving `direction` from `selectedIndex`.
// The result is clamped to the board: the selection never leaves the 9x9 grid.
//   - up:    row - 1 (clamped at row 0)
//   - down:  row + 1 (clamped at row 8)
//   - left:  col - 1 (clamped at col 0)
//   - right: col + 1 (clamped at col 8)
// When the selection is already on the edge in that direction, the same index
// is returned (clamping).
export function moveSelection(selectedIndex, direction) {
  if (!isValidIndex(selectedIndex)) {
    throw new Error(`selectedIndex must be an integer from 0 to ${CELLS - 1}`);
  }
  if (!isValidDirection(direction)) {
    throw new Error(`direction must be one of: ${Object.values(DIRECTIONS).join(', ')}`);
  }

  const row = Math.floor(selectedIndex / SIZE);
  const col = selectedIndex % SIZE;

  let nextRow = row;
  let nextCol = col;
  if (direction === DIRECTIONS.UP) {
    nextRow = Math.max(0, row - 1);
  } else if (direction === DIRECTIONS.DOWN) {
    nextRow = Math.min(SIZE - 1, row + 1);
  } else if (direction === DIRECTIONS.LEFT) {
    nextCol = Math.max(0, col - 1);
  } else if (direction === DIRECTIONS.RIGHT) {
    nextCol = Math.min(SIZE - 1, col + 1);
  }

  return nextRow * SIZE + nextCol;
}

export { DIRECTIONS };

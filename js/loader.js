// Pure puzzle loader: validates puzzle data and returns a game-ready structure.
// No DOM, no side effects: every function here is a pure function.

const SIZE = 9;
const CELLS = SIZE * SIZE;

function isGrid(value, name) {
  if (!Array.isArray(value) || value.length !== CELLS) {
    throw new Error(`${name} must be an array of ${CELLS} cells`);
  }
  for (const cell of value) {
    if (!Number.isInteger(cell) || cell < 0 || cell > 9) {
      throw new Error(`${name} must contain only integers from 0 to 9`);
    }
  }
}

// Returns true when the solution is a valid, complete Sudoku:
// every row, column and 3x3 block contains the digits 1..9 exactly once.
export function isValidSolution(solution) {
  if (!Array.isArray(solution) || solution.length !== CELLS) return false;
  for (const cell of solution) {
    if (!Number.isInteger(cell) || cell < 1 || cell > 9) return false;
  }
  const full = 0b1111111110; // bits 1..9 set
  for (let i = 0; i < SIZE; i++) {
    let rowMask = 0;
    let colMask = 0;
    for (let j = 0; j < SIZE; j++) {
      const rowBit = 1 << solution[i * SIZE + j];
      const colBit = 1 << solution[j * SIZE + i];
      if ((rowMask & rowBit) !== 0 || (colMask & colBit) !== 0) return false;
      rowMask |= rowBit;
      colMask |= colBit;
    }
  }
  for (let br = 0; br < SIZE; br += 3) {
    for (let bc = 0; bc < SIZE; bc += 3) {
      let blockMask = 0;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const bit = 1 << solution[(br + r) * SIZE + (bc + c)];
          if ((blockMask & bit) !== 0) return false;
          blockMask |= bit;
        }
      }
    }
  }
  return true;
}

// Returns true when every given (non-zero) initial cell agrees with the solution.
export function matchesInitial(initial, solution) {
  if (!Array.isArray(initial) || !Array.isArray(solution)) return false;
  if (initial.length !== CELLS || solution.length !== CELLS) return false;
  for (let i = 0; i < CELLS; i++) {
    if (initial[i] !== 0 && initial[i] !== solution[i]) return false;
  }
  return true;
}

// Counts how many complete solutions are consistent with the initial cells.
// Stops as soon as `limit` solutions are found (used to detect ambiguity).
export function countSolutions(initial, limit = 2) {
  const grid = initial.slice();
  let count = 0;

  function canPlace(index, value) {
    const row = Math.floor(index / SIZE);
    const col = index % SIZE;
    for (let i = 0; i < SIZE; i++) {
      if (grid[row * SIZE + i] === value) return false;
      if (grid[i * SIZE + col] === value) return false;
    }
    const blockRow = Math.floor(row / 3) * 3;
    const blockCol = Math.floor(col / 3) * 3;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (grid[(blockRow + r) * SIZE + (blockCol + c)] === value) return false;
      }
    }
    return true;
  }

  function solve() {
    if (count >= limit) return;
    let best = -1;
    let bestOptions = null;
    for (let i = 0; i < CELLS; i++) {
      if (grid[i] !== 0) continue;
      const options = [];
      for (let value = 1; value <= 9; value++) {
        if (canPlace(i, value)) options.push(value);
      }
      if (options.length === 0) return; // dead end: no solution on this branch
      if (best === -1 || options.length < bestOptions.length) {
        best = i;
        bestOptions = options;
        if (options.length === 1) break;
      }
    }
    if (best === -1) {
      count++; // no empty cells left: one complete solution found
      return;
    }
    for (const value of bestOptions) {
      grid[best] = value;
      solve();
      grid[best] = 0;
      if (count >= limit) return;
    }
  }

  solve();
  return count;
}

// Validates a puzzle module and returns a game-ready structure:
// { id, level, initial, solution, emptyCells }.
// Throws when the data is invalid (bad shape, invalid solution,
// solution not matching the initial cells, or a non-unique puzzle).
export function loadPuzzle(puzzle) {
  if (puzzle === null || typeof puzzle !== 'object') {
    throw new Error('Puzzle must be an object');
  }
  const { id, level, initial, solution } = puzzle;
  if (typeof level !== 'string' || level.trim() === '') {
    throw new Error('Puzzle must have a non-empty level identifier');
  }
  isGrid(initial, 'initial');
  isGrid(solution, 'solution');
  if (!isValidSolution(solution)) {
    throw new Error('Solution is not a valid Sudoku (duplicate in a row, column or block)');
  }
  if (!matchesInitial(initial, solution)) {
    throw new Error('Solution does not match the initial cells');
  }
  const solutions = countSolutions(initial, 2);
  if (solutions === 0) {
    throw new Error('Puzzle has no solution');
  }
  if (solutions > 1) {
    throw new Error('Puzzle is not unique: it has more than one solution');
  }
  const emptyCells = [];
  for (let i = 0; i < CELLS; i++) {
    if (initial[i] === 0) emptyCells.push(i);
  }
  return {
    id: typeof id === 'string' ? id : undefined,
    level,
    initial: initial.slice(),
    solution: solution.slice(),
    emptyCells,
  };
}
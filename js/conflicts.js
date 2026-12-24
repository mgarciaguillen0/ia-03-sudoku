// Pure conflict-marking module: while there is a wrong number, the cells in
// the same row, column or 3x3 block that contain that same number must also be
// marked as conflicting. This is a pure function over the game state: it only
// READS the state and returns a list of cell indices. It never changes a cell
// state (the wrong cells stay 'wrong'); the conflict mark is a rendering-level
// class ('cell-conflict') applied by the DOM layer. No DOM, no side effects.

import { CELL_STATE } from './state.js';

const SIZE = 9;
const CELLS = SIZE * SIZE;

// Returns the indices of the cells that must carry the conflict mark, derived
// from the CURRENT state (never cached): for every wrong cell, the cells in its
// row, column and 3x3 block that contain the same number. The wrong cell itself
// is excluded (it already carries its own distinct 'cell-wrong' mark); the mark
// is meant to highlight the OTHER cells involved in the conflict.
//
// Because the result is recomputed from the state on every call, the marking
// disappears automatically when the wrong cell is corrected or deleted, and it
// is recalculated after every state change. The returned list is sorted and
// free of duplicates.
export function getConflictCells(state) {
  if (state === null || typeof state !== 'object' || !Array.isArray(state.cells)) {
    throw new Error('getConflictCells requires a game state');
  }
  if (state.cells.length !== CELLS) {
    throw new Error(`state.cells must be an array of ${CELLS} cells`);
  }

  // Collect the wrong cells (index + value) that drive the marking.
  const wrongCells = [];
  for (let index = 0; index < CELLS; index++) {
    const cell = state.cells[index];
    if (cell.state === CELL_STATE.WRONG) {
      wrongCells.push({ index, value: cell.value });
    }
  }
  if (wrongCells.length === 0) return [];

  // A cell conflicts when it shares a row, column or 3x3 block with a wrong
  // cell AND holds the same number as that wrong cell.
  const conflicts = new Set();
  for (const { index: wrongIndex, value } of wrongCells) {
    const row = Math.floor(wrongIndex / SIZE);
    const col = wrongIndex % SIZE;
    const blockRow = Math.floor(row / 3) * 3;
    const blockCol = Math.floor(col / 3) * 3;

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const inRow = r === row;
        const inCol = c === col;
        const inBlock = r >= blockRow && r < blockRow + 3 && c >= blockCol && c < blockCol + 3;
        if (!(inRow || inCol || inBlock)) continue;

        const candidate = r * SIZE + c;
        if (candidate === wrongIndex) continue; // the wrong cell keeps its own mark
        if (state.cells[candidate].value !== value) continue; // only same-number cells
        conflicts.add(candidate);
      }
    }
  }

  return [...conflicts].sort((a, b) => a - b);
}

// Returns a new board model (the structure returned by buildBoardModel) with
// the conflict mark applied from the pure conflict result: every conflicting
// cell gains the 'cell-conflict' class. The input model is not mutated, and no
// cell state is changed (the wrong cells stay 'wrong').
export function applyConflictsToModel(model, conflictIndices) {
  if (model === null || typeof model !== 'object' || !Array.isArray(model.cells)) {
    throw new Error('applyConflictsToModel requires a board model');
  }
  if (model.cells.length !== CELLS) {
    throw new Error(`model.cells must be an array of ${CELLS} cells`);
  }
  if (!Array.isArray(conflictIndices)) {
    throw new Error('applyConflictsToModel requires an array of conflict indices');
  }

  const conflictSet = new Set(conflictIndices);
  const cells = model.cells.map((cell) => {
    if (!conflictSet.has(cell.index)) return cell;
    return { ...cell, classes: [...cell.classes, 'cell-conflict'] };
  });
  return { cells };
}

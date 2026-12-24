// Entry point: thin DOM layer. It loads a puzzle, creates the initial game
// state and renders the board. All board structure comes from the pure
// buildBoardModel function (js/render.js), all selection/highlight logic from
// the pure functions in js/selection.js, and all conflict marking from the pure
// functions in js/conflicts.js; this file only creates DOM elements from those
// models and contains no game logic.

import { loadPuzzle } from './loader.js';
import { createInitialState } from './state.js';
import { buildBoardModel } from './render.js';
import { getHighlightedCells, selectCell, applySelectionToModel } from './selection.js';
import { getConflictCells, applyConflictsToModel } from './conflicts.js';
import { puzzle } from '../data/puzzle-easy.js';

function renderBoard(boardElement, state, selectedIndex) {
  const model = buildBoardModel(state);
  // Apply the selection classes from the pure highlight result (recalculated
  // on every render, i.e. whenever the selection changes).
  const selectedModel =
    selectedIndex === null ? model : applySelectionToModel(model, selectedIndex);
  // Apply the conflict mark from the pure conflict result, recalculated from
  // the CURRENT state on every render (so it disappears when a wrong cell is
  // corrected or deleted). No cell state is changed; only a class is added.
  const conflictModel = applyConflictsToModel(selectedModel, getConflictCells(state));
  boardElement.textContent = ''; // clear previous render

  const fragment = document.createDocumentFragment();
  for (const cell of conflictModel.cells) {
    const element = document.createElement('div');
    element.className = cell.classes.join(' ');
    element.dataset.index = String(cell.index);
    element.textContent = cell.value === 0 ? '' : String(cell.value);
    fragment.appendChild(element);
  }
  boardElement.appendChild(fragment);
}

const board = document.getElementById('board');
if (board !== null) {
  const game = loadPuzzle(puzzle);
  let state = createInitialState(game);
  let selectedIndex = null; // at most one selected cell at any time

  renderBoard(board, state, selectedIndex);

  // Clicking or tapping a cell selects it; selecting a second cell deselects
  // the first (selectCell is pure and always returns exactly one selection).
  board.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element) || !target.dataset.index) return;
    const index = Number(target.dataset.index);
    if (!Number.isInteger(index) || index < 0 || index > 80) return;
    selectedIndex = selectCell(selectedIndex, index);
    renderBoard(board, state, selectedIndex);
  });
}
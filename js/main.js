// Entry point: thin DOM layer. It loads a puzzle, creates the initial game
// state and renders the board. All board structure comes from the pure
// buildBoardModel function (js/render.js); this file only creates DOM
// elements from that model and contains no game logic.

import { loadPuzzle } from './loader.js';
import { createInitialState } from './state.js';
import { buildBoardModel } from './render.js';
import { puzzle } from '../data/puzzle-easy.js';

function renderBoard(boardElement, state) {
  const model = buildBoardModel(state);
  boardElement.textContent = ''; // clear previous render

  const fragment = document.createDocumentFragment();
  for (const cell of model.cells) {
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
  const state = createInitialState(game);
  renderBoard(board, state);
}

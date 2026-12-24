// Entry point: thin DOM layer. It loads a puzzle, creates the initial game
// state and renders the board and the numeric keypad. All board structure
// comes from the pure buildBoardModel function (js/render.js), the keypad
// from the pure buildKeypadModel function (js/keypad.js), all
// selection/highlight logic from the pure functions in js/selection.js, the
// selected-number highlighting from the pure functions in js/selectedNumber.js,
// and all conflict marking from the pure functions in js/conflicts.js, and
// the end-of-game detection from the pure functions in js/gameEnd.js; this file
// only creates DOM elements from those models and contains no game logic.

import { loadPuzzle } from './loader.js';
import { clearCell, CELL_STATE } from './state.js';
import { placeNumber } from './entry.js';
import { buildBoardModel } from './render.js';
import { buildKeypadModel, getRemainingCounts } from './keypad.js';
import { moveSelection, DIRECTIONS } from './keyboard.js';
import { getHighlightedCells, selectCell, applySelectionToModel } from './selection.js';
import { getConflictCells, applyConflictsToModel } from './conflicts.js';
import { isGameComplete, getEndMessage } from './gameEnd.js';
import {
  getSelectedNumber,
  getStrongHighlightCells,
  getSoftHighlightRowsCols,
  applyNumberHighlightsToModel,
} from './selectedNumber.js';
import { selectLevel, freshGame } from './restart.js';
import { puzzle as easyPuzzle } from '../data/puzzle-easy.js';
import { puzzle as hardPuzzle } from '../data/puzzle-hard.js';

// Builds the accessible label of one cell (T15): its position first, then its
// state and value, so a screen reader announces e.g. "Row 3, Column 5, empty",
// "Row 3, Column 5, value 7, correct" or "Row 3, Column 5, value 4, wrong".
// Pure string building from the board model entry — no game logic, no DOM.
// The label is recomputed on every render, exactly like the cell classes.
function cellAriaLabel(cell) {
  const position = `Row ${cell.row + 1}, Column ${cell.col + 1}`;
  if (cell.state === CELL_STATE.EMPTY) return `${position}, empty`;
  const value = `value ${cell.value}`;
  if (cell.state === CELL_STATE.INITIAL) return `${position}, ${value}, given`;
  if (cell.state === CELL_STATE.CORRECT) return `${position}, ${value}, correct`;
  return `${position}, ${value}, wrong`;
}

function renderBoard(boardElement, state, selectedIndex, lastPressedNumber) {
  const model = buildBoardModel(state);
  // Apply the selection classes from the pure highlight result (recalculated
  // on every render, i.e. whenever the selection changes).
  const selectedModel =
    selectedIndex === null ? model : applySelectionToModel(model, selectedIndex);
  // Apply the selected-number highlighting from the pure results, recalculated
  // from the CURRENT state and selection on every render (never cached): the
  // selected number is the selected cell's value or the last keypad button
  // pressed; strong highlight = every cell containing it, soft highlight =
  // every row and column where it already appears. Additive to the T05
  // selection highlight; no cell state is changed, only classes are added.
  const selectedNumber = getSelectedNumber(state, selectedIndex, lastPressedNumber);
  const strongCells = getStrongHighlightCells(state, selectedNumber);
  const { rows, cols } = getSoftHighlightRowsCols(state, selectedNumber);
  const numberModel = applyNumberHighlightsToModel(selectedModel, strongCells, rows, cols);
  // Apply the conflict mark from the pure conflict result, recalculated from
  // the CURRENT state on every render (so it disappears when a wrong cell is
  // corrected or deleted). No cell state is changed; only a class is added.
  const conflictModel = applyConflictsToModel(numberModel, getConflictCells(state));

  // Remember which cell held the keyboard focus before the board is rebuilt
  // (T15): the board is re-created from scratch on every render, which would
  // otherwise drop focus back to the document and break keyboard navigation.
  const focused = document.activeElement;
  const focusedIndex =
    focused !== null && boardElement.contains(focused) ? focused.dataset.index : undefined;

  boardElement.textContent = ''; // clear previous render

  const fragment = document.createDocumentFragment();
  for (const cell of conflictModel.cells) {
    const element = document.createElement('div');
    element.className = cell.classes.join(' ');
    element.dataset.index = String(cell.index);
    element.textContent = cell.value === 0 ? '' : String(cell.value);
    // Accessibility (T15): every cell is keyboard reachable (tabindex="0"),
    // exposed as a button, and labelled with its position and state. The
    // label is rebuilt with the element on every render, so it always
    // describes the current cell.
    element.tabIndex = 0;
    element.setAttribute('role', 'button');
    element.setAttribute('aria-label', cellAriaLabel(cell));
    fragment.appendChild(element);
  }
  boardElement.appendChild(fragment);

  // Put the focus back on the same cell (matched by index) when it was the
  // focused one before the re-render. preventScroll keeps the page from
  // jumping while playing.
  if (focusedIndex !== undefined) {
    const restored = boardElement.querySelector(`[data-index="${focusedIndex}"]`);
    if (restored !== null) restored.focus({ preventScroll: true });
  }
}

// Renders the keypad below the board from the pure keypad model (js/keypad.js).
// The model is recomputed from the CURRENT state on every render, so the
// remaining counts are always up to date after every move. Number buttons
// show the number (prominent) and its remaining count (less prominent); a
// button whose count is 0 gets the disabled attribute (dimmed style). The
// delete button has no count and is never disabled by count. Every button
// also carries an aria-label with its action and remaining count (T15), so
// the information is announced and not only shown.
function renderKeypad(keypadElement, state) {
  const model = buildKeypadModel(state);
  keypadElement.textContent = ''; // clear previous render

  const fragment = document.createDocumentFragment();
  for (const button of model.buttons) {
    const element = document.createElement('button');
    element.type = 'button';
    element.className =
      button.kind === 'delete' ? 'keypad-button keypad-delete' : 'keypad-button keypad-number';
    element.disabled = button.disabled;

    if (button.kind === 'delete') {
      element.dataset.action = 'delete';
      element.setAttribute('aria-label', 'Delete');
      const value = document.createElement('span');
      value.className = 'keypad-value';
      value.textContent = '⌫';
      element.appendChild(value);
    } else {
      element.dataset.action = 'number';
      element.dataset.value = String(button.value);
      element.setAttribute('aria-label', `Enter number ${button.value}, ${button.remaining} remaining`);
      const value = document.createElement('span');
      value.className = 'keypad-value';
      value.textContent = String(button.value);
      const count = document.createElement('span');
      count.className = 'keypad-count';
      count.textContent = String(button.remaining);
      element.appendChild(value);
      element.appendChild(count);
    }
    fragment.appendChild(element);
  }
  keypadElement.appendChild(fragment);
}

const board = document.getElementById('board');
if (board !== null) {
  // Both puzzles are loaded and validated up front (T12): the easy puzzle is
  // the default game, and the level selector switches between them.
  const games = [loadPuzzle(easyPuzzle), loadPuzzle(hardPuzzle)];
  let game = games[0]; // the easy puzzle is the default game
  // The fresh game context (state + selection + last pressed number) comes
  // from the pure freshGame (js/restart.js); restarting or changing level
  // re-applies it to the chosen puzzle.
  let { state, selectedIndex, lastPressedNumber } = freshGame(game);

  const keypad = document.getElementById('keypad');
  const errorCounter = document.getElementById('error-counter');
  const endMessage = document.getElementById('end-message');

  // Renders the board, the keypad, the error counter and the end message
  // together, so everything is updated after every move (selection change,
  // placement or deletion). The error counter and the end detection are
  // derived from the CURRENT state on every render (never cached): the
  // counter shows state.errorCount, and the end message appears only when
  // the pure isGameComplete says the game is over.
  // Accessibility (T15): both are aria-live regions in index.html — the
  // counter is role="status" / aria-live="polite" and the end message is
  // role="alert" / aria-live="assertive" — so rewriting their textContent
  // here is what announces the change to a screen reader. The end message is
  // unhidden BEFORE its text is written, so the alert fires on a visible
  // element.
  function render() {
    renderBoard(board, state, selectedIndex, lastPressedNumber);
    if (keypad !== null) renderKeypad(keypad, state);
    if (errorCounter !== null) {
      errorCounter.textContent = `Errors: ${state.errorCount}`;
    }
    if (endMessage !== null) {
      const complete = isGameComplete(state);
      endMessage.hidden = !complete;
      endMessage.textContent = complete ? getEndMessage(state.errorCount) : '';
    }
  }

  render();

  // Restart button (T12): returns the CURRENT level's puzzle to its initial
  // state — entered cells cleared, error counter zeroed and end message
  // cleared (render derives both from the fresh state). The selection and the
  // last pressed number are reset too, so the board, keypad counts and
  // highlights all reflect the fresh state. This control is NOT gated by
  // isGameComplete: restarting works even when the game is complete.
  const restartButton = document.getElementById('restart-button');
  if (restartButton !== null) {
    restartButton.addEventListener('click', () => {
      const fresh = freshGame(game);
      state = fresh.state;
      selectedIndex = fresh.selectedIndex;
      lastPressedNumber = fresh.lastPressedNumber;
      render();
    });
  }

  // Level selector (T12): two buttons, Easy and Hard. Clicking one loads that
  // level's puzzle with the pure selectLevel and starts a new game with a
  // fresh state (pure freshGame): zero errors, no selection, no highlights.
  // The active button is marked with aria-pressed and a bold style (not color
  // alone). Like restart, this control is NOT gated by isGameComplete.
  const levelSelector = document.getElementById('level-selector');
  if (levelSelector !== null) {
    const levelButtons = Array.from(levelSelector.querySelectorAll('button[data-level]'));
    const markActiveLevel = (levelName) => {
      for (const button of levelButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.level === levelName));
      }
    };
    markActiveLevel(game.level);
    levelSelector.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest('button[data-level]');
      if (button === null) return;
      const chosen = selectLevel(button.dataset.level, games);
      if (chosen === game) return; // already playing this level: no-op
      game = chosen;
      const fresh = freshGame(game);
      state = fresh.state;
      selectedIndex = fresh.selectedIndex;
      lastPressedNumber = fresh.lastPressedNumber;
      markActiveLevel(game.level);
      render();
    });
  }

  // Clicking or tapping a cell selects it; selecting a second cell deselects
  // the first (selectCell is pure and always returns exactly one selection).
  // When the game is complete the board stops accepting moves: no cell can be
  // selected, changed or deleted (the pure isGameComplete gate).
  board.addEventListener('click', (event) => {
    if (isGameComplete(state)) return; // game over: the board accepts no moves
    const target = event.target;
    if (!(target instanceof Element) || !target.dataset.index) return;
    const index = Number(target.dataset.index);
    if (!Number.isInteger(index) || index < 0 || index > 80) return;
    selectedIndex = selectCell(selectedIndex, index);
    render();
  });

  // Keypad clicks: a number button places that number in the selected cell
  // (judged against the solution by the pure placeNumber) AND selects that
  // number for highlighting (lastPressedNumber); the delete button clears the
  // selected cell (pure clearCell). With no cell selected, placements are a
  // no-op, but pressing a number button still selects it for highlighting.
  // After every move the board and keypad are re-rendered, so the remaining
  // counts and the number highlights reflect the new state. When the game is
  // complete the keypad accepts no moves either (the pure isGameComplete gate).
  if (keypad !== null) {
    keypad.addEventListener('click', (event) => {
      if (isGameComplete(state)) return; // game over: the board accepts no moves
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest('button.keypad-button');
      if (button === null || button.disabled) return;

      if (button.dataset.action === 'delete') {
        if (selectedIndex === null) return; // no cell selected: no-op
        state = clearCell(state, selectedIndex);
      } else if (button.dataset.action === 'number') {
        const value = Number(button.dataset.value);
        if (!Number.isInteger(value) || value < 1 || value > 9) return;
        lastPressedNumber = value; // the pressed number is selected for highlighting
        if (selectedIndex !== null) {
          state = placeNumber(state, selectedIndex, value, game.solution);
        }
      } else {
        return;
      }
      render();
    });
  }

  // Keyboard input (T10): a thin DOM layer over the pure functions. Arrow keys
  // move the selection with the pure moveSelection (clamped, never leaves the
  // board); keys 1-9 place a number with the same pure placeNumber used by the
  // keypad; Backspace/Delete delete with the pure clearCell. After every key
  // action the board and keypad are re-rendered. Mouse/touch behaviour is
  // unchanged. When the game is complete the keyboard accepts no moves
  // either (the pure isGameComplete gate).
  document.addEventListener('keydown', (event) => {
    if (isGameComplete(state)) return; // game over: the board accepts no moves
    const key = event.key;

    // Arrow keys move the selection within the board.
    if (
      key === 'ArrowUp' ||
      key === 'ArrowDown' ||
      key === 'ArrowLeft' ||
      key === 'ArrowRight'
    ) {
      if (selectedIndex === null) return; // nothing selected yet: no movement
      const direction =
        key === 'ArrowUp'
          ? DIRECTIONS.UP
          : key === 'ArrowDown'
            ? DIRECTIONS.DOWN
            : key === 'ArrowLeft'
              ? DIRECTIONS.LEFT
              : DIRECTIONS.RIGHT;
      selectedIndex = moveSelection(selectedIndex, direction);
      render();
      return;
    }

    // Number keys 1-9: place that number in the selected cell with the same
    // rules as the keypad button (correct locks, wrong marks and counts). The
    // pressed number is always selected for highlighting (lastPressedNumber),
    // even when the cell is initial/correct (placeNumber refuses it) or the
    // number has no remaining placements left (count 0 cannot be entered).
    if (key >= '1' && key <= '9') {
      const value = Number(key);
      lastPressedNumber = value; // the pressed number is selected for highlighting
      if (selectedIndex !== null) {
        const counts = getRemainingCounts(state);
        const cell = state.cells[selectedIndex];
        const placeable =
          (cell.state === CELL_STATE.EMPTY || cell.state === CELL_STATE.WRONG) &&
          counts[value] > 0;
        if (placeable) {
          state = placeNumber(state, selectedIndex, value, game.solution);
        }
      }
      render();
      return;
    }

    // Backspace or Delete deletes the selected cell only if it is wrong
    // (clearCell refuses initial/correct cells).
    if (key === 'Backspace' || key === 'Delete') {
      if (selectedIndex === null) return; // no cell selected: no-op
      state = clearCell(state, selectedIndex);
      render();
      return;
    }
  });
}
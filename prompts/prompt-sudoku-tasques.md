# Plan the Sudoku development tasks

Generate the full development plan for a Sudoku web game. Do not implement any functionality yet.

## Deliverables

- One task per file in `tasks/TXX-name.md`.
- A `PLAN.md` that lists the tasks in order, with their state.

## Project constraints

The project is a simple web app based mainly on:

- HTML;
- CSS;
- JavaScript.

Prioritize an architecture that is easy to understand, with few dependencies, suitable for a small agent to modify without loading much context.

The plan must separate, when possible:

- project structure;
- game state;
- Sudoku logic;
- validation;
- interface;
- interaction;
- tests;
- accessibility;
- visual design.

## Task rules

- Divide the project into **small tasks, ordered by priority and dependencies**.
- Avoid large tasks that involve several independent features.
- Each task file must indicate at least:
  - identifier;
  - objective;
  - dependencies;
  - acceptance criteria;
  - required tests.
- State and priority are stored **only** in `PLAN.md`, one line per task. Task files do not repeat them.
- Use these states, all prefixed with the priority number:
  - `N:[backlog]`
  - `N:[ready]`
  - `N:[in progress]`
  - `N:[in review]`
  - `N:[done]`
- `N` is the priority; smaller numbers mean tasks that must be developed first.
- Only tasks without pending dependencies may be `[ready]`.
- If a task's validation fails, move it back to `N:[ready]` with the reason written on the line below.

## Features to plan

The plan must cover, at minimum, progressively:

- 9×9 Sudoku board;
- visual differentiation of the 3×3 blocks;
- loading a game;
- non-editable initial cells;
- entering and deleting numbers;
- navigation with mouse and keyboard;
- row validation;
- column validation;
- block validation;
- conflict detection;
- checking each number against the solution;
- correct answers locked and errors marked;
- highlighting of the selection and of the selected number;
- numeric keypad with the count of each number;
- error counter;
- game completion detection;
- game restart;
- different Sudokus or levels;
- responsive design;
- accessibility;
- application of the Japanese graphic skill.

More complex features such as automatic Sudoku generation, candidate notes, undo/redo, timer or persistence may be left as later improvements if they complicate the first version too much.

## Playability rules

These rules define how the game is played. They are **requirements, not suggestions**: every rule must appear as an acceptance criterion of some task and must have tests.

### Game and solution

- Each Sudoku is stored with its **complete solution**. The solution must be valid and unique, and must match the initial cells.
- A cell can be in four states: **initial**, **empty**, **correct** or **wrong**.
- Initial cells can never be modified.

### Entering numbers

- When the player places a number, it is compared with the solution.
- If it is correct, the cell becomes **correct**: it is shown with its own style, different from initial cells, and is **locked**. It can no longer be changed or deleted.
- If it is incorrect, the cell becomes **wrong**: it is clearly marked as an error, the error counter increases by one, and the cell can be corrected or deleted.
- While there is a wrong number, the cells in the same row, column or block that contain that same number are also marked.
- Only wrong cells can be deleted.

### Selection and highlighting

- There is always at most one selected cell, with a clearly visible style.
- The **entire row, entire column and entire 3×3 block** of the selected cell are highlighted with a soft tone.
- The **selected number** is the one in the selected cell, if it has one, or the one of the numeric keypad button that was pressed.
- **All cells on the board that contain the selected number**, initial or correct, are highlighted with a strong tone.
- **All rows and columns where the selected number already appears** are highlighted with a soft tone, entirely: this shows where it can no longer go.
- Highlights are recalculated every time the selection or the content of a cell changes.

### Numeric keypad and count

- Below the board there is a keypad with the numbers 1 to 9 and a delete button.
- Each button shows **how many times that number still needs to be placed**, with a visual style less prominent than the button's numeric value: 9 minus the initial and correct cells that contain it. Wrong cells do not count.
- When a number has none left to place, its button becomes **disabled** with a dimmed style. That number also cannot be entered with the physical keyboard.
- The count is updated after every move.

### Controls

- With mouse or touch: select a cell and press a number on the numeric keypad.
- With the keyboard: arrow keys move the selection, keys 1 to 9 place a number, and Backspace or Delete deletes a wrong cell.
- Pressing a number on an initial or correct cell does not change the cell: it only selects that number for highlighting.

### End of game

- The game ends when all 81 cells are initial or correct.
- When it ends, a message is shown with the number of errors and the board stops accepting moves.
- Restart returns the same Sudoku to its initial state and sets the error counter to zero.
- Choosing another Sudoku or level starts a new game.

### Visual states

- The states initial, correct, wrong, selected and highlighted must be distinguishable at first glance.
- No state may depend on color alone: a second signal is required, such as letter weight, a border or an icon.

### How to plan it

- The playability logic must be in pure functions, separated from the interface, so it can be tested with JavaScript tests without a browser. At minimum: checking a number against the solution, calculating the count of each number, calculating the cells to highlight, and detecting the end of the game.
- The interface only renders what these functions return.
- Make one task per rule or per small group of rules, not a single "playability" task.

## Tests and regressions

Tests must be part of the plan from the beginning.

Prioritize JavaScript tests for the logic and, if a browser tool is available, browser tests for interaction and UI.

Tests must be **cumulative**:

- every new feature must have its tests;
- a new task must also keep passing all previously implemented tests;
- any regression prevents the task from being completed.

Group tasks into phases if that helps keep a clear development sequence.
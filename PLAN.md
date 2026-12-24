# Sudoku development plan

State and priority live only in this file, one line per task: `N:[state]`, where `N` is the priority (smaller numbers are developed first). Task files in `tasks/` never repeat state or priority.

States: `N:[backlog]`, `N:[ready]`, `N:[in progress]`, `N:[in review]`, `N:[done]`.

Only tasks without pending dependencies may be `[ready]`. If a task's validation fails, move it back to `N:[ready]` and write the reason on the line below.

## Phase 1 · Foundation

1:[done] T01 · Project structure and test setup — tasks/T01-project-structure.md
2:[done] T02 · Sudoku data format and loading — tasks/T02-sudoku-data.md
3:[done] T03 · Game state and cell states — tasks/T03-game-state.md

## Phase 2 · Board and selection

4:[done] T04 · Board rendering with 3×3 blocks — tasks/T04-board-rendering.md
5:[done] T05 · Selection and row/column/block highlighting — tasks/T05-selection-highlight.md

## Phase 3 · Playability

6:[done] T06 · Number entry, solution check and cell states — tasks/T06-number-entry.md
7:[done] T07 · Conflict marking with same-number cells — tasks/T07-conflict-marking.md
8:[done] T08 · Numeric keypad with remaining count — tasks/T08-keypad-count.md
9:[done] T09 · Selected number and board highlighting — tasks/T09-selected-number-highlight.md
10:[done] T10 · Keyboard navigation and input — tasks/T10-keyboard-controls.md
11:[done] T11 · Error counter display and end of game — tasks/T11-error-counter-end-game.md
12:[done] T12 · Restart and level selection — tasks/T12-restart-levels.md

## Phase 4 · Design and accessibility

13:[done] T13 · Visual states and japanese-design application — tasks/T13-visual-states.md
14:[done] T14 · Responsive layout — tasks/T14-responsive.md
15:[done] T15 · Accessibility — tasks/T15-accessibility.md
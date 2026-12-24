# AGENTS.md

Guide for AI agents working on this repository: a Sudoku web game built with HTML, CSS and JavaScript, developed by small agents with little context.

## Project

- Simple web app: HTML, CSS, JavaScript. Few dependencies, no frameworks unless strictly necessary.
- Architecture: `index.html`, `css/style.css`, `js/` (logic modules), `tests/`, `data/` (puzzles with solutions).
- Playability logic lives in **pure functions** separated from the interface, testable without a browser. The interface only renders what these functions return.
- Visual design follows the `japanese-design` skill: traditional Japanese aesthetic (sumi, washi, ai, shu/aka), modern, functional, clear.

## Repository layout

| Path | Purpose |
| --- | --- |
| `PLAN.md` | Single source of truth for task state and priority. One line per task: `N:[state]`. |
| `tasks/TXX-name.md` | One file per task: goal, context, do-not, acceptance criteria, tests. Never repeats state or priority. |
| `.agents/` | Development harness: agents and skills. `.opencode` is a link to `.agents/`. |
| `prompts/` | The prompts that drive setup, planning and implementation. |

## Workflow

Development follows the loop in `prompts/prompt-sudoku-implementa.md`:

1. Read `PLAN.md`.
2. Select the single `[ready]` task with the highest priority (smallest `N`). Never more than one.
3. Check its dependencies are `[done]`.
4. Mark it `[in progress]` and read only its task file.
5. Delegate implementation to the `implementer` subagent.
6. Run feature tests, then all previous tests as regression.
7. Mark `[in review]`; a different agent (`reviewer`) reviews it.
8. If anything fails: move the task back to `[ready]` with the reason on the line below.
9. If everything passes: mark `[done]`, update tasks that can become `[ready]`, continue.

## Agents

| Agent | Mode | Role |
| --- | --- | --- |
| `orchestrator` | primary | Selects one task, delegates, validates, advances. |
| `implementer` | subagent | Implements the current task. The only agent that modifies files. |
| `reviewer` | subagent | Reviews against acceptance criteria. Read-only. |
| `tester` | subagent | Runs feature and regression tests. Read-only. |

The implementer never validates its own task alone. Never let two agents modify the same files simultaneously.

## Skills

Load the relevant skill before working:

- `task-management` — selecting tasks, states, dependencies, never implementing future tasks.
- `small-task-implementation` — one responsibility, small localized changes, minimal context.
- `tests-regressions` — tests are cumulative; no task is done with failing tests.
- `browser-validation` — optional UI validation with a browser tool when available.
- `japanese-design` — palette, typography, board, buttons, states, responsive, accessibility.

## Hard rules

- One task active at a time.
- Never implement features of future tasks.
- No general refactors unless the current task requires them.
- A task is `[done]` only when: acceptance criteria met, its tests pass, all previous tests pass, no regressions, and reviewed by an agent different from the implementer.
- Initial cells can never be modified; correct cells are locked; only wrong cells can be deleted.
- No visual state depends on color alone.
- Keep `PLAN.md` as the single source of truth for state and priority.
# Sudoku development harness

This directory (`.agents/`) holds the development harness for the Sudoku web game.
`.opencode` is a symbolic link to `.agents/`, so OpenCode discovers the agents and skills here.

## Agents

| Agent | Mode | Role |
| --- | --- | --- |
| `orchestrator` | primary | Selects one task at a time, delegates implementation and validation, advances only after full validation. |
| `implementer` | subagent | Implements the current task with small, localized changes. |
| `reviewer` | subagent | Reviews the current task against its acceptance criteria. Read-only. |
| `tester` | subagent | Runs feature and regression tests, validates acceptance criteria. Read-only. |

The implementer never validates its own task alone: the reviewer and the tester are separate agents.

## Skills

| Skill | Purpose |
| --- | --- |
| `task-management` | Select the next task, respect priorities and dependencies, update state, never implement future tasks. |
| `small-task-implementation` | One responsibility per task, small localized changes, no unnecessary refactors, minimal context. |
| `tests-regressions` | Every feature has tests; previous tests are regression; no task is done with failing tests. |
| `browser-validation` | Optional: validate the UI with a browser tool when available; otherwise validate with tests. |
| `japanese-design` | Traditional Japanese aesthetic applied to a modern, functional, clear interface. |

## Rules

- One task active at a time.
- Only one agent modifies files at a time; reviewer and tester are read-only.
- A task advances only when its acceptance criteria, its tests and all previous tests pass, and a different agent has reviewed it.
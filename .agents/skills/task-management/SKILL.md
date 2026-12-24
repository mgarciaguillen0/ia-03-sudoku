---
name: Task management
description: Select the next Sudoku task, respect priorities and dependencies, update task state, and avoid implementing future tasks
---

# Task management

`PLAN.md` is the single source of truth for task state and priority. Task files in `tasks/` never repeat state or priority.

## States

Each task line in `PLAN.md` has the form `N:[state]`, where `N` is the priority number. Smaller numbers are developed first.

- `N:[backlog]` — planned, not yet available.
- `N:[ready]` — no pending dependencies; can be started.
- `N:[in progress]` — being implemented.
- `N:[in review]` — implemented, awaiting validation and review.
- `N:[done]` — fully validated.

## Selecting the next task

1. Read `PLAN.md`.
2. Pick the `[ready]` task with the smallest priority number.
3. Verify its dependencies are `[done]`.
4. Never select more than one task at a time.
5. Never select a task whose dependencies are not `[done]`.

## Updating state

- When starting a task: set it to `[in progress]`.
- When validation or review fails: set it back to `[ready]` and write the reason on the line below.
- When fully validated: set it to `[done]` and update the tasks that can now become `[ready]`.

## Restrictions

- Never implement functionality belonging to future tasks.
- Never change the state of a task that is not the current one.
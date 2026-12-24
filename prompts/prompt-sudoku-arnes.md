# Set up the development harness

Set up the development harness for a Sudoku web game (HTML, CSS, JavaScript) before any development starts.

## Check before changing anything

1. Check whether the project already has a development harness.
2. If it exists, review it against the main requirements below.
3. If it satisfies them, **do not modify it**. Keep it as it is.
4. Only create or modify the harness if an essential element is missing or a main requirement is not met.

Do not make changes just to:

- reorganize files;
- rename things;
- reformat content;
- simplify or expand instructions;
- apply style preferences;
- replace a correct solution with a different one.

## Scope

The harness defines **agents, subagents and skills**. It must not:

- implement any functionality;
- generate `PLAN.md`;
- generate task files.

## Structure

- Create the harness in `.agents/`.
- Create `.opencode` as a symbolic link to `.agents/`.
- Design it so the orchestrator agent works with little context and delegates simple tasks to specialized subagents.

## Required agents

At minimum:

- one orchestrator agent;
- one implementation subagent;
- one review subagent;
- one testing/validation subagent.

The orchestrator agent must:

- check the project state;
- select a single task at a time;
- delegate its implementation;
- delegate its validation;
- prevent different agents from modifying the same files simultaneously;
- advance only when the current task is fully validated.

The agent that implements a task must **not** be the only one validating it.

If an existing harness meets these main points, consider it valid even if its structure, names or implementation differ from what you would generate.

## Required skills

### Task management

Must allow:

- selecting the next task;
- respecting priorities and dependencies;
- updating task state;
- avoiding implementation of future tasks.

### Small task implementation

Must promote:

- one responsibility per task;
- small, localized changes;
- avoiding unnecessary refactors;
- working with the minimum context possible.

### Tests and regression prevention

Must define that:

- every new feature must have tests;
- existing tests must not break;
- previous tests are part of the regression;
- no task can be considered done if tests are failing.

### Browser validation (optional)

Only if a browser tool or MCP is available: it must allow validating the interface by simulating real user actions.

If none is available, the interface is validated with tests.

### Graphic design

Define a specific skill to keep an aesthetic inspired by **traditional Japanese design**, applied to a modern, functional and clear interface.

It must define:

- color palette;
- typography;
- visual hierarchy;
- Sudoku board;
- buttons;
- focus;
- selection;
- errors;
- interactive states;
- responsive;
- accessibility.

The palette may be inspired by traditional Japanese colors such as:

- `sumi`;
- `washi`;
- `ai`;
- `shu` or `aka`.

Avoid an excessively decorative aesthetic.
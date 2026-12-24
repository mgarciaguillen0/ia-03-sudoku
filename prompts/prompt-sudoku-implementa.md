# Implement the Sudoku game

Develop the project from `PLAN.md` and the files in `tasks/`.

Follow a **simple, repeatable development loop**, suitable for small agents.

## Loop

For each iteration:

1. read `PLAN.md`;
2. select the `[ready]` task with the highest priority;
3. check its dependencies;
4. mark it `[in progress]` in `PLAN.md` and read only its file in `tasks/`;
5. delegate the implementation to a subagent;
6. limit the changes exclusively to the current task;
7. create or update the necessary tests;
8. run the tests of the feature;
9. run all regression tests;
10. mark the task `[in review]`;
11. have it reviewed by an agent different from the implementer;
12. validate its acceptance criteria;
13. if it affects the UI and a browser tool is available, validate it with the browser too;
14. fix any error detected;
15. repeat the tests;
16. mark it `[done]` only when all validations are correct;
17. update the tasks that can now become `[ready]`;
18. continue with the next task.

## Restrictions

- Do not implement features of future tasks.
- Do not do general refactors unless necessary to complete the current task.
- Do not mark a task `[done]` simply because the implementation looks correct.

A task is only completed if:

- it meets the acceptance criteria;
- its tests pass;
- all previous tests pass;
- it introduces no regressions;
- it has been reviewed by an agent different from the implementer.
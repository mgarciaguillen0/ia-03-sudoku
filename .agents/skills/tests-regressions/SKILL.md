---
name: Tests and regression prevention
description: Every new feature has tests, existing tests must not break, previous tests are regression, and no task is done with failing tests
---

# Tests and regression prevention

## Rules

- Every new feature must have tests.
- Existing tests must not break.
- All previously implemented tests form part of the regression: run them for every task.
- No task can be considered done if any test is failing.

## Running tests

1. Run the tests of the current feature.
2. Run all previous tests as regression.
3. If any test fails, the task is not done: report the failure and move the task back to `[ready]` with the reason.

## Test placement

- Logic tests: plain JavaScript tests that run without a browser.
- UI and interaction tests: browser tests, only if a browser tool or MCP is available.
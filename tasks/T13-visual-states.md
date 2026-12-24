# T13 · Visual states and japanese-design application

Depends on: T04, T06, T07, T09

## Goal

Apply the `japanese-design` skill to the whole interface and make every cell state distinguishable at first glance, with a second signal beyond color.

## Context

Playability rules: the states initial, correct, wrong, selected and highlighted must be distinguishable at first glance. No state may depend on color alone: a second signal is required, such as letter weight, a border or an icon. The design skill defines palette (sumi, washi, ai, shu/aka), typography, hierarchy, board, buttons, focus, selection, errors, interactive states, responsive and accessibility.

## Do not

- Do not change game logic.
- Do not add decorative elements beyond the design skill.
- Do not implement responsive breakpoints yet (T14 covers them).

## Acceptance criteria

- The palette follows the design skill: sumi, washi, ai, shu/aka, restrained and high contrast.
- Initial, correct, wrong, selected and highlighted states are visually distinct at first glance.
- Every state has a second signal beyond color: letter weight, border or icon.
- Correct cells have a style different from initial cells.
- Wrong cells use the shu/aka tone plus a second signal.
- Buttons, focus and interactive states follow the design skill.

## Tests

- Each cell state renders with its distinct class/style.
- No state is expressed by color alone: each state class includes a second signal (weight, border or icon).
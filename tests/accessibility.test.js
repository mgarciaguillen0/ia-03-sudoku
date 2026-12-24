// T15 · Accessibility — static checks over the presentation layer.
//
// The test suite is node:test (no browser, no DOM), so these tests read the
// three files this task is allowed to touch — index.html, css/style.css and
// js/main.js — and assert the accessibility wiring the task requires: the
// aria-live regions, the static roles and aria-labels, the focusable and
// labelled cells and buttons that js/main.js builds, and the visible focus
// styles. No game logic is imported or changed by this task.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const css = readFileSync(join(root, 'css/style.css'), 'utf8');
const main = readFileSync(join(root, 'js/main.js'), 'utf8');

// Returns the opening tag of the element carrying the given id.
function tagOf(source, id) {
  const match = source.match(new RegExp(`<[^>]*\\bid="${id}"[^>]*>`, 'i'));
  assert.ok(match, `expected an element with id="${id}"`);
  return match[0];
}

// --- aria-live regions -----------------------------------------------------

test('error counter is a polite live region', () => {
  const tag = tagOf(html, 'error-counter');
  assert.match(tag, /role="status"/);
  assert.match(tag, /aria-live="polite"/);
});

test('end message is an assertive live region', () => {
  const tag = tagOf(html, 'end-message');
  assert.match(tag, /role="alert"/);
  assert.match(tag, /aria-live="assertive"/);
  assert.match(tag, /\bhidden\b/, 'the end message starts hidden');
});

test('js/main.js rewrites both live regions on every render', () => {
  assert.match(main, /errorCounter\.textContent = /);
  assert.match(main, /endMessage\.textContent = /);
  // The end message is unhidden before its text is written, so the alert
  // fires on an element that is already visible.
  const unhide = main.indexOf('endMessage.hidden = !complete;');
  const write = main.indexOf('endMessage.textContent =');
  assert.ok(unhide !== -1 && write !== -1 && unhide < write);
});

// --- static roles and labels ----------------------------------------------

test('board and keypad are labelled groups', () => {
  for (const id of ['board', 'keypad']) {
    const tag = tagOf(html, id);
    assert.match(tag, /role="group"/, `${id} needs a role for its label`);
    assert.match(tag, /aria-label="[^"]+"/, `${id} needs an aria-label`);
  }
});

test('level selector is a labelled group of two pressed-state buttons', () => {
  const group = tagOf(html, 'level-selector');
  assert.match(group, /role="group"/);
  assert.match(group, /aria-label="[^"]+"/);

  const buttons = html.match(/<button[^>]*data-level="[^"]*"[^>]*>[^<]*<\/button>/g) ?? [];
  assert.equal(buttons.length, 2, 'Easy and Hard buttons');
  for (const button of buttons) {
    assert.match(button, /aria-pressed="(true|false)"/);
    assert.match(button, /aria-label="Select (easy|hard) level"/);
  }
});

test('restart button is labelled', () => {
  assert.match(tagOf(html, 'restart-button'), /aria-label="Restart game"/);
});

// --- cells and keypad buttons built by js/main.js --------------------------

test('every cell is focusable, exposed as a button and labelled', () => {
  assert.match(main, /element\.tabIndex = 0;/);
  assert.match(main, /element\.setAttribute\('role', 'button'\)/);
  assert.match(main, /element\.setAttribute\('aria-label', cellAriaLabel\(cell\)\)/);
});

test('cell aria-labels describe position and state', () => {
  // The label builder is a pure string function in the DOM layer: position
  // first, then the state (empty / given / correct / wrong) and the value.
  assert.match(main, /Row \$\{cell\.row \+ 1\}, Column \$\{cell\.col \+ 1\}/);
  for (const state of ['EMPTY', 'INITIAL', 'CORRECT', 'WRONG']) {
    assert.match(main, new RegExp(`cell\\.state === CELL_STATE\\.${state}\\b`));
  }
  assert.match(main, /value \$\{cell\.value\}/);
});

test('focus survives the board re-render', () => {
  // The board is rebuilt from scratch on every render; without this the
  // keyboard focus would be dropped back to the document after each move.
  assert.match(main, /document\.activeElement/);
  assert.match(main, /boardElement\.contains\(focused\)/);
  assert.match(main, /restored\.focus\(/);
});

test('keypad buttons are labelled with their number and remaining count', () => {
  assert.match(
    main,
    /aria-label', `Enter number \$\{button\.value\}, \$\{button\.remaining\} remaining`/
  );
  assert.match(main, /aria-label', 'Delete'/);
});

// --- visible focus ---------------------------------------------------------

test('cells and every control have a visible focus style', () => {
  assert.match(css, /\.cell:focus-visible\s*\{[^}]*outline:/);
  assert.match(css, /\.keypad-button:focus-visible\s*\{[^}]*outline:/);
  // Both controls share one focus rule (a comma-separated selector list).
  assert.match(css, /#level-selector button:focus-visible[^{]*\{[^}]*outline:/);
  assert.match(css, /#restart-button:focus-visible[^{]*\{[^}]*outline:/);
  // The focus ring is never removed anywhere in the sheet.
  assert.doesNotMatch(css, /outline:\s*(none|0)\b/);
});

// --- colour contrast (WCAG AA) --------------------------------------------

// Relative luminance and contrast ratio per WCAG 2.1 (same formulas the
// browser uses), so the ratios below are the measured ones, not estimates.
function luminance(hex) {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foreground, background) {
  const a = luminance(foreground);
  const b = luminance(background);
  const [high, low] = a >= b ? [a, b] : [b, a];
  return (high + 0.05) / (low + 0.05);
}

// Reads a palette token out of the :root block of the stylesheet.
function token(name) {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(match, `expected a --${name} colour token`);
  return match[1];
}

test('text colours meet WCAG AA (4.5:1) on the paper backgrounds', () => {
  const washi = token('washi');
  const washiCell = token('washi-cell');
  const pairs = [
    ['sumi', washi], // body text, end message
    ['sumi', washiCell], // keypad and control text
    ['ai', washiCell], // initial (given) cells
    ['matsu', washiCell], // correct cells
    ['shu', washiCell], // wrong cells, delete glyph
    ['sumi-soft', washi], // error counter, keypad counts
  ];
  for (const [name, background] of pairs) {
    const ratio = contrastRatio(token(name), background);
    assert.ok(
      ratio >= 4.5,
      `--${name} on ${background} is ${ratio.toFixed(2)}:1, below the AA 4.5:1`
    );
  }
});

test('state text stays readable on top of the highlight washes', () => {
  // The washes are translucent indigo/vermilion over the cell paper; blend
  // them to get the real background each state text sits on.
  const washiCell = token('washi-cell');
  const blend = (hex, alpha) => {
    const channels = [0, 2, 4].map((i) => {
      const fg = parseInt(hex.slice(1 + i, 3 + i), 16);
      const bg = parseInt(washiCell.slice(1 + i, 3 + i), 16);
      return Math.round(fg * alpha + bg * (1 - alpha))
        .toString(16)
        .padStart(2, '0');
    });
    return `#${channels.join('')}`;
  };
  const pairs = [
    ['ai', blend(token('ai'), 0.28)], // selected cell (ai-wash-strong)
    ['sumi', blend(token('ai'), 0.28)], // selected cell text
    ['ai', blend(token('ai'), 0.3)], // strong number highlight
    ['sumi', blend(token('ai'), 0.1)], // soft selection highlight
    ['matsu', blend(token('ai'), 0.1)], // correct cell on a soft highlight
    ['shu', blend(token('shu'), 0.12)], // wrong cell on a conflict wash
  ];
  for (const [name, background] of pairs) {
    const ratio = contrastRatio(token(name), background);
    assert.ok(
      ratio >= 4.5,
      `--${name} on ${background} is ${ratio.toFixed(2)}:1, below the AA 4.5:1`
    );
  }
});

test('control borders meet WCAG 1.4.11 non-text contrast (3:1)', () => {
  // The border is the only thing that draws the boundary of a keypad, level
  // or restart button, so it needs 3:1 against the button background.
  const ratio = contrastRatio(token('control-line'), token('washi-cell'));
  assert.ok(ratio >= 3, `--control-line is ${ratio.toFixed(2)}:1, below the 3:1 minimum`);
  assert.match(css, /\.keypad-button\s*\{[^}]*border: 1px solid var\(--control-line\)/);
  assert.match(
    css,
    /#level-selector button,\s*#restart-button\s*\{[^}]*border: 1px solid var\(--control-line\)/
  );
});

// --- no information by colour alone ---------------------------------------

test('every visual state keeps a second, non-color signal', () => {
  const signals = [
    [/\.cell-initial\s*\{[^}]*font-weight: 700/, 'givens are the heaviest weight'],
    [/\.cell-correct\s*\{[^}]*text-decoration: underline/, 'correct cells are underlined'],
    [/\.cell-correct::after\s*\{[^}]*content: '✓'/, 'correct cells carry a check'],
    [/\.cell-wrong\s*\{[^}]*text-decoration: underline wavy/, 'wrong cells are wavy'],
    [/\.cell-wrong::after\s*\{[^}]*content: '✕'/, 'wrong cells carry a cross'],
    [/\.cell-number-strong\s*\{[^}]*outline: 2px solid/, 'strong highlight has an outline'],
    [/\.cell-selected\s*\{[^}]*outline: 2px solid/, 'selection has an outline'],
    [/\.cell-conflict\s*\{[^}]*outline: 2px dotted/, 'conflicts have a dotted outline'],
    [/\.keypad-button:disabled\s*\{[^}]*border-style: dashed/, 'disabled buttons are dashed'],
    [
      /#level-selector button\[aria-pressed='true'\]\s*\{[^}]*font-weight: 700/,
      'the active level is bold',
    ],
  ];
  for (const [pattern, description] of signals) {
    assert.match(css, pattern, `missing non-color signal: ${description}`);
  }
});
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Reads the colour tokens from src/index.css and checks the text/background
// pairs the app actually uses against WCAG 2.x contrast minimums.
const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));

function token(name, seen = new Set()) {
  assert.ok(!seen.has(name), `token cycle at --${name}`);
  seen.add(name);
  const match = root.match(new RegExp(`--${name}:\\s*([^;]+);`));
  assert.ok(match, `--${name} is defined in :root`);
  const value = match[1].trim();
  const alias = value.match(/^var\(--([a-z-]+)\)$/);
  return alias ? token(alias[1], seen) : value;
}

function hslToRgb(value) {
  const [h, s, l] = value.split(/\s+/).map((part) => parseFloat(part));
  const sat = s / 100;
  const light = l / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n) => light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const [hi, lo] = [luminance(hslToRgb(token(fg))), luminance(hslToRgb(token(bg)))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = 4.5;
const UI = 3;
const pairs = [
  ['foreground', 'background', TEXT],
  ['foreground', 'card', TEXT],
  ['foreground', 'accent', TEXT],
  ['foreground', 'muted', TEXT],
  ['muted-foreground', 'background', TEXT],
  ['muted-foreground', 'card', TEXT],
  ['muted-foreground', 'muted', TEXT],
  ['muted-foreground', 'accent', TEXT],
  ['primary', 'background', TEXT],
  ['primary', 'card', TEXT],
  ['primary', 'accent', TEXT],
  ['primary-foreground', 'primary', TEXT],
  ['destructive-foreground', 'destructive', TEXT],
  ['success', 'background', TEXT],
  ['success', 'card', TEXT],
  ['success-foreground', 'success', TEXT],
  ['brass', 'background', TEXT],
  ['brass', 'card', TEXT],
  ['sage', 'background', UI],
  ['ring', 'background', UI],
];

for (const [fg, bg, min] of pairs) {
  test(`--${fg} on --${bg} reaches ${min}:1`, () => {
    const ratio = contrast(fg, bg);
    assert.ok(ratio >= min, `--${fg} on --${bg} is ${ratio.toFixed(2)}:1, needs ${min}:1`);
  });
}

test('the primary colour is the oxblood accent, not the old 2.15:1 pink', () => {
  assert.equal(token('primary'), token('oxblood'));
  assert.ok(contrast('primary', 'background') >= 7);
});

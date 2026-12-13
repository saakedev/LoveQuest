import assert from 'node:assert/strict';
import test from 'node:test';
import { checkFiles, formatSize, MAX_FILES } from '../src/utils/uploadRules.ts';

const file = (name, type, size = 1000) => ({ name, type, size });

test('accepts photos, videos, voice notes and PDFs', () => {
  const { accepted, rejected } = checkFiles([
    file('a.jpg', 'image/jpeg'),
    file('b.mp4', 'video/mp4'),
    file('c.m4a', 'audio/mp4'),
    file('d.pdf', 'application/pdf'),
  ]);
  assert.equal(accepted.length, 4);
  assert.equal(rejected.length, 0);
});

test('rejects other types and oversized files with a reason', () => {
  const { accepted, rejected } = checkFiles([
    file('x.exe', 'application/x-msdownload'),
    file('big.jpg', 'image/jpeg', 30 * 1024 * 1024),
  ]);
  assert.equal(accepted.length, 0);
  assert.match(rejected[0].reason, /not a photo/);
  assert.match(rejected[1].reason, /larger than/);
});

test('counts files already picked toward the limit', () => {
  const picks = Array.from({ length: 3 }, (_, i) => file(`${i}.png`, 'image/png'));
  const { accepted, rejected } = checkFiles(picks, MAX_FILES - 1);
  assert.equal(accepted.length, 1);
  assert.equal(rejected.length, 2);
});

test('formats sizes', () => {
  assert.equal(formatSize(2048), '2 KB');
  assert.equal(formatSize(5 * 1024 * 1024), '5.0 MB');
});

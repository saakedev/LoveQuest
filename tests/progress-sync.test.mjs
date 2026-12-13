import assert from 'node:assert/strict';
import test from 'node:test';
import {
  activityScore, chooseAction, collectBlobs, hashBlobs, isSyncedKey, profileIdFrom,
} from '../src/services/progressSyncCore.ts';

const currency = (earned, spent = 0) =>
  JSON.stringify({ state: { balance: earned - spent, totalEarned: earned, totalSpent: spent, transactions: [] }, version: 1 });

function fakeStorage(entries) {
  const keys = Object.keys(entries);
  return { length: keys.length, key: (i) => keys[i] ?? null, getItem: (k) => entries[k] ?? null };
}

test('only the main profile is synced', () => {
  assert.equal(profileIdFrom(JSON.stringify({ mode: 'intimate', name: 'x' })), 'kat');
  assert.equal(profileIdFrom(JSON.stringify({ mode: 'clean' })), null);
  assert.equal(profileIdFrom(null), null);
  assert.equal(profileIdFrom('{bad'), null);
});

test('collects progress keys only', () => {
  const blobs = collectBlobs(fakeStorage({
    'lovequest-currency': currency(10),
    event_completion_birthday: '{}',
    lovequest_profile: '{"mode":"intimate"}',
    'lovequest-logs': '[]',
  }));
  assert.deepEqual(Object.keys(blobs).sort(), ['event_completion_birthday', 'lovequest-currency']);
  assert.ok(isSyncedKey('quest_timing_daily'));
  assert.ok(isSyncedKey('lovequest-coupon-wallet'));
  assert.ok(!isSyncedKey('lovequest_profile'));
});

test('activity counts coins earned and spent plus finished quests', () => {
  assert.equal(activityScore({ 'lovequest-currency': currency(100, 40) }), 140);
  assert.equal(activityScore({
    'lovequest-quest-journal': JSON.stringify({ state: { completed: { a: {}, b: {} } } }),
  }), 2);
  assert.equal(activityScore({ 'lovequest-currency': 'not json' }), 0);
});

test('a new device adopts real progress instead of overwriting it with the welcome coins', () => {
  const welcome = { 'lovequest-currency': currency(100) };
  const remote = { rev: 7, blobs: { 'lovequest-currency': currency(450, 200) } };
  assert.equal(chooseAction(welcome, remote, null), 'pull');
  assert.equal(chooseAction({ 'lovequest-currency': currency(900) }, remote, null), 'push');
  assert.equal(chooseAction(welcome, null, null), 'push');
  assert.equal(chooseAction({}, null, null), 'none');
});

test('after syncing, local edits push and remote edits pull', () => {
  const base = { 'lovequest-currency': currency(100) };
  const meta = { profileId: 'kat', rev: 3, pushedHash: hashBlobs(base) };
  const localEdit = { 'lovequest-currency': currency(110) };
  assert.equal(chooseAction(localEdit, { rev: 3, blobs: base }, meta), 'push');
  assert.equal(chooseAction(base, { rev: 4, blobs: localEdit }, meta), 'pull');
  assert.equal(chooseAction(base, { rev: 3, blobs: base }, meta), 'none');
  // Both moved: the copy with more activity wins.
  assert.equal(chooseAction(localEdit, { rev: 4, blobs: { 'lovequest-currency': currency(150) } }, meta), 'pull');
  assert.equal(chooseAction({ 'lovequest-currency': currency(200) }, { rev: 4, blobs: localEdit }, meta), 'push');
});

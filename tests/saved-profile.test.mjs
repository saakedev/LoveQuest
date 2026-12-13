import assert from 'node:assert/strict';
import test from 'node:test';
import { PROFILE_CODES, parseSavedProfile } from '../src/utils/savedProfile.ts';

const saved = (profile) => JSON.stringify(profile);

test('a valid saved profile is restored', () => {
  for (const [code, config] of Object.entries(PROFILE_CODES)) {
    const raw = saved({ code, mode: config.mode, name: config.name, isAuthenticated: true, resetCoins: false });
    assert.deepEqual(parseSavedProfile(raw), {
      code, mode: config.mode, name: config.name, isAuthenticated: true, resetCoins: config.resetCoins,
    });
  }
});

test('an unknown code is rejected', () => {
  assert.equal(parseSavedProfile(saved({ code: '0000', mode: 'clean', name: 'Family', isAuthenticated: true })), null);
  assert.equal(parseSavedProfile(saved({ code: 'toString', mode: 'clean', name: 'Family' })), null);
  assert.equal(parseSavedProfile(saved({ mode: 'clean', name: 'Family' })), null);
});

test('a mode or name that does not match the code is rejected', () => {
  assert.equal(parseSavedProfile(saved({ code: '1610', mode: 'intimate', name: 'Family', isAuthenticated: true })), null);
  assert.equal(parseSavedProfile(saved({ code: '1208', mode: 'clean', name: 'Kat', isAuthenticated: true })), null);
  assert.equal(parseSavedProfile(saved({ code: '1610', mode: 'clean', name: 'Kat', isAuthenticated: true })), null);
});

test('malformed JSON is rejected', () => {
  assert.equal(parseSavedProfile('{not json'), null);
  assert.equal(parseSavedProfile('"1208"'), null);
  assert.equal(parseSavedProfile('[]'), null);
  assert.equal(parseSavedProfile(''), null);
});

test('null is rejected', () => {
  assert.equal(parseSavedProfile(null), null);
  assert.equal(parseSavedProfile('null'), null);
  assert.equal(parseSavedProfile(undefined), null);
});

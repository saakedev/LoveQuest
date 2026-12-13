import assert from 'node:assert/strict';
import test from 'node:test';
import { configFromEnv } from '../src/lib/firebase.ts';

test('no env config when the key or project id is missing', () => {
  assert.equal(configFromEnv({}), null);
  assert.equal(configFromEnv({ VITE_FIREBASE_API_KEY: 'k' }), null);
  assert.equal(configFromEnv({ VITE_FIREBASE_PROJECT_ID: 'p' }), null);
});

test('env config fills hosting-style defaults from the project id', () => {
  const config = configFromEnv({ VITE_FIREBASE_API_KEY: 'k', VITE_FIREBASE_PROJECT_ID: 'demo' });
  assert.equal(config.apiKey, 'k');
  assert.equal(config.authDomain, 'demo.firebaseapp.com');
  assert.equal(config.storageBucket, 'demo.firebasestorage.app');
});

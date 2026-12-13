// Security rules tests. They need the Firestore and Storage emulators, so they are not
// part of `node --test tests/*.mjs`. Run them with:
//   npx firebase-tools emulators:exec --only firestore,storage --project demo-lovequest \
//     "node --test tests/rules/"
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { addDoc, collection, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { deleteObject, getMetadata, listAll, ref, uploadBytes } from 'firebase/storage';

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-lovequest',
    firestore: { rules: readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8') },
    storage: { rules: readFileSync(new URL('../../storage.rules', import.meta.url), 'utf8') },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.clearStorage();
});
after(async () => env?.cleanup());

// The document questSubmissionService.submitQuestResponse writes.
function submission(overrides = {}) {
  return {
    questId: 'daily-1',
    questTitle: 'A question',
    questType: 'daily',
    userAnswer: 'my answer',
    submissionType: 'mixed',
    files: [{
      fileName: 'photo.jpg', fileType: 'image/jpeg', fileSize: 1234,
      downloadUrl: 'https://example.test/x', storagePath: 'quest_submissions/daily-1/daily-1_1_0_photo.jpg',
      uploadedAt: new Date(),
    }],
    submittedAt: serverTimestamp(),
    indonesiaTime: new Date().toISOString(),
    userProfile: { name: 'Kat', deviceInfo: { userAgent: 'x', language: 'en' }, sessionId: 'session_1' },
    status: 'submitted',
    ...overrides,
  };
}

test('the app can add a quest answer', async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertSucceeds(addDoc(collection(db, 'quest_submissions'), submission()));
  await assertSucceeds(addDoc(collection(db, 'quest_submissions'), submission({ files: [], submissionType: 'text' })));
});

test('answers cannot be read, edited or forged', async () => {
  const db = env.unauthenticatedContext().firestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'quest_submissions/s1'), { questId: 'x' });
  });
  await assertFails(getDoc(doc(db, 'quest_submissions/s1')));
  await assertFails(getDocs(collection(db, 'quest_submissions')));
  await assertFails(updateDoc(doc(db, 'quest_submissions/s1'), { questId: 'y' }));
  await assertFails(addDoc(collection(db, 'quest_submissions'), submission({ status: 'approved' })));
  await assertFails(addDoc(collection(db, 'quest_submissions'), submission({ analysis: { score: 10 } })));
  await assertFails(addDoc(collection(db, 'quest_submissions'), submission({ submittedAt: new Date(0) })));
  await assertFails(addDoc(collection(db, 'quest_submissions'), submission({ userAnswer: 'x'.repeat(20001) })));
  await assertFails(addDoc(collection(db, 'other'), { a: 1 }));
});

test('the app can upload a quest file and get its URL, nothing more', async () => {
  const storage = env.unauthenticatedContext().storage();
  const fileRef = ref(storage, 'quest_submissions/daily-1/daily-1_1_0_photo.jpg');
  await assertSucceeds(uploadBytes(fileRef, new Uint8Array([1, 2, 3]), { contentType: 'image/jpeg' }));
  await assertSucceeds(getMetadata(fileRef));
  await assertFails(uploadBytes(fileRef, new Uint8Array([4]), { contentType: 'image/jpeg' }));
  await assertFails(deleteObject(fileRef));
  await assertFails(listAll(ref(storage, 'quest_submissions/daily-1')));
  await assertFails(uploadBytes(ref(storage, 'quest_submissions/daily-1/a.exe'), new Uint8Array([1]),
    { contentType: 'application/x-msdownload' }));
  await assertFails(uploadBytes(ref(storage, 'kat_responses/1016/a.jpg'), new Uint8Array([1]),
    { contentType: 'image/jpeg' }));
  assert.ok(true);
});

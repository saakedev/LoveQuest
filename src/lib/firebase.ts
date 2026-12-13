// Firebase setup for LoveQuest.
//
// No Firebase config is committed to the repo. The config comes from one of two places:
//   1. VITE_FIREBASE_* env vars (local development; see .env.example), or
//   2. the config Firebase Hosting serves for this site at /__/firebase/init.json
//      (production and preview channels).
//
// Call initFirebase() once before anything touches `app`, `db`, `storage`, `functions`
// or `auth`. main.tsx awaits it before it loads the rest of the app, so every module
// that imports these bindings sees initialised values (they are live ES module bindings).
import { initializeApp, getApps, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getFunctions, type Functions } from 'firebase/functions';
import { getAuth, type Auth } from 'firebase/auth';

export let app: FirebaseApp;
export let db: Firestore;
export let storage: FirebaseStorage;
export let functions: Functions;
export let auth: Auth;
export { app as default };

const HOSTING_INIT_URL = '/__/firebase/init.json';

/** Reads the config from VITE_FIREBASE_* env vars; returns null when they are not set. */
export function configFromEnv(env: Record<string, string | undefined>): FirebaseOptions | null {
  const apiKey = env.VITE_FIREBASE_API_KEY;
  const projectId = env.VITE_FIREBASE_PROJECT_ID;
  if (!apiKey || !projectId) return null;
  return {
    apiKey,
    projectId,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.firebasestorage.app`,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  };
}

async function configFromHosting(attempts = 3): Promise<FirebaseOptions> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(HOSTING_INIT_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`${HOSTING_INIT_URL} returned ${res.status}`);
      const config = (await res.json()) as FirebaseOptions;
      if (!config.apiKey || !config.projectId) {
        throw new Error(`${HOSTING_INIT_URL} did not contain a Firebase config`);
      }
      return config;
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) await new Promise((resolve) => setTimeout(resolve, 400 * (i + 1)));
    }
  }
  throw new Error(
    `Could not load the Firebase config (${(lastError as Error)?.message ?? 'unknown error'}). ` +
      'For local development, copy .env.example to .env.local and fill in the VITE_FIREBASE_* values.'
  );
}

let initPromise: Promise<FirebaseApp> | null = null;

/** Initialises Firebase once. Safe to call more than once. */
export function initFirebase(): Promise<FirebaseApp> {
  if (!initPromise) {
    initPromise = (async () => {
      const config = configFromEnv(import.meta.env) ?? (await configFromHosting());
      app = getApps()[0] ?? initializeApp(config);
      db = getFirestore(app);
      storage = getStorage(app);
      functions = getFunctions(app);
      auth = getAuth(app);
      return app;
    })();
    // Allow a retry after a failure.
    initPromise.catch(() => {
      initPromise = null;
    });
  }
  return initPromise;
}

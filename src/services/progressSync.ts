/**
 * Keeps quest progress (coins, finished quests, event progress, daily/weekly quotas)
 * in Firestore so it survives a new phone, a new browser or cleared site data.
 *
 * localStorage stays the source the app reads from and works offline. This service
 * copies the progress keys of the main profile to one Firestore document
 * (progress/kat) and back:
 *
 *  - At startup (before the app renders) it pulls the remote copy. A device that has
 *    never synced adopts whichever copy has more activity, so logging in on a new device
 *    does not overwrite real progress with the welcome balance.
 *  - Every few seconds it checks whether the progress keys changed and pushes them.
 *  - Each push bumps a revision number inside a transaction, and firestore.rules only
 *    accept revision + 1, so a stale tab cannot silently overwrite newer progress. When
 *    that happens, the copy with more activity wins.
 *  - When the tab becomes visible again it pulls, and reloads if another device moved on.
 *
 * Firestore failures (offline, rules not deployed yet) are logged and retried later; the
 * app keeps working from localStorage.
 */
import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  activityScore,
  chooseAction,
  collectBlobs,
  hashBlobs,
  isSyncedKey,
  profileIdFrom,
  type Blobs,
  type RemoteProgress,
  type SyncMeta,
} from './progressSyncCore';

const META_KEY = 'lovequest-progress-sync';
const PROFILE_KEY = 'lovequest_profile';
const PUSH_INTERVAL_MS = 4000;

function readMeta(profileId: string): SyncMeta | null {
  try {
    const meta = JSON.parse(localStorage.getItem(META_KEY) ?? 'null');
    return meta && meta.profileId === profileId ? (meta as SyncMeta) : null;
  } catch {
    return null;
  }
}

function writeMeta(meta: SyncMeta) {
  localStorage.setItem(META_KEY, JSON.stringify(meta));
}

function currentProfileId(): string | null {
  return profileIdFrom(localStorage.getItem(PROFILE_KEY));
}

function applyBlobs(blobs: Blobs) {
  for (const [key, value] of Object.entries(blobs)) {
    if (isSyncedKey(key) && typeof value === 'string') localStorage.setItem(key, value);
  }
}

async function fetchRemote(profileId: string): Promise<RemoteProgress | null> {
  const snap = await getDoc(doc(db, 'progress', profileId));
  if (!snap.exists()) return null;
  const data = snap.data();
  return { rev: Number(data.rev) || 0, blobs: (data.blobs ?? {}) as Blobs };
}

/** Pushes local progress as revision remoteRev + 1. Returns false on a conflict. */
async function push(profileId: string, blobs: Blobs): Promise<boolean> {
  const ref = doc(db, 'progress', profileId);
  const expectedRev = readMeta(profileId)?.rev ?? null;
  const result = await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const remoteRev = snap.exists() ? Number(snap.data().rev) || 0 : 0;
    if (expectedRev !== null && snap.exists() && remoteRev !== expectedRev) {
      return { ok: false as const };
    }
    const rev = remoteRev + 1;
    tx.set(ref, { rev, blobs, updatedAt: serverTimestamp() });
    return { ok: true as const, rev };
  });
  if (!result.ok) return false;
  writeMeta({ profileId, rev: result.rev, pushedHash: hashBlobs(blobs) });
  return true;
}

let syncing = false;
// After a failure (offline, rules not deployed) wait a minute before trying again.
const RETRY_AFTER_FAILURE_MS = 60_000;
let retryAt = 0;

/**
 * Brings this device and Firestore in line once. Returns true when remote progress
 * with different coins or quest counts was written into localStorage, so the page
 * should reload to show it.
 */
export async function syncOnce(): Promise<boolean> {
  const profileId = currentProfileId();
  if (!profileId || syncing || Date.now() < retryAt) return false;
  syncing = true;
  try {
    const local = collectBlobs(localStorage);
    const remote = await fetchRemote(profileId);
    const meta = readMeta(profileId);
    const action = chooseAction(local, remote, meta);
    if (action === 'pull' && remote) {
      applyBlobs(remote.blobs);
      writeMeta({ profileId, rev: remote.rev, pushedHash: hashBlobs(collectBlobs(localStorage)) });
      return activityScore(remote.blobs) !== activityScore(local);
    }
    if (action === 'push') {
      // Local wins over the remote revision we just read; push() still refuses if
      // another device writes between that read and this write.
      if (remote) writeMeta({ profileId, rev: remote.rev, pushedHash: meta?.pushedHash ?? '' });
      const ok = await push(profileId, local);
      if (!ok) {
        // Someone else pushed in between; resolve on the next round.
        const fresh = readMeta(profileId);
        if (fresh) writeMeta({ ...fresh, pushedHash: '' });
      }
      return false;
    }
    if (action === 'none' && remote && (!meta || meta.rev !== remote.rev)) {
      writeMeta({ profileId, rev: remote.rev, pushedHash: hashBlobs(local) });
    }
    return false;
  } catch (error) {
    retryAt = Date.now() + RETRY_AFTER_FAILURE_MS;
    console.warn('[progressSync] sync skipped, will retry in a minute:', (error as Error).message);
    return false;
  } finally {
    syncing = false;
  }
}

/**
 * Pulls remote progress before the app renders, waiting at most `timeoutMs` so a slow
 * or offline connection never blocks the app.
 */
export async function pullBeforeStart(timeoutMs = 2500): Promise<void> {
  if (!currentProfileId()) return;
  await Promise.race([
    syncOnce(),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

let started = false;

/** Starts background syncing. Call once after the app has loaded. */
export function startProgressSync(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  let lastHash = hashBlobs(collectBlobs(localStorage));

  const tick = async () => {
    const profileId = currentProfileId();
    if (!profileId) return;
    const hash = hashBlobs(collectBlobs(localStorage));
    const meta = readMeta(profileId);
    if (hash === lastHash && meta && meta.pushedHash === hash) return;
    lastHash = hash;
    const pulled = await syncOnce();
    if (pulled) window.location.reload();
  };

  window.setInterval(tick, PUSH_INTERVAL_MS);
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible') {
      const pulled = await syncOnce();
      if (pulled) window.location.reload();
    } else {
      void tick();
    }
  });
  window.addEventListener('online', () => void tick());
}

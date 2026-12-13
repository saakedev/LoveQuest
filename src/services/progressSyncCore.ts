/**
 * Pure helpers for progressSync.ts (no Firebase or browser globals), so they can be
 * unit-tested with node --test.
 */
const EXACT_KEYS = [
  'lovequest-currency',
  'lovequest-quests',
  'lovequest-quest-journal',
  'lovequest-coupon-wallet',
  'lovequest_completed_events',
  'quest_timing_daily',
  'quest_timing_weekly',
];
const PREFIX_KEYS = ['event_completion_'];
const MAX_VALUE_CHARS = 300_000;
const MAX_TOTAL_CHARS = 900_000;

export type Blobs = Record<string, string>;

export interface SyncMeta {
  profileId: string;
  rev: number; // last revision this device pushed or pulled
  pushedHash: string; // hash of the blobs at that revision
}

export interface RemoteProgress {
  rev: number;
  blobs: Blobs;
}

/** Firestore document id for a stored profile, or null when nobody is signed in. */
export function profileIdFrom(rawProfile: string | null): string | null {
  if (!rawProfile) return null;
  try {
    const profile = JSON.parse(rawProfile);
    // Only the main (partner) profile is synced. The family profile shares this
    // device's coins in localStorage, so syncing it too could mix the two up.
    if (profile?.mode === 'intimate') return 'kat';
  } catch {
    // ignore malformed profile
  }
  return null;
}

export function isSyncedKey(key: string): boolean {
  return EXACT_KEYS.includes(key) || PREFIX_KEYS.some((prefix) => key.startsWith(prefix));
}

/** Collects the progress keys from a Storage-like object, skipping oversized values. */
export function collectBlobs(storage: Pick<Storage, 'length' | 'key' | 'getItem'>): Blobs {
  const blobs: Blobs = {};
  let total = 0;
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && isSyncedKey(key)) keys.push(key);
  }
  keys.sort();
  for (const key of keys) {
    const value = storage.getItem(key);
    if (value == null || value.length > MAX_VALUE_CHARS) continue;
    if (total + value.length > MAX_TOTAL_CHARS) continue;
    blobs[key] = value;
    total += value.length;
  }
  return blobs;
}

/**
 * How much has happened in a copy of the progress: coins earned plus coins spent plus
 * finished quests. Grows with use, so the larger copy is the one to keep.
 */
export function activityScore(blobs: Blobs): number {
  let score = 0;
  try {
    const currency = JSON.parse(blobs['lovequest-currency'] ?? 'null')?.state;
    score += Number(currency?.totalEarned) || 0;
    score += Number(currency?.totalSpent) || 0;
  } catch {
    // ignore
  }
  try {
    const journal = JSON.parse(blobs['lovequest-quest-journal'] ?? 'null')?.state;
    score += Object.keys(journal?.completed ?? {}).length;
  } catch {
    // ignore
  }
  try {
    const quests = JSON.parse(blobs['lovequest-quests'] ?? 'null')?.state;
    score += Array.isArray(quests?.completedQuests) ? quests.completedQuests.length : 0;
  } catch {
    // ignore
  }
  return score;
}

/** Stable, cheap fingerprint of the blobs (FNV-1a over sorted entries). */
export function hashBlobs(blobs: Blobs): string {
  let h = 0x811c9dc5;
  for (const key of Object.keys(blobs).sort()) {
    const s = `${key}\u0000${blobs[key]}\u0001`;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
  }
  return (h >>> 0).toString(16);
}

/** Decides what to do with a remote copy. */
export function chooseAction(
  local: Blobs,
  remote: RemoteProgress | null,
  meta: SyncMeta | null,
): 'push' | 'pull' | 'none' {
  const localHash = hashBlobs(local);
  if (!remote) return Object.keys(local).length ? 'push' : 'none';
  if (hashBlobs(remote.blobs) === localHash) return 'none';
  const neverSynced = !meta;
  const localChanged = !meta || meta.pushedHash !== localHash;
  const remoteMoved = !meta || remote.rev !== meta.rev;
  if (neverSynced || (localChanged && remoteMoved)) {
    // Both sides have something: keep the copy with more activity (remote on a tie).
    return activityScore(local) > activityScore(remote.blobs) ? 'push' : 'pull';
  }
  if (remoteMoved) return 'pull';
  return localChanged ? 'push' : 'none';
}

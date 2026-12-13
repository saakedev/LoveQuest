/**
 * Saved sign-in profile helpers.
 * Pure logic (no browser or alias imports) so it can be unit tested with node:test.
 */

export const SAVED_PROFILE_KEY = 'lovequest_profile';

export const PROFILE_CODES = {
  '1208': { mode: 'intimate' as const, name: 'Kat', resetCoins: false },
  '1610': { mode: 'clean' as const, name: 'Family', resetCoins: false }
};

export interface SavedProfile {
  code: string;
  mode: 'intimate' | 'clean';
  name: string;
  isAuthenticated: boolean;
  resetCoins: boolean;
}

/**
 * Parse and validate the raw value stored under `lovequest_profile`.
 * Returns the profile only when its code is a known access code and its
 * mode and name match that code; otherwise returns null.
 */
export function parseSavedProfile(raw: string | null | undefined): SavedProfile | null {
  if (typeof raw !== 'string' || raw.length === 0) return null;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;

  const { code, mode, name } = data as Record<string, unknown>;
  if (typeof code !== 'string' || !Object.prototype.hasOwnProperty.call(PROFILE_CODES, code)) {
    return null;
  }

  const config = PROFILE_CODES[code as keyof typeof PROFILE_CODES];
  if (mode !== config.mode || name !== config.name) return null;

  return {
    code,
    mode: config.mode,
    name: config.name,
    isAuthenticated: true,
    resetCoins: config.resetCoins
  };
}

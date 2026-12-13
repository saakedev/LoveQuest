export const MAX_FILE_MB = 25;
export const MAX_FILES = 6;

const ALLOWED = [/^image\//, /^video\//, /^audio\//, /^application\/pdf$/, /^text\/plain$/];

export interface FileCheck {
  accepted: File[];
  rejected: { name: string; reason: string }[];
}

/**
 * Splits picked files into ones we can upload and ones we can't, with a
 * reason a person can act on. `alreadyPicked` counts toward MAX_FILES.
 */
export function checkFiles(files: File[], alreadyPicked = 0): FileCheck {
  const result: FileCheck = { accepted: [], rejected: [] };
  for (const file of files) {
    if (!ALLOWED.some((pattern) => pattern.test(file.type))) {
      result.rejected.push({ name: file.name, reason: 'is not a photo, video, voice note or PDF' });
    } else if (file.size > MAX_FILE_MB * 1024 * 1024) {
      result.rejected.push({ name: file.name, reason: `is larger than ${MAX_FILE_MB} MB` });
    } else if (alreadyPicked + result.accepted.length >= MAX_FILES) {
      result.rejected.push({ name: file.name, reason: `would go over ${MAX_FILES} files` });
    } else {
      result.accepted.push(file);
    }
  }
  return result;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

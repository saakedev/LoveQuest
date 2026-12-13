import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { fitWithin } from '@/utils/imageSize';

export type MemoryCategory = 'date' | 'adventure' | 'everyday' | 'special';

export interface AddedMemory {
  id: string;
  title: string;
  note: string;
  /** yyyy-mm-dd, as picked in the form */
  date: string;
  category: MemoryCategory;
  createdAt: string;
}

interface MemoryAlbumState {
  added: AddedMemory[];
  favorites: Record<string, boolean>;
  /** Built-in memories whose stock picture has been swapped for a real photo. */
  ownPhotos: Record<string, boolean>;
  addMemory: (memory: Omit<AddedMemory, 'id' | 'createdAt'>, photo: File) => Promise<void>;
  removeMemory: (id: string) => Promise<void>;
  setOwnPhoto: (id: string, photo: File) => Promise<void>;
  toggleFavorite: (id: string, current: boolean) => void;
}

// Photos stay on this device in IndexedDB. The app has no sign-in, so
// nothing personal is sent to a bucket anyone could read.
const DB_NAME = 'lovequest-memories';
const STORE = 'photos';
const MAX_EDGE = 1600;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Photo storage is not available in this browser.'));
  });
}

async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = run(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error ?? new Error('Could not save the photo on this device.'));
      tx.onabort = () => reject(tx.error ?? new Error('There is not enough space on this device for the photo.'));
    });
  } finally {
    db.close();
  }
}

export const loadPhoto = (id: string) => withStore<Blob | undefined>('readonly', (s) => s.get(id));
const savePhoto = (id: string, blob: Blob) => withStore('readwrite', (s) => s.put(blob, id));
const deletePhoto = (id: string) => withStore('readwrite', (s) => s.delete(id));

/** Re-encodes a photo as a JPEG no larger than MAX_EDGE on its long side. */
async function shrinkPhoto(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('Please pick a photo.');
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This photo's format can't be shown in a browser. Try a JPEG or PNG.");
  }
  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_EDGE);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob ?? file), 'image/jpeg', 0.86)
  );
}

let askedForPersistence = false;
function keepPhotosAround() {
  if (askedForPersistence) return;
  askedForPersistence = true;
  // Ask the browser not to clear the album when the device runs low on space.
  void navigator.storage?.persist?.().catch(() => undefined);
}

const photoEvents = new EventTarget();
const announce = (id: string) => photoEvents.dispatchEvent(new CustomEvent('change', { detail: id }));

export const useMemoryAlbum = create<MemoryAlbumState>()(
  persist(
    (set, get) => ({
      added: [],
      favorites: {},
      ownPhotos: {},
      addMemory: async (memory, photo) => {
        const id = `own-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
        await savePhoto(id, await shrinkPhoto(photo));
        keepPhotosAround();
        set({ added: [{ ...memory, id, createdAt: new Date().toISOString() }, ...get().added] });
      },
      removeMemory: async (id) => {
        await deletePhoto(id);
        const { [id]: _gone, ...favorites } = get().favorites;
        set({ added: get().added.filter((m) => m.id !== id), favorites });
      },
      setOwnPhoto: async (id, photo) => {
        await savePhoto(id, await shrinkPhoto(photo));
        keepPhotosAround();
        set({ ownPhotos: { ...get().ownPhotos, [id]: true } });
        announce(id);
      },
      toggleFavorite: (id, current) => set({ favorites: { ...get().favorites, [id]: !current } }),
    }),
    {
      name: 'lovequest-memory-album',
      version: 1,
      partialize: ({ added, favorites, ownPhotos }) => ({ added, favorites, ownPhotos }),
    }
  )
);

/** Object URL for a photo kept on this device, or null while loading or if missing. */
export function useStoredPhoto(id: string, enabled = true): string | null {
  const [url, setUrl] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const onChange = (event: Event) => {
      if ((event as CustomEvent).detail === id) setVersion((v) => v + 1);
    };
    photoEvents.addEventListener('change', onChange);
    return () => photoEvents.removeEventListener('change', onChange);
  }, [id]);

  useEffect(() => {
    if (!enabled) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    loadPhoto(id)
      .then((blob) => {
        if (cancelled || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, enabled, version]);

  return enabled ? url : null;
}

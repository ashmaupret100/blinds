/**
 * Image repository. The browser implementation keeps blobs in IndexedDB
 * (localStorage is far too small for photos). A server implementation
 * (e.g. S3 upload + signed URLs) can replace this by implementing the same
 * interface.
 */
export type ImageVariant = "original" | "preview";

export interface ImageRepository {
  put(id: string, variant: ImageVariant, blob: Blob): Promise<void>;
  get(id: string, variant: ImageVariant): Promise<Blob | null>;
  delete(id: string): Promise<void>;
  listIds(): Promise<string[]>;
}

const DB_NAME = "zebra-studio";
const DB_VERSION = 1;
const STORE = "images";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available in this browser."));
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error ?? new Error("Could not open image storage."));
      };
    });
  }
  return dbPromise;
}

function tx<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = run(t.objectStore(STORE));
        t.oncomplete = () => resolve(req.result);
        t.onerror = () => reject(t.error ?? req.error);
        t.onabort = () => reject(t.error ?? new Error("Storage transaction aborted."));
      }),
  );
}

const key = (id: string, variant: ImageVariant) => `${id}:${variant}`;

export const browserImageStore: ImageRepository = {
  async put(id, variant, blob) {
    await tx("readwrite", (s) => s.put(blob, key(id, variant)));
  },
  async get(id, variant) {
    const result = await tx<unknown>("readonly", (s) => s.get(key(id, variant)));
    // Guard against corrupted / foreign entries
    return result instanceof Blob ? result : null;
  },
  async delete(id) {
    await tx("readwrite", (s) => s.delete(IDBKeyRange.bound(`${id}:`, `${id}:￿`)));
  },
  async listIds() {
    const keys = await tx<IDBValidKey[]>("readonly", (s) => s.getAllKeys());
    return Array.from(new Set(keys.map((k) => String(k).split(":")[0])));
  },
};

export const imageStore: ImageRepository = browserImageStore;

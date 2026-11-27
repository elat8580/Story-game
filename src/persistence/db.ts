/**
 * Minimal promise wrapper over IndexedDB (one object store, key/value).
 * Falls back to an in-memory map when IndexedDB is unavailable
 * (private mode, tests without fake-indexeddb, SSR).
 */
const DB_NAME = 'twisted-tales';
const STORE = 'kv';
const VERSION = 1;

let dbPromise: Promise<IDBDatabase | null> | null = null;
const memory = new Map<string, unknown>();

function open(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(DB_NAME, VERSION);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

/**
 * Platform storage adapter. The web build uses IndexedDB (below); native
 * wrappers (Capacitor Preferences/Filesystem on iOS/Android, a file in the
 * user-data folder for Steam/Electron, which Steam Cloud can sync) install their
 * own adapter at start-up with setStorageAdapter — nothing else changes.
 */
export interface StorageAdapter {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
}
let adapter: StorageAdapter | null = null;
export function setStorageAdapter(a: StorageAdapter | null) {
  adapter = a;
}

/** Ask the browser not to evict our data under storage pressure (Safari/Chrome). */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}

export async function kvGet<T>(key: string): Promise<T | undefined> {
  if (adapter) return (await adapter.get(key)) as T | undefined;
  const db = await open();
  if (!db) return memory.get(key) as T | undefined;
  return new Promise((resolve) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => resolve(undefined);
  });
}

export async function kvSet<T>(key: string, value: T): Promise<void> {
  if (adapter) return adapter.set(key, value);
  const db = await open();
  if (!db) {
    memory.set(key, value);
    return;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** For tests: forget the cached connection. */
export function _resetDbForTests() {
  dbPromise = null;
  memory.clear();
}

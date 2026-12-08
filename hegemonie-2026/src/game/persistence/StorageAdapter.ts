const IDB_NAME = 'hegemonie2026_storage_v1';
const IDB_VERSION = 1;
const IDB_STORE = 'kv_blobs';
const FALLBACK_PREFIX = 'heg26_idb_fb:';

export interface StorageUsageEstimate {
  backend: 'indexeddb' | 'localstorage';
  usedBytes: number | null;
  quotaBytes: number | null;
  storedKeysCount: number;
}

/**
 * Adaptateur de stockage asynchrone IndexedDB avec repli transparent sur `localStorage`.
 * Conçu pour stocker les gros exports, sauvegardes volumineuses et caches sans saturer le quota
 * localStorage ni altérer le format historique `hegemonie2026_local_bundle_v2`.
 */
export class StorageAdapter {
  private dbPromise: Promise<IDBDatabase | null> | null = null;
  private idbUnavailable = false;

  private openDb(): Promise<IDBDatabase | null> {
    if (this.idbUnavailable || typeof indexedDB === 'undefined') {
      return Promise.resolve(null);
    }
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise<IDBDatabase | null>((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => {
          resolve(req.result);
        };
        req.onerror = () => {
          this.idbUnavailable = true;
          resolve(null);
        };
        req.onblocked = () => {
          resolve(null);
        };
      } catch {
        this.idbUnavailable = true;
        resolve(null);
      }
    });

    return this.dbPromise;
  }

  public async setItem<T>(key: string, value: T): Promise<boolean> {
    const db = await this.openDb();
    if (db) {
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(value, key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
        return true;
      } catch {
        // Fallback transparent vers localStorage
      }
    }

    try {
      if (typeof localStorage === 'undefined') return false;
      localStorage.setItem(`${FALLBACK_PREFIX}${key}`, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  public async getItem<T>(key: string): Promise<T | null> {
    const db = await this.openDb();
    if (db) {
      try {
        const result = await new Promise<T | undefined>((resolve, reject) => {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).get(key);
          req.onsuccess = () => resolve(req.result as T | undefined);
          req.onerror = () => reject(req.error);
        });
        if (result !== undefined) return result;
      } catch {
        // Fallback transparent vers localStorage
      }
    }

    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(`${FALLBACK_PREFIX}${key}`);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  public async removeItem(key: string): Promise<void> {
    const db = await this.openDb();
    if (db) {
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).delete(key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        // Ignore
      }
    }
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(`${FALLBACK_PREFIX}${key}`);
      }
    } catch {
      // Ignore
    }
  }

  public async keys(): Promise<string[]> {
    const db = await this.openDb();
    if (db) {
      try {
        return await new Promise<string[]>((resolve, reject) => {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).getAllKeys();
          req.onsuccess = () => resolve((req.result || []).map((k) => String(k)));
          req.onerror = () => reject(req.error);
        });
      } catch {
        // Fallback
      }
    }

    if (typeof localStorage === 'undefined') return [];
    const list: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(FALLBACK_PREFIX)) {
        list.push(k.slice(FALLBACK_PREFIX.length));
      }
    }
    return list;
  }

  public async getUsageEstimate(): Promise<StorageUsageEstimate> {
    const db = await this.openDb();
    const allKeys = await this.keys();
    let usedBytes: number | null = null;
    let quotaBytes: number | null = null;

    if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.estimate === 'function') {
      try {
        const est = await navigator.storage.estimate();
        usedBytes = typeof est.usage === 'number' ? est.usage : null;
        quotaBytes = typeof est.quota === 'number' ? est.quota : null;
      } catch {
        // Ignore
      }
    }

    return {
      backend: db ? 'indexeddb' : 'localstorage',
      usedBytes,
      quotaBytes,
      storedKeysCount: allKeys.length,
    };
  }
}

export const storageAdapter = new StorageAdapter();

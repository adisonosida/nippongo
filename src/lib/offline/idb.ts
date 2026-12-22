/** Pembungkus IndexedDB kecil berbasis promise (tanpa dependensi). */

export interface StoreDef {
  name: string;
  keyPath?: string;
  indexes?: { name: string; keyPath: string }[];
}

const dbPromises = new Map<string, Promise<IDBDatabase>>();

export function idbAvailable(): boolean {
  return typeof indexedDB !== "undefined";
}

export function openDb(name: string, version: number, stores: StoreDef[]): Promise<IDBDatabase> {
  const cached = dbPromises.get(name);
  if (cached) return cached;
  const p = new Promise<IDBDatabase>((resolve, reject) => {
    if (!idbAvailable()) return reject(new Error("IndexedDB tidak tersedia"));
    const req = indexedDB.open(name, version);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const s of stores) {
        if (!db.objectStoreNames.contains(s.name)) {
          const os = db.createObjectStore(s.name, s.keyPath ? { keyPath: s.keyPath } : undefined);
          for (const ix of s.indexes ?? []) os.createIndex(ix.name, ix.keyPath);
        }
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        dbPromises.delete(name);
      };
      resolve(db);
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("IndexedDB terblokir"));
  });
  p.catch(() => dbPromises.delete(name));
  dbPromises.set(name, p);
  return p;
}

function run<T>(db: IDBDatabase, store: string, mode: IDBTransactionMode, fn: (os: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const idb = {
  get: <T>(db: IDBDatabase, store: string, key: IDBValidKey) => run<T | undefined>(db, store, "readonly", (s) => s.get(key)),
  put: (db: IDBDatabase, store: string, value: unknown, key?: IDBValidKey) =>
    run<IDBValidKey>(db, store, "readwrite", (s) => (key === undefined ? s.put(value) : s.put(value, key))),
  del: (db: IDBDatabase, store: string, key: IDBValidKey) => run<undefined>(db, store, "readwrite", (s) => s.delete(key)),
  all: <T>(db: IDBDatabase, store: string) => run<T[]>(db, store, "readonly", (s) => s.getAll()),
  clear: (db: IDBDatabase, store: string) => run<undefined>(db, store, "readwrite", (s) => s.clear()),
};

export function deleteDb(name: string): Promise<void> {
  dbPromises.get(name)?.then((db) => db.close()).catch(() => undefined);
  dbPromises.delete(name);
  return new Promise((resolve) => {
    if (!idbAvailable()) return resolve();
    const req = indexedDB.deleteDatabase(name);
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  });
}

export async function listDatabaseNames(): Promise<string[]> {
  const anyIdb = indexedDB as unknown as { databases?: () => Promise<{ name?: string }[]> };
  if (!anyIdb.databases) return [];
  return (await anyIdb.databases()).map((d) => d.name ?? "").filter(Boolean);
}

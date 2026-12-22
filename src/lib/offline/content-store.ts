/**
 * Penyimpanan konten pembelajaran (bukan data pribadi) di IndexedDB.
 * Bersifat bersama untuk semua akun di perangkat: berisi materi publik saja.
 *  - "cache"  : hasil kueri terakhir (stale-while-revalidate)
 *  - "tables" : salinan tabel konten penuh untuk mode offline ("Unduh materi")
 */
import { idb, idbAvailable, openDb } from "./idb";

const DB = "nippongo-content";

const open = () =>
  openDb(DB, 1, [
    { name: "cache", keyPath: "key" },
    { name: "tables", keyPath: "name" },
  ]);

export interface CacheEntry<T> {
  key: string;
  data: T;
  updatedAt: number;
}

export async function cacheGet<T>(key: string): Promise<CacheEntry<T> | undefined> {
  if (!idbAvailable()) return undefined;
  try {
    return await idb.get<CacheEntry<T>>(await open(), "cache", key);
  } catch {
    return undefined;
  }
}

export async function cacheSet<T>(key: string, data: T): Promise<void> {
  if (!idbAvailable()) return;
  try {
    await idb.put(await open(), "cache", { key, data, updatedAt: Date.now() } satisfies CacheEntry<T>);
  } catch {
    /* penyimpanan penuh / mode privat: abaikan, aplikasi tetap jalan online */
  }
}

export interface TableEntry<T = unknown> {
  name: string;
  rows: T[];
  updatedAt: number;
}

export async function saveTable<T>(name: string, rows: T[]): Promise<void> {
  await idb.put(await open(), "tables", { name, rows, updatedAt: Date.now() } satisfies TableEntry<T>);
}

export async function loadTable<T>(name: string): Promise<TableEntry<T> | undefined> {
  if (!idbAvailable()) return undefined;
  try {
    return await idb.get<TableEntry<T>>(await open(), "tables", name);
  } catch {
    return undefined;
  }
}

export async function clearContentStore(): Promise<void> {
  if (!idbAvailable()) return;
  const db = await open();
  await idb.clear(db, "cache");
  await idb.clear(db, "tables");
}

export const DOWNLOAD_META_KEY = "offline-download-meta";
export interface DownloadMeta {
  at: number;
  counts: Record<string, number>;
}

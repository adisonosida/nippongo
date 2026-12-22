/**
 * Penyimpanan data per akun. Setiap akun memiliki database IndexedDB sendiri
 * ("nippongo-user-<uid>") sehingga data tidak tercampur antar akun pada satu perangkat.
 *  - "outbox" : antrean aktivitas offline yang menunggu sinkronisasi (UUID unik per aktivitas)
 *  - "meta"   : salinan statistik/progres terakhir untuk tampilan offline
 * Token autentikasi TIDAK pernah disimpan di sini.
 */
import { deleteDb, idb, idbAvailable, listDatabaseNames, openDb } from "./idb";

export type OutboxKind = "lesson" | "practice" | "review";

export interface OutboxItem {
  id: string; // UUID aktivitas (client_activity_id)
  kind: OutboxKind;
  payload: Record<string, unknown>;
  occurredAt: string; // ISO
  createdAt: number;
  status: "pending" | "failed";
  error?: string;
  /** Ringkasan untuk ditampilkan di UI */
  label?: string;
  estimateXp?: number;
  /** Untuk membuka kunci pelajaran berikutnya secara lokal selama menunggu sinkronisasi */
  lessonId?: string;
  passed?: boolean;
}

const dbName = (uid: string) => `nippongo-user-${uid}`;
const open = (uid: string) =>
  openDb(dbName(uid), 1, [{ name: "outbox", keyPath: "id" }, { name: "meta" }]);

export async function outboxAdd(uid: string, item: OutboxItem): Promise<void> {
  await idb.put(await open(uid), "outbox", item);
}

export async function outboxList(uid: string): Promise<OutboxItem[]> {
  if (!idbAvailable()) return [];
  try {
    const rows = await idb.all<OutboxItem>(await open(uid), "outbox");
    return rows.sort((a, b) => a.createdAt - b.createdAt);
  } catch {
    return [];
  }
}

export async function outboxRemove(uid: string, id: string): Promise<void> {
  await idb.del(await open(uid), "outbox", id);
}

export async function outboxUpdate(uid: string, item: OutboxItem): Promise<void> {
  await idb.put(await open(uid), "outbox", item);
}

export async function metaGet<T>(uid: string, key: string): Promise<T | undefined> {
  if (!idbAvailable()) return undefined;
  try {
    return await idb.get<T>(await open(uid), "meta", key);
  } catch {
    return undefined;
  }
}

export async function metaSet(uid: string, key: string, value: unknown): Promise<void> {
  if (!idbAvailable()) return;
  try {
    await idb.put(await open(uid), "meta", value, key);
  } catch {
    /* abaikan */
  }
}

export async function deleteUserData(uid: string): Promise<void> {
  await deleteDb(dbName(uid));
}

/** Hapus data lokal semua akun di perangkat ini (mis. perangkat bersama). */
export async function deleteAllLocalData(): Promise<void> {
  const names = await listDatabaseNames();
  await Promise.all(names.filter((n) => n.startsWith("nippongo-")).map((n) => deleteDb(n)));
}

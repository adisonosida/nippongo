/**
 * Sinkronisasi antrean offline → Supabase.
 * Tidak bergantung pada Background Sync API: dijalankan saat aplikasi dibuka, saat kembali online,
 * dan secara berkala selama aplikasi terbuka, serta dapat dipicu manual.
 * Setiap aktivitas memakai UUID; server menolak pemrosesan ganda (offline_sync_logs).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ActivityResult } from "@/types/db";
import { outboxAdd, outboxList, outboxRemove, outboxUpdate, type OutboxItem, type OutboxKind } from "./user-store";

export const SYNC_EVENT = "nippongo:sync";

export interface SyncState {
  pending: number;
  failed: number;
  syncing: boolean;
  lastSyncAt: number | null;
  lastError: string | null;
}

const state = new Map<string, SyncState>();
const initial = (): SyncState => ({ pending: 0, failed: 0, syncing: false, lastSyncAt: null, lastError: null });

export function getSyncState(uid: string): SyncState {
  return state.get(uid) ?? initial();
}

function setState(uid: string, patch: Partial<SyncState>) {
  state.set(uid, { ...getSyncState(uid), ...patch });
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: uid }));
}

export async function refreshCounts(uid: string) {
  const items = await outboxList(uid);
  setState(uid, {
    pending: items.filter((i) => i.status === "pending").length,
    failed: items.filter((i) => i.status === "failed").length,
  });
}

const isNetworkError = (e: unknown) => {
  const msg = String((e as { message?: string })?.message ?? e).toLowerCase();
  return (
    (typeof navigator !== "undefined" && !navigator.onLine) ||
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed") ||
    msg.includes("load failed") ||
    msg.includes("fetch")
  );
};

export function rpcNameFor(kind: OutboxKind) {
  return kind === "review" ? "submit_review" : "submit_activity";
}

export async function sendItem(supabase: SupabaseClient, item: OutboxItem): Promise<ActivityResult> {
  const { data, error } = await supabase.rpc(rpcNameFor(item.kind), item.payload);
  if (error) throw error;
  return data as ActivityResult;
}

/** Simpan aktivitas ke antrean lokal. */
export async function enqueueActivity(
  uid: string,
  kind: OutboxKind,
  id: string,
  payload: Record<string, unknown>,
  meta: { label?: string; estimateXp?: number; lessonId?: string; passed?: boolean } = {},
): Promise<void> {
  await outboxAdd(uid, {
    id,
    kind,
    payload,
    occurredAt: new Date().toISOString(),
    createdAt: Date.now(),
    status: "pending",
    label: meta.label,
    estimateXp: meta.estimateXp,
    lessonId: meta.lessonId,
    passed: meta.passed,
  });
  await refreshCounts(uid);
}

let running = false;

/** Kirim semua antrean. Berhenti bila jaringan putus; item yang ditolak server ditandai "failed". */
export async function flushOutbox(supabase: SupabaseClient, uid: string): Promise<{ sent: number; failed: number; stopped: boolean }> {
  if (running) return { sent: 0, failed: 0, stopped: false };
  const run = async () => {
    running = true;
    setState(uid, { syncing: true, lastError: null });
    let sent = 0;
    let failed = 0;
    let stopped = false;
    try {
      const items = (await outboxList(uid)).filter((i) => i.status === "pending");
      for (const item of items) {
        try {
          const res = await sendItem(supabase, item);
          if (res.ok || res.duplicate) {
            await outboxRemove(uid, item.id);
            sent++;
          } else {
            await outboxUpdate(uid, { ...item, status: "failed", error: res.reason ?? "ditolak server" });
            failed++;
          }
        } catch (e) {
          if (isNetworkError(e)) {
            stopped = true;
            setState(uid, { lastError: "Jaringan terputus, akan dicoba lagi." });
            break;
          }
          const msg = String((e as { message?: string })?.message ?? e);
          // kesalahan permanen (validasi/otorisasi): jangan diulang terus-menerus
          await outboxUpdate(uid, { ...item, status: "failed", error: msg });
          failed++;
        }
      }
      if (!stopped) setState(uid, { lastSyncAt: Date.now() });
    } finally {
      running = false;
      await refreshCounts(uid);
      setState(uid, { syncing: false });
    }
    return { sent, failed, stopped };
  };

  // Web Locks mencegah dua tab mengirim bersamaan (server tetap idempoten sebagai pengaman kedua)
  const locks = typeof navigator !== "undefined" ? (navigator as Navigator & { locks?: LockManager }).locks : undefined;
  if (locks) {
    const r = await locks.request(`nippongo-sync-${uid}`, { ifAvailable: true }, async (lock) => (lock ? run() : null));
    return r ?? { sent: 0, failed: 0, stopped: false };
  }
  return run();
}

export async function retryFailed(supabase: SupabaseClient, uid: string) {
  const items = await outboxList(uid);
  for (const i of items.filter((x) => x.status === "failed")) await outboxUpdate(uid, { ...i, status: "pending", error: undefined });
  return flushOutbox(supabase, uid);
}

export async function discardFailed(uid: string) {
  const items = await outboxList(uid);
  for (const i of items.filter((x) => x.status === "failed")) await outboxRemove(uid, i.id);
  await refreshCounts(uid);
}

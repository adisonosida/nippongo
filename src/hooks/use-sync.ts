"use client";
import * as React from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { getSupabase } from "@/lib/supabase/client";
import { discardFailed, flushOutbox, getSyncState, refreshCounts, retryFailed, SYNC_EVENT, type SyncState } from "@/lib/offline/sync";

export function useSyncStatus() {
  const { user } = useAuth();
  const uid = user?.id ?? null;
  const [st, setSt] = React.useState<SyncState>({ pending: 0, failed: 0, syncing: false, lastSyncAt: null, lastError: null });

  React.useEffect(() => {
    if (!uid) return;
    const update = () => setSt(getSyncState(uid));
    update();
    void refreshCounts(uid);
    window.addEventListener(SYNC_EVENT, update);
    return () => window.removeEventListener(SYNC_EVENT, update);
  }, [uid]);

  const syncNow = React.useCallback(async () => { if (uid) await flushOutbox(getSupabase(), uid); }, [uid]);
  const retry = React.useCallback(async () => { if (uid) await retryFailed(getSupabase(), uid); }, [uid]);
  const discard = React.useCallback(async () => { if (uid) await discardFailed(uid); }, [uid]);
  return { ...st, syncNow, retry, discard };
}

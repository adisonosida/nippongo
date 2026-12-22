"use client";
import * as React from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { getSupabase } from "@/lib/supabase/client";
import { flushOutbox, refreshCounts } from "@/lib/offline/sync";

/** Menjalankan sinkronisasi antrean offline: saat login, kembali online, tab aktif, dan tiap 60 detik. */
export function SyncManager() {
  const { user } = useAuth();
  const uid = user?.id ?? null;

  React.useEffect(() => {
    if (!uid) return;
    const sb = getSupabase();
    const run = () => { if (navigator.onLine) void flushOutbox(sb, uid); };
    void refreshCounts(uid).then(run);
    const onVisible = () => { if (document.visibilityState === "visible") run(); };
    window.addEventListener("online", run);
    document.addEventListener("visibilitychange", onVisible);
    const t = setInterval(run, 60000);
    return () => {
      window.removeEventListener("online", run);
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(t);
    };
  }, [uid]);

  return null;
}

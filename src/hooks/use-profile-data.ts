"use client";
import * as React from "react";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/auth-context";
import { metaGet, metaSet } from "@/lib/offline/user-store";
import { computeHearts } from "@/lib/gamification";
import type { MyStats, LessonProgress } from "@/types/db";
import { SYNC_EVENT } from "@/lib/offline/sync";

/** Statistik pengguna (RPC get_my_stats) dengan salinan offline per akun. */
export function useStats() {
  const { user } = useAuth();
  const uid = user?.id ?? null;
  const [stats, setStats] = React.useState<MyStats | null>(null);
  const [stale, setStale] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!uid) return;
    try {
      const { data, error: e } = await getSupabase().rpc("get_my_stats");
      if (e) throw e;
      setStats(data as MyStats);
      setStale(false);
      setError(null);
      void metaSet(uid, "stats", data);
    } catch (e) {
      const cached = await metaGet<MyStats>(uid, "stats");
      if (cached) { setStats(cached); setStale(true); setError(null); }
      else setError(e instanceof Error ? e.message : "Gagal memuat statistik.");
    } finally {
      setLoading(false);
    }
  }, [uid]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const onSync = () => { void load(); };
    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener("online", onSync);
    return () => { window.removeEventListener(SYNC_EVENT, onSync); window.removeEventListener("online", onSync); };
  }, [load]);

  return { stats, loading, error, stale, reload: load };
}

/** Hati saat ini (dihitung ulang tiap menit dari data server). */
export function useHearts(stats: MyStats | null) {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  if (!stats) return { hearts: 5, nextHeartInMs: 0 };
  return computeHearts(stats.hearts, stats.hearts_updated_at, now);
}

export function useLessonProgress() {
  const { user } = useAuth();
  const uid = user?.id ?? null;
  const [map, setMap] = React.useState<Record<string, LessonProgress>>({});
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    if (!uid) return;
    try {
      const { data, error } = await getSupabase().from("lesson_progress").select("lesson_id,status,best_score,attempts,xp_earned,completed_at").eq("user_id", uid);
      if (error) throw error;
      const m: Record<string, LessonProgress> = {};
      for (const r of (data ?? []) as LessonProgress[]) m[r.lesson_id] = r;
      setMap(m);
      void metaSet(uid, "progress", m);
    } catch {
      const cached = await metaGet<Record<string, LessonProgress>>(uid, "progress");
      if (cached) setMap(cached);
    } finally {
      setLoading(false);
    }
  }, [uid]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const on = () => { void load(); };
    window.addEventListener(SYNC_EVENT, on);
    return () => window.removeEventListener(SYNC_EVENT, on);
  }, [load]);

  return { progress: map, loading, reload: load };
}

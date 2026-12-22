"use client";
import * as React from "react";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/auth-context";
import { metaGet, metaSet } from "@/lib/offline/user-store";
import type { UserSettings } from "@/types/db";

const DEFAULTS = { daily_goal_xp: 30, sound_enabled: true, show_romaji: true, tts_enabled: true, show_on_leaderboard: true };

export function useSettings() {
  const { user } = useAuth();
  const uid = user?.id ?? null;
  const [settings, setSettings] = React.useState<Omit<UserSettings, "user_id">>(DEFAULTS);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!uid) return;
    let alive = true;
    (async () => {
      try {
        const { data, error } = await getSupabase().from("user_settings").select("*").eq("user_id", uid).maybeSingle();
        if (error) throw error;
        if (alive && data) { setSettings({ ...DEFAULTS, ...(data as UserSettings) }); void metaSet(uid, "settings", data); }
      } catch {
        const c = await metaGet<UserSettings>(uid, "settings");
        if (alive && c) setSettings({ ...DEFAULTS, ...c });
      } finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [uid]);

  const update = React.useCallback(async (patch: Partial<Omit<UserSettings, "user_id">>) => {
    if (!uid) return;
    const next = { ...settings, ...patch };
    setSettings(next);
    const { error } = await getSupabase().from("user_settings").upsert({ user_id: uid, ...next }, { onConflict: "user_id" });
    if (error) throw new Error(error.message);
    void metaSet(uid, "settings", { user_id: uid, ...next });
  }, [uid, settings]);

  return { settings, loading, update };
}

"use client";
import * as React from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Role } from "@/types/db";

export interface ProfileLite {
  id: string;
  username: string;
  display_name: string;
  avatar: string;
  role: Role;
  timezone: string;
}

interface AuthState {
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: ProfileLite | null;
  isAdmin: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = React.createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = React.useState(isSupabaseConfigured);
  const [session, setSession] = React.useState<Session | null>(null);
  const [profile, setProfile] = React.useState<ProfileLite | null>(null);

  const loadProfile = React.useCallback(async (uid: string | null) => {
    if (!uid) return setProfile(null);
    try {
      const { data } = await getSupabase().from("profiles").select("id,username,display_name,avatar,role,timezone").eq("id", uid).maybeSingle();
      if (data) {
        setProfile(data as ProfileLite);
        try { localStorage.setItem(`nippongo:profile:${uid}`, JSON.stringify(data)); } catch { /* abaikan */ }
      }
    } catch {
      // offline: pakai salinan profil terakhir milik akun ini (bukan token, hanya nama tampilan)
      try {
        const raw = localStorage.getItem(`nippongo:profile:${uid}`);
        if (raw) setProfile(JSON.parse(raw) as ProfileLite);
      } catch { /* abaikan */ }
    }
  }, []);

  React.useEffect(() => {
    if (!isSupabaseConfigured) return;
    const sb = getSupabase();
    let active = true;
    sb.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      await loadProfile(data.session?.user.id ?? null);
      if (active) setLoading(false);
    }).catch(() => active && setLoading(false));

    const { data: sub } = sb.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      // jangan memanggil Supabase langsung di dalam callback (hindari deadlock); jadwalkan
      setTimeout(() => { void loadProfile(s?.user.id ?? null); }, 0);
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, [loadProfile]);

  const value = React.useMemo<AuthState>(() => ({
    loading,
    session,
    user: session?.user ?? null,
    profile,
    isAdmin: profile?.role === "admin",
    refreshProfile: () => loadProfile(session?.user.id ?? null),
    signOut: async () => {
      await getSupabase().auth.signOut();
      setProfile(null);
    },
  }), [loading, session, profile, loadProfile]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = React.useContext(Ctx);
  if (!c) throw new Error("useAuth harus di dalam AuthProvider");
  return c;
}

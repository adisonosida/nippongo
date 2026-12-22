import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// NEXT_PUBLIC_* diganti saat build, sehingga harus dirujuk secara langsung (tanpa destructuring).
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = /^https?:\/\/.+/.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 10;

export const ENV_MISSING_MESSAGE =
  "Konfigurasi Supabase belum lengkap. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY " +
  "(lihat .env.example dan README), lalu jalankan ulang / deploy ulang aplikasi.";

let client: SupabaseClient | null = null;

/** fetch dengan batas waktu agar UI tidak menggantung pada jaringan yang buruk. */
const fetchWithTimeout: typeof fetch = (input, init) => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 20000);
  const outer = init?.signal;
  if (outer) outer.addEventListener("abort", () => ctrl.abort());
  return fetch(input, { ...init, signal: ctrl.signal }).finally(() => clearTimeout(t));
};

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) throw new Error(ENV_MISSING_MESSAGE);
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      global: { fetch: fetchWithTimeout },
    });
  }
  return client;
}

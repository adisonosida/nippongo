"use client";
import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { ENV_MISSING_MESSAGE, isSupabaseConfigured } from "@/lib/supabase/client";

/** Menampilkan pesan jelas jika variabel lingkungan Supabase belum diisi (bukan layar putih). */
export function EnvGuard({ children }: { children: React.ReactNode }) {
  if (isSupabaseConfigured) return <>{children}</>;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream p-6">
      <div className="w-full max-w-lg rounded-2xl border border-sakura/30 bg-white p-6 shadow-soft">
        <div className="flex items-center gap-3 text-sakura">
          <AlertTriangle className="h-7 w-7" />
          <h1 className="text-xl font-black">Konfigurasi belum lengkap</h1>
        </div>
        <p className="mt-3 text-sm text-navy/80">{ENV_MISSING_MESSAGE}</p>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm">
          <li>Salin <code className="rounded bg-slate-100 px-1">.env.example</code> menjadi <code className="rounded bg-slate-100 px-1">.env.local</code>.</li>
          <li>Isi <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code> dan <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> dari Supabase → Project Settings → API.</li>
          <li>Jalankan ulang <code className="rounded bg-slate-100 px-1">npm run dev</code> (atau Redeploy di Vercel).</li>
        </ol>
        <p className="mt-4 text-xs text-muted">Jangan pernah memakai kunci <b>service_role</b> di aplikasi ini — hanya anon/public key.</p>
      </div>
    </main>
  );
}

"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthCard } from "@/components/layout/auth-card";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { getSupabase } from "@/lib/supabase/client";
import { authErrorMessage, resetSchema } from "@/lib/validation";
import { useToast } from "@/components/ui/toast";
import type { z } from "zod";

type V = z.infer<typeof resetSchema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const toast = useToast();
  const [ready, setReady] = React.useState<"checking" | "ok" | "invalid">("checking");
  const [error, setError] = React.useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(resetSchema) });

  React.useEffect(() => {
    const sb = getSupabase();
    const { data: sub } = sb.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady("ok");
    });
    // sesi recovery dari tautan email dipulihkan oleh supabase-js (detectSessionInUrl)
    const t = setTimeout(async () => {
      const { data } = await sb.auth.getSession();
      setReady(data.session ? "ok" : "invalid");
    }, 1200);
    return () => { sub.subscription.unsubscribe(); clearTimeout(t); };
  }, []);

  const onSubmit = handleSubmit(async (v) => {
    setError(null);
    const { error: e } = await getSupabase().auth.updateUser({ password: v.password });
    if (e) return setError(authErrorMessage(e.message));
    toast.success("Kata sandi diperbarui", "Silakan masuk dengan kata sandi baru.");
    await getSupabase().auth.signOut();
    router.replace("/login");
  });

  return (
    <AuthCard title="Buat kata sandi baru" footer={<Link href="/login" className="font-extrabold text-brand-dark underline">← Kembali ke masuk</Link>}>
      {ready === "checking" && <p className="text-sm text-muted">Memverifikasi tautan…</p>}
      {ready === "invalid" && (
        <div className="space-y-3 text-sm">
          <p role="alert" className="rounded-xl bg-sakura-soft p-3 font-semibold text-sakura">Tautan tidak valid atau sudah kedaluwarsa.</p>
          <Link href="/forgot-password" className="font-extrabold text-brand-dark underline">Minta tautan baru</Link>
        </div>
      )}
      {ready === "ok" && (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {error && <p role="alert" className="rounded-xl bg-sakura-soft p-3 text-sm font-semibold text-sakura">{error}</p>}
          <Field label="Kata sandi baru" htmlFor="password" error={errors.password?.message} hint="Minimal 8 karakter, memuat huruf dan angka.">
            <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
          </Field>
          <Field label="Ulangi kata sandi" htmlFor="confirm" error={errors.confirm?.message}>
            <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Simpan kata sandi</Button>
        </form>
      )}
    </AuthCard>
  );
}

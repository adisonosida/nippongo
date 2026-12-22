"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { AuthCard } from "@/components/layout/auth-card";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/auth-context";
import { authErrorMessage, registerSchema, type RegisterValues } from "@/lib/validation";

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [error, setError] = React.useState<string | null>(null);
  const [sentTo, setSentTo] = React.useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  React.useEffect(() => { if (!loading && user) router.replace("/dashboard"); }, [loading, user, router]);

  const onSubmit = handleSubmit(async (v) => {
    setError(null);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jakarta";
    const { data, error: e } = await getSupabase().auth.signUp({
      email: v.email,
      password: v.password,
      options: {
        data: { username: v.username, display_name: v.display_name, timezone: tz },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (e) return setError(authErrorMessage(e.message));
    // Supabase tidak membocorkan email yang sudah terdaftar: identities kosong
    if (data.user && data.user.identities && data.user.identities.length === 0) return setError("Email ini sudah terdaftar. Silakan masuk.");
    if (data.session) return router.replace("/dashboard");
    setSentTo(v.email);
  });

  if (sentTo) {
    return (
      <AuthCard title="Periksa email Anda" footer={<Link href="/login" className="font-extrabold text-brand-dark underline">Ke halaman masuk</Link>}>
        <div className="flex flex-col items-center gap-3 text-center">
          <MailCheck className="h-14 w-14 text-brand" />
          <p className="text-sm">Kami mengirim tautan konfirmasi ke <b>{sentTo}</b>. Klik tautan itu, lalu masuk. Jika tidak ada, cek folder spam.</p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Mulai belajar bahasa Jepang 🌸" subtitle="Gratis. Tanpa kartu kredit." footer={<>Sudah punya akun? <Link href="/login" className="font-extrabold text-brand-dark underline">Masuk</Link></>}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && <p role="alert" className="rounded-xl bg-sakura-soft p-3 text-sm font-semibold text-sakura">{error}</p>}
        <Field label="Nama tampilan" htmlFor="display_name" error={errors.display_name?.message}>
          <Input id="display_name" autoComplete="name" aria-invalid={!!errors.display_name} {...register("display_name")} />
        </Field>
        <Field label="Nama pengguna" htmlFor="username" error={errors.username?.message} hint="Dipakai di papan peringkat. Huruf kecil, angka, dan _.">
          <Input id="username" autoComplete="username" autoCapitalize="none" aria-invalid={!!errors.username} {...register("username")} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Kata sandi" htmlFor="password" error={errors.password?.message} hint="Minimal 8 karakter, memuat huruf dan angka.">
          <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
        </Field>
        <Field label="Ulangi kata sandi" htmlFor="confirm" error={errors.confirm?.message}>
          <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Buat akun</Button>
      </form>
    </AuthCard>
  );
}

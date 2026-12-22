"use client";
import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { AuthCard } from "@/components/layout/auth-card";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { getSupabase } from "@/lib/supabase/client";
import { authErrorMessage, forgotSchema } from "@/lib/validation";
import type { z } from "zod";

type V = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const [error, setError] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(forgotSchema) });

  const onSubmit = handleSubmit(async (v) => {
    setError(null);
    const { error: e } = await getSupabase().auth.resetPasswordForEmail(v.email, { redirectTo: `${window.location.origin}/reset-password` });
    if (e) return setError(authErrorMessage(e.message));
    setSent(true);
  });

  return (
    <AuthCard title="Lupa kata sandi" subtitle="Kami kirim tautan untuk membuat kata sandi baru." footer={<Link href="/login" className="font-extrabold text-brand-dark underline">← Kembali ke masuk</Link>}>
      {sent ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <MailCheck className="h-14 w-14 text-brand" />
          <p className="text-sm">Jika email terdaftar, tautan pengaturan ulang sudah dikirim. Periksa kotak masuk dan folder spam.</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {error && <p role="alert" className="rounded-xl bg-sakura-soft p-3 text-sm font-semibold text-sakura">{error}</p>}
          <Field label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} {...register("email")} />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Kirim tautan</Button>
        </form>
      )}
    </AuthCard>
  );
}

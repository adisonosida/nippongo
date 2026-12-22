"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { AuthCard } from "@/components/layout/auth-card";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/auth-context";
import { authErrorMessage, loginSchema, type LoginValues } from "@/lib/validation";

function safeNext(n: string | null) {
  // cegah open-redirect: hanya path internal
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading } = useAuth();
  const [show, setShow] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  React.useEffect(() => {
    if (!loading && user) router.replace(safeNext(params.get("next")));
  }, [loading, user, router, params]);

  const onSubmit = handleSubmit(async (v) => {
    setError(null);
    const { error: e } = await getSupabase().auth.signInWithPassword({ email: v.email, password: v.password });
    if (e) return setError(authErrorMessage(e.message));
    router.replace(safeNext(params.get("next")));
  });

  return (
    <AuthCard title="Selamat datang kembali 👋" subtitle="Masuk untuk melanjutkan belajar." footer={<>Belum punya akun? <Link href="/register" className="font-extrabold text-brand-dark underline">Daftar gratis</Link></>}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && <p role="alert" className="rounded-xl bg-sakura-soft p-3 text-sm font-semibold text-sakura">{error}</p>}
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Kata sandi" htmlFor="password" error={errors.password?.message}>
          <div className="relative">
            <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" aria-invalid={!!errors.password} className="pr-11" {...register("password")} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-slate-100">
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </Field>
        <div className="text-right"><Link href="/forgot-password" className="text-sm font-bold text-brand-dark underline">Lupa kata sandi?</Link></div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Masuk</Button>
      </form>
    </AuthCard>
  );
}

export default function LoginPage() {
  return <React.Suspense fallback={null}><LoginForm /></React.Suspense>;
}

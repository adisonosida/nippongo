"use client";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Flame, ShieldCheck, Zap } from "lucide-react";
import { PageHeader, PageSkeleton, Badge } from "@/components/ui/misc";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { useAuth } from "@/lib/auth/auth-context";
import { useStats } from "@/hooks/use-profile-data";
import { getSupabase } from "@/lib/supabase/client";
import { AVATARS, AVATAR_EMOJI, profileSchema } from "@/lib/validation";
import { useToast } from "@/components/ui/toast";
import { formatDateID } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";
import type { z } from "zod";

type V = z.infer<typeof profileSchema>;

function timezones(): string[] {
  const fb = ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura", "Asia/Tokyo", "Asia/Singapore", "Asia/Kuala_Lumpur", "Australia/Sydney", "Europe/London", "America/New_York", "UTC"];
  try {
    const f = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf;
    return f ? f("timeZone") : fb;
  } catch { return fb; }
}

export default function ProfilePage() {
  const { user, profile, refreshProfile, isAdmin } = useAuth();
  const { stats } = useStats();
  const toast = useToast();
  const tzs = React.useMemo(() => timezones(), []);
  const { register, handleSubmit, control, setValue, reset, setError, formState: { errors, isSubmitting, isDirty } } = useForm<V>({
    resolver: zodResolver(profileSchema),
    defaultValues: { display_name: "", username: "", avatar: "sakura", timezone: "Asia/Jakarta" },
  });
  React.useEffect(() => { if (profile) reset({ display_name: profile.display_name, username: profile.username, avatar: profile.avatar, timezone: profile.timezone }); }, [profile, reset]);

  const avatar = useWatch({ control, name: "avatar" });
  if (!profile || !user) return <PageSkeleton />;

  const onSubmit = handleSubmit(async (v) => {
    const { error } = await getSupabase().from("profiles").update({ display_name: v.display_name, username: v.username, avatar: v.avatar, timezone: v.timezone }).eq("id", user.id);
    if (error) {
      if (error.code === "23505") return setError("username", { message: "Nama pengguna sudah dipakai." });
      return toast.error("Gagal menyimpan profil", navigator.onLine ? error.message : "Anda sedang offline.");
    }
    await refreshProfile();
    toast.success("Profil disimpan");
  });

  return (
    <div className="space-y-5">
      <PageHeader title="Profil" />
      <Card className="flex flex-wrap items-center gap-4">
        <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-soft text-5xl" aria-hidden>{AVATAR_EMOJI[profile.avatar] ?? "🌸"}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-black">{profile.display_name || profile.username}</p>
          <p className="truncate text-sm text-muted">@{profile.username} · {user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">{isAdmin && <Badge tone="navy"><ShieldCheck className="h-3.5 w-3.5" />Admin</Badge>}<Badge tone="gray">Bergabung {formatDateID(user.created_at)}</Badge></div>
        </div>
        {stats && <div className="flex gap-3 text-center"><div><Flame className="mx-auto h-6 w-6 text-orange-500" /><p className="font-black">{stats.streak}</p></div><div><Zap className="mx-auto h-6 w-6 text-amber-500" /><p className="font-black">{stats.total_xp}</p></div></div>}
      </Card>

      <Card>
        <CardTitle>Ubah profil</CardTitle>
        <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
          <div>
            <p className="mb-1.5 text-sm font-bold">Avatar</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Avatar">
              {AVATARS.map((a) => (
                <button key={a} type="button" role="radio" aria-checked={avatar === a} aria-label={a} onClick={() => setValue("avatar", a, { shouldDirty: true })}
                  className={cn("flex h-12 w-12 items-center justify-center rounded-2xl border-2 text-2xl", avatar === a ? "border-brand bg-brand-soft" : "border-line bg-white")}>{AVATAR_EMOJI[a]}</button>
              ))}
            </div>
          </div>
          <Field label="Nama tampilan" htmlFor="dn" error={errors.display_name?.message}><Input id="dn" aria-invalid={!!errors.display_name} {...register("display_name")} /></Field>
          <Field label="Nama pengguna" htmlFor="un" error={errors.username?.message} hint="Muncul di papan peringkat."><Input id="un" autoCapitalize="none" aria-invalid={!!errors.username} {...register("username")} /></Field>
          <Field label="Zona waktu" htmlFor="tz" error={errors.timezone?.message} hint="Menentukan pergantian hari untuk streak dan target harian.">
            <Select id="tz" {...register("timezone")}>{tzs.map((t) => <option key={t} value={t}>{t}</option>)}</Select>
          </Field>
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Simpan perubahan</Button>
        </form>
      </Card>
    </div>
  );
}

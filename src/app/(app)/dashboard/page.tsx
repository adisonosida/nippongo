"use client";
import * as React from "react";
import Link from "next/link";
import { ArrowRight, Flame, RotateCcw, Target, Zap, CloudOff, CheckCircle2, Circle } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Progress, PageSkeleton, ErrorState, PageHeader, Badge } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { HeartsRow } from "@/components/shared/hearts-panel";
import { InstallButton } from "@/components/shared/install-button";
import { useAuth } from "@/lib/auth/auth-context";
import { useStats, useHearts, useLessonProgress } from "@/hooks/use-profile-data";
import { useQuery } from "@/hooks/use-query";
import { getPath } from "@/services/content";
import { nextLesson, orderLessons } from "@/lib/path";
import { levelFromXp } from "@/lib/gamification";
import { addDays } from "@/lib/utils/date";
import { useSyncStatus } from "@/hooks/use-sync";

const DAY = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export default function DashboardPage() {
  const { profile } = useAuth();
  const { stats, loading, error, stale, reload } = useStats();
  const hearts = useHearts(stats);
  const { progress } = useLessonProgress();
  const path = useQuery(getPath, []);
  const sync = useSyncStatus();

  const next = React.useMemo(() => {
    if (!path.data) return null;
    return nextLesson(orderLessons(path.data.courses, path.data.units, path.data.lessons), progress);
  }, [path.data, progress]);

  if (loading) return <PageSkeleton />;
  if (error || !stats) return <ErrorState message={error ?? "Data tidak tersedia."} onRetry={reload} />;

  const lv = levelFromXp(stats.total_xp);
  const goalPct = (stats.xp_today / stats.daily_goal_xp) * 100;
  const week = Array.from({ length: 7 }).map((_, i) => {
    const d = addDays(stats.today, i - 6);
    const dow = new Date(`${d}T00:00:00Z`).getUTCDay();
    return { d, label: DAY[dow], active: stats.activity_dates.includes(d), today: d === stats.today };
  });

  return (
    <div className="space-y-5">
      <PageHeader title={`こんにちは, ${profile?.display_name || profile?.username || ""}!`} subtitle="Ayo lanjutkan perjalanan bahasa Jepang Anda hari ini." action={<InstallButton size="sm" />} />

      {stale && <p className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800"><CloudOff className="h-4 w-4" /> Menampilkan data tersimpan (offline). Angka akan diperbarui saat online.</p>}
      {sync.pending > 0 && <p className="rounded-xl bg-sky-50 p-3 text-sm font-semibold text-sky-800">{sync.pending} hasil belajar offline menunggu sinkronisasi.</p>}

      {/* lanjutkan belajar */}
      <Card className="seigaiha border-brand/30">
        {next ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-brand-dark">Lanjutkan belajar</p>
              <p className="mt-1 truncate text-xl font-black">{next.title}</p>
              <p className="text-sm text-muted">{next.unit.title}</p>
            </div>
            <Button asChild size="lg"><Link href={`/lesson?id=${next.id}`}>Mulai <ArrowRight className="h-5 w-5" /></Link></Button>
          </div>
        ) : (
          <div><p className="text-xl font-black">🎉 Semua pelajaran yang tersedia selesai!</p><p className="text-sm text-muted">Pertahankan dengan Ulasan harian dan Latihan.</p></div>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><div className="flex items-center gap-3"><Flame className="h-9 w-9 text-orange-500" /><div><p className="text-3xl font-black">{stats.streak}</p><p className="text-xs font-bold text-muted">hari beruntun{stats.streak > 0 && !stats.streak_active_today ? " · belajar hari ini!" : ""}</p></div></div></Card>
        <Card><div className="flex items-center gap-3"><Zap className="h-9 w-9 text-amber-500" /><div><p className="text-3xl font-black">{stats.total_xp}</p><p className="text-xs font-bold text-muted">total XP · Level {lv.level}</p></div></div><Progress value={lv.progress * 100} className="mt-3 h-2" label="Level" /></Card>
        <Card><p className="text-xs font-bold text-muted">Hati</p><div className="mt-1"><HeartsRow hearts={hearts.hearts} nextHeartInMs={hearts.nextHeartInMs} /></div></Card>
        <Card>
          <Link href="/review" className="flex items-center gap-3"><RotateCcw className="h-9 w-9 text-brand" /><div><p className="text-3xl font-black">{stats.due_reviews}</p><p className="text-xs font-bold text-muted">kartu perlu diulas</p></div></Link>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between"><CardTitle className="flex items-center gap-2"><Target className="h-5 w-5 text-brand" />Target harian</CardTitle><Badge tone={goalPct >= 100 ? "green" : "gray"}>{stats.xp_today}/{stats.daily_goal_xp} XP</Badge></div>
          <Progress value={goalPct} className="mt-3" label="Target harian" />
          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center" aria-label="Aktivitas 7 hari terakhir">
            {week.map((w) => (
              <div key={w.d}><p className="text-[11px] font-bold text-muted">{w.label}</p><div className={`mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full ${w.active ? "bg-brand text-white" : "bg-slate-100 text-slate-400"} ${w.today ? "ring-2 ring-brand ring-offset-2" : ""}`}>{w.active ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-4 w-4" />}</div></div>
            ))}
          </div>
        </Card>
        <Card>
          <CardTitle>Tantangan harian</CardTitle>
          <ul className="mt-3 space-y-3">
            {stats.challenges.map((c) => (
              <li key={c.code}>
                <div className="flex items-center justify-between text-sm"><span className="font-bold">{c.title}</span><span className="text-xs font-extrabold text-amber-600">+{c.xp_reward} XP</span></div>
                <Progress value={(c.progress / c.target_value) * 100} tone={c.completed ? "green" : "gold"} className="mt-1 h-2" label={c.title} />
                <p className="mt-0.5 text-xs text-muted">{c.completed ? "Selesai ✓" : `${Math.min(c.progress, c.target_value)} / ${c.target_value}`}</p>
              </li>
            ))}
            {stats.challenges.length === 0 && <li className="text-sm text-muted">Belum ada tantangan hari ini.</li>}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <Card className="!p-3"><p className="text-2xl font-black">{stats.lessons_completed}</p><p className="text-xs font-bold text-muted">pelajaran selesai</p></Card>
        <Card className="!p-3"><p className="text-2xl font-black">{stats.vocab_learned}</p><p className="text-xs font-bold text-muted">kata dipelajari</p></Card>
        <Card className="!p-3"><p className="text-2xl font-black">{stats.kanji_learned}</p><p className="text-xs font-bold text-muted">kanji dipelajari</p></Card>
      </div>
    </div>
  );
}

"use client";
import * as React from "react";
import { PageHeader, PageSkeleton, ErrorState, Progress, Badge } from "@/components/ui/misc";
import { Card, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth/auth-context";
import { useQuery } from "@/hooks/use-query";
import { getSupabase } from "@/lib/supabase/client";
import { useStats, useLessonProgress } from "@/hooks/use-profile-data";
import { getPath } from "@/services/content";
import { orderLessons, UNIT_KIND_LABEL } from "@/lib/path";
import { addDays } from "@/lib/utils/date";
import { MASTERY_LABEL } from "@/lib/srs/sm2";
import { levelFromXp } from "@/lib/gamification";

interface XpRow { activity_date: string; amount: number; source: string }

async function loadProgress(uid: string, today: string) {
  const sb = getSupabase();
  const from = addDays(today, -13);
  const [xp, srs, att, attOk] = await Promise.all([
    sb.from("user_xp").select("activity_date,amount,source").eq("user_id", uid).gte("activity_date", from).limit(2000),
    sb.from("spaced_repetition").select("mastery").eq("user_id", uid).limit(5000),
    sb.from("exercise_attempts").select("id", { count: "exact", head: true }).eq("user_id", uid),
    sb.from("exercise_attempts").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("is_correct", true),
  ]);
  if (xp.error) throw new Error(xp.error.message);
  return {
    xp: (xp.data ?? []) as XpRow[],
    mastery: ((srs.data ?? []) as { mastery: string }[]).reduce<Record<string, number>>((m, r) => { m[r.mastery] = (m[r.mastery] ?? 0) + 1; return m; }, {}),
    attempts: att.count ?? 0,
    correct: attOk.count ?? 0,
  };
}

export default function ProgressPage() {
  const { user } = useAuth();
  const { stats, loading: sl, error: se } = useStats();
  const { progress } = useLessonProgress();
  const path = useQuery(getPath, []);
  const data = useQuery(async () => (stats ? loadProgress(user!.id, stats.today) : null), [stats?.today, user?.id]);

  const ordered = React.useMemo(() => (path.data ? orderLessons(path.data.courses, path.data.units, path.data.lessons) : []), [path.data]);

  if (sl || data.loading || path.loading) return <PageSkeleton />;
  if (se || !stats) return <ErrorState message={se ?? "Data tidak tersedia."} />;

  const d = data.data;
  const days = Array.from({ length: 14 }).map((_, i) => {
    const date = addDays(stats.today, i - 13);
    const amount = (d?.xp ?? []).filter((r) => r.activity_date === date).reduce((s, r) => s + r.amount, 0);
    return { date, amount };
  });
  const max = Math.max(30, ...days.map((x) => x.amount));
  const lv = levelFromXp(stats.total_xp);

  const kinds = Object.keys(UNIT_KIND_LABEL).filter((k) => ordered.some((l) => l.unit.kind === k));
  const acc = d && d.attempts ? Math.round((d.correct / d.attempts) * 100) : null;

  return (
    <div className="space-y-5">
      <PageHeader title="Kemajuan" subtitle="Pantau perkembangan belajar Anda." />
      {data.error && <ErrorState message="Sebagian grafik tidak dapat dimuat (mungkin sedang offline)." onRetry={data.refetch} />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><p className="text-xs font-bold text-muted">Level</p><p className="text-3xl font-black">{lv.level}</p><Progress value={lv.progress * 100} className="mt-2 h-2" label="Level" /><p className="mt-1 text-xs text-muted">{stats.total_xp} / {lv.next} XP</p></Card>
        <Card><p className="text-xs font-bold text-muted">XP minggu ini</p><p className="text-3xl font-black">{stats.xp_week}</p></Card>
        <Card><p className="text-xs font-bold text-muted">Streak terpanjang</p><p className="text-3xl font-black">{stats.longest_streak} <span className="text-base">hari</span></p></Card>
        <Card><p className="text-xs font-bold text-muted">Akurasi jawaban</p><p className="text-3xl font-black">{acc === null ? "—" : `${acc}%`}</p>{d && <p className="text-xs text-muted">{d.correct} benar dari {d.attempts}</p>}</Card>
      </div>

      <Card>
        <CardTitle>XP 14 hari terakhir</CardTitle>
        <div className="mt-4 flex h-44 items-end gap-1.5" role="img" aria-label="Grafik batang XP harian">
          {days.map((x) => (
            <div key={x.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] font-bold text-muted">{x.amount || ""}</span>
              <div className="w-full rounded-t-lg bg-brand transition-all" style={{ height: `${Math.max(x.amount ? 4 : 0, (x.amount / max) * 100)}%`, opacity: x.date === stats.today ? 1 : 0.7 }} />
              <span className="text-[10px] font-bold text-muted">{x.date.slice(8)}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Penyelesaian per topik</CardTitle>
          <ul className="mt-3 space-y-3">
            {kinds.map((k) => {
              const ls = ordered.filter((l) => l.unit.kind === k);
              const done = ls.filter((l) => progress[l.id]?.status === "completed").length;
              return (<li key={k}><div className="mb-1 flex justify-between text-sm font-bold"><span>{UNIT_KIND_LABEL[k]}</span><span>{done}/{ls.length}</span></div><Progress value={(done / Math.max(1, ls.length)) * 100} label={UNIT_KIND_LABEL[k]} /></li>);
            })}
          </ul>
        </Card>
        <Card>
          <CardTitle>Penguasaan kartu ulasan (SRS)</CardTitle>
          <ul className="mt-3 space-y-2">
            {(["learning", "reviewing", "mastered"] as const).map((m) => (
              <li key={m} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"><span className="font-bold">{MASTERY_LABEL[m]}</span><Badge tone={m === "mastered" ? "green" : "gray"}>{d?.mastery[m] ?? 0}</Badge></li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">Dikuasai = jeda ulasan ≥ 21 hari. Diulang = ≥ 6 hari.</p>
        </Card>
      </div>
    </div>
  );
}

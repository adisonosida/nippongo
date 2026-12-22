"use client";
import * as React from "react";
import { PageHeader, PageSkeleton, ErrorState, Progress, Badge } from "@/components/ui/misc";
import { Card, CardTitle } from "@/components/ui/card";
import { useQuery } from "@/hooks/use-query";
import { getSupabase } from "@/lib/supabase/client";
import { fetchAdminStats, MiniBars } from "@/components/admin/stats";

interface LessonStat { lesson_id: string; title: string; unit_title: string; learners: number; completions: number; avg_score: number; attempts: number }

export default function AnalyticsPage() {
  const stats = useQuery(fetchAdminStats, []);
  const lessons = useQuery(async () => {
    const { data, error } = await getSupabase().rpc("admin_lesson_stats");
    if (error) throw new Error(error.message);
    return (data ?? []) as LessonStat[];
  }, []);

  if (stats.loading || lessons.loading) return <PageSkeleton />;
  if (stats.error || !stats.data) return <ErrorState message={stats.error ?? "Gagal memuat."} onRetry={stats.refetch} />;
  if (lessons.error || !lessons.data) return <ErrorState message={lessons.error ?? "Gagal memuat."} onRetry={lessons.refetch} />;

  const withData = lessons.data.filter((l) => l.learners > 0);
  const hardest = [...withData].filter((l) => l.completions > 0).sort((a, b) => a.avg_score - b.avg_score).slice(0, 5);
  const dropoff = [...withData].filter((l) => l.learners >= 3).sort((a, b) => a.completions / a.learners - b.completions / b.learners).slice(0, 5);

  return (
    <div className="space-y-5">
      <PageHeader title="Analitik Belajar" subtitle="Seberapa baik pengguna belajar dan di mana mereka kesulitan." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardTitle>Pengguna aktif (14 hari)</CardTitle><div className="mt-4"><MiniBars data={stats.data.active_by_day} label="Pengguna aktif" /></div></Card>
        <Card><CardTitle>Soal tersulit (≥5 percobaan)</CardTitle>
          {stats.data.hardest_exercises.length === 0 ? <p className="mt-3 text-sm text-muted">Belum cukup data.</p> : (
            <ul className="mt-3 space-y-2">{stats.data.hardest_exercises.map((h) => (<li key={h.id} className="flex items-start justify-between gap-2 text-sm"><span className="jp line-clamp-2">{h.prompt}</span><Badge tone={h.accuracy < 50 ? "red" : "gold"}>{h.accuracy}% · {h.attempts}x</Badge></li>))}</ul>
          )}
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardTitle>Skor rata-rata terendah</CardTitle>
          {hardest.length === 0 ? <p className="mt-3 text-sm text-muted">Belum ada pelajaran yang diselesaikan.</p> : <ul className="mt-3 space-y-2">{hardest.map((l) => <li key={l.lesson_id} className="flex justify-between gap-2 text-sm"><span className="truncate">{l.title}</span><Badge tone="red">{l.avg_score}%</Badge></li>)}</ul>}
        </Card>
        <Card><CardTitle>Tingkat penyelesaian terendah (≥3 pelajar)</CardTitle>
          {dropoff.length === 0 ? <p className="mt-3 text-sm text-muted">Belum cukup data.</p> : <ul className="mt-3 space-y-2">{dropoff.map((l) => <li key={l.lesson_id} className="flex justify-between gap-2 text-sm"><span className="truncate">{l.title}</span><Badge tone="gold">{Math.round((l.completions / l.learners) * 100)}%</Badge></li>)}</ul>}
        </Card>
      </div>
      <Card>
        <CardTitle>Semua pelajaran</CardTitle>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs font-extrabold uppercase text-muted"><tr><th className="py-2 pr-3">Pelajaran</th><th className="px-3">Pelajar</th><th className="px-3">Selesai</th><th className="px-3">Percobaan</th><th className="px-3">Skor rata-rata</th></tr></thead>
            <tbody className="divide-y divide-line">
              {lessons.data.map((l) => (
                <tr key={l.lesson_id}><td className="py-2 pr-3"><p className="font-bold">{l.title}</p><p className="text-xs text-muted">{l.unit_title}</p></td><td className="px-3">{l.learners}</td><td className="px-3">{l.completions}</td><td className="px-3">{l.attempts}</td><td className="w-40 px-3"><Progress value={l.avg_score} className="h-2" label="Skor rata-rata" /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

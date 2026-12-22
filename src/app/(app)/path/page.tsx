"use client";
import * as React from "react";
import Link from "next/link";
import { Check, Lock, Play, Star } from "lucide-react";
import { PageHeader, PageSkeleton, ErrorState, Badge, EmptyState } from "@/components/ui/misc";
import { useQuery } from "@/hooks/use-query";
import { getPath } from "@/services/content";
import { useLessonProgress } from "@/hooks/use-profile-data";
import { lessonStates, orderLessons, UNIT_KIND_LABEL } from "@/lib/path";
import { cn } from "@/lib/utils/cn";

export default function PathPage() {
  const { data, loading, error, refetch } = useQuery(getPath, []);
  const { progress } = useLessonProgress();

  const ordered = React.useMemo(() => (data ? orderLessons(data.courses, data.units, data.lessons) : []), [data]);
  const states = React.useMemo(() => lessonStates(ordered, progress), [ordered, progress]);

  if (loading) return <PageSkeleton />;
  if (error || !data) return <ErrorState message={error ?? "Gagal memuat jalur belajar."} onRetry={refetch} />;
  if (!data.courses.length) return <EmptyState title="Belum ada kursus yang dirilis" />;

  return (
    <div>
      <PageHeader title="Jalur Belajar" subtitle="Ikuti urutan pelajaran dari kana sampai kanji dan membaca." />
      {data.courses.map((c) => {
        const units = data.units.filter((u) => u.course_id === c.id);
        const lessons = ordered.filter((l) => l.course.id === c.id);
        const done = lessons.filter((l) => states[l.id] === "completed").length;
        return (
          <section key={c.id} className="mb-8">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge tone="green">{c.jlpt_level}</Badge>
              <h2 className="text-xl font-black">{c.title}</h2>
              <span className="text-sm font-bold text-muted">{done}/{lessons.length} pelajaran</span>
            </div>
            <div className="space-y-5">
              {units.map((u) => {
                const ls = lessons.filter((l) => l.unit.id === u.id);
                const udone = ls.filter((l) => states[l.id] === "completed").length;
                return (
                  <div key={u.id} className="rounded-2xl border border-line bg-white p-4 shadow-soft">
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-brand-dark">{UNIT_KIND_LABEL[u.kind] ?? u.kind}</p>
                        <h3 className="text-lg font-black">{u.title}</h3>
                        {u.description && <p className="text-sm text-muted">{u.description}</p>}
                      </div>
                      <Badge tone={udone === ls.length && ls.length > 0 ? "green" : "gray"}>{udone}/{ls.length}</Badge>
                    </div>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {ls.map((l) => {
                        const st = states[l.id];
                        const locked = st === "locked";
                        const inner = (
                          <div className={cn("flex items-center gap-3 rounded-xl border-2 p-3 transition-colors",
                            st === "completed" && "border-brand/40 bg-brand-soft",
                            st === "current" && "border-brand bg-white shadow-[0_3px_0_#38a169]",
                            st === "open" && "border-line bg-white hover:bg-slate-50",
                            locked && "border-line bg-slate-50 opacity-60")}>
                            <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                              st === "completed" ? "bg-brand text-white" : st === "current" ? "bg-brand text-white" : locked ? "bg-slate-200 text-slate-500" : "bg-slate-100 text-navy")}>
                              {st === "completed" ? <Check className="h-5 w-5" /> : locked ? <Lock className="h-4 w-4" /> : st === "current" ? <Play className="h-5 w-5 fill-current" /> : <Star className="h-5 w-5" />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-extrabold">{l.title}</p>
                              <p className="text-xs text-muted">{locked ? "Selesaikan pelajaran sebelumnya" : `+${l.xp_reward} XP${progress[l.id]?.best_score ? ` · skor terbaik ${progress[l.id].best_score}%` : ""}`}</p>
                            </div>
                          </div>
                        );
                        return <li key={l.id}>{locked ? <div aria-disabled="true">{inner}</div> : <Link href={`/lesson?id=${l.id}`}>{inner}</Link>}</li>;
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

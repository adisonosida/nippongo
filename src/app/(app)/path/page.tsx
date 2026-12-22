"use client";
import * as React from "react";
import Link from "next/link";
import { Check, Play, Star } from "lucide-react";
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
      <PageHeader title="Jalur Belajar" subtitle="Semua level terbuka. Ikuti urutan yang disarankan, atau langsung lompat ke materi yang lebih sulit." />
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
                  <div key={u.id} className="min-w-0 rounded-2xl border border-line bg-white p-3 shadow-soft sm:p-4">
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-brand-dark">{UNIT_KIND_LABEL[u.kind] ?? u.kind}</p>
                        <h3 className="text-lg font-black">{u.title}</h3>
                        {u.description && <p className="text-sm text-muted">{u.description}</p>}
                      </div>
                      <Badge className="shrink-0" tone={udone === ls.length && ls.length > 0 ? "green" : "gray"}>{udone}/{ls.length}</Badge>
                    </div>
                    <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
                      {ls.map((l) => {
                        const st = states[l.id];
                        const score = progress[l.id]?.best_score;
                        return (
                          <li key={l.id} className="min-w-0">
                            <Link href={`/lesson?id=${l.id}`}
                              className={cn("press flex min-w-0 items-center gap-3 rounded-xl border-2 p-3",
                                st === "completed" && "border-brand/40 bg-brand-soft",
                                st === "current" && "border-brand bg-white shadow-[0_3px_0_#38a169]",
                                st === "open" && "border-line bg-white shadow-[0_3px_0_#e5e7eb] hover:bg-slate-50")}>
                              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                                st === "open" ? "bg-slate-100 text-navy" : "bg-brand text-white")}>
                                {st === "completed" ? <Check className="h-5 w-5" /> : st === "current" ? <Play className="h-5 w-5 fill-current" /> : <Star className="h-5 w-5" />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block break-words font-extrabold leading-snug">{l.title}</span>
                                <span className="block text-xs text-muted">+{l.xp_reward} XP{score ? ` · skor terbaik ${score}%` : ""}</span>
                              </span>
                            </Link>
                          </li>
                        );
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

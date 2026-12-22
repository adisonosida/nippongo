"use client";
import * as React from "react";
import Link from "next/link";
import { Lock, Info } from "lucide-react";
import { PageHeader, Badge, Progress } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { JLPT_DISCLAIMER, JLPT_LEVELS } from "@/data/jlpt";
import { useQuery } from "@/hooks/use-query";
import { getPath } from "@/services/content";
import { useLessonProgress } from "@/hooks/use-profile-data";
import { orderLessons } from "@/lib/path";

export default function JlptPage() {
  const path = useQuery(getPath, []);
  const { progress } = useLessonProgress();
  const ordered = React.useMemo(() => (path.data ? orderLessons(path.data.courses, path.data.units, path.data.lessons) : []), [path.data]);
  const statsFor = (level: string) => {
    const ls = ordered.filter((l) => l.course.jlpt_level === level);
    const done = ls.filter((l) => progress[l.id]?.status === "completed").length;
    return { total: ls.length, done, pct: ls.length ? (done / ls.length) * 100 : 0 };
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Persiapan JLPT" subtitle="Peta jalan dari N5 sampai N1." />
      <div className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm"><Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" /><p>{JLPT_DISCLAIMER}</p></div>

      <ol className="space-y-4">
        {JLPT_LEVELS.map((l) => (
          <li key={l.level}>
            <Card className={l.available ? "border-brand/50" : "border-dashed bg-white/70"}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-black ${l.available ? "bg-brand text-white" : "bg-slate-100 text-slate-500"}`}>{l.level}</span>
                  <div><h2 className="text-lg font-black">{l.title}</h2><Badge tone={l.available ? "green" : "gray"}>{l.available ? "Tersedia" : "Belum dirilis"}</Badge></div>
                </div>
                {l.available ? <Link href="/path" className="rounded-xl bg-brand px-4 py-2 text-sm font-black text-white shadow-[0_3px_0_#2f855a]">Buka jalur belajar</Link> : <span className="inline-flex items-center gap-1 text-sm font-bold text-muted"><Lock className="h-4 w-4" />Segera hadir</span>}
              </div>
              <p className="mt-3 text-sm text-navy/80">{l.description}</p>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
                <div className="rounded-xl bg-slate-50 p-2"><dt className="text-xs font-bold text-muted">Kosakata*</dt><dd className="font-extrabold">{l.approx.vocab}</dd></div>
                <div className="rounded-xl bg-slate-50 p-2"><dt className="text-xs font-bold text-muted">Kanji*</dt><dd className="font-extrabold">{l.approx.kanji}</dd></div>
                <div className="rounded-xl bg-slate-50 p-2"><dt className="text-xs font-bold text-muted">Belajar*</dt><dd className="font-extrabold">{l.approx.hours}</dd></div>
              </dl>
              {l.available && (() => {
                const st = statsFor(l.level);
                return (
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs font-bold"><span>Kemajuan kursus {l.level}</span><span>{st.done}/{st.total} pelajaran</span></div>
                    <Progress value={st.pct} label={`Kemajuan ${l.level}`} />
                    <p className="mt-2 text-xs text-muted">{l.contents} Belum ada simulasi ujian penuh.</p>
                  </div>
                );
              })()}
            </Card>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted">*Perkiraan umum, bukan angka resmi.</p>
    </div>
  );
}

"use client";
import * as React from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { PageHeader, PageSkeleton, ErrorState, EmptyState, Badge } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/form";
import { SpeakButton } from "@/components/shared/speak-button";
import { useQuery } from "@/hooks/use-query";
import { getGrammar, getPath } from "@/services/content";
import { cn } from "@/lib/utils/cn";

export default function GrammarPage() {
  const { data, loading, error, refetch } = useQuery(getGrammar, []);
  const path = useQuery(getPath, []);
  const [q, setQ] = React.useState("");
  const [level, setLevel] = React.useState("all");
  const [open, setOpen] = React.useState<string | null>(null);

  const rows = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    return [...(data ?? [])].sort((a, b) => a.sort_order - b.sort_order).filter((g) => (level === "all" || g.jlpt_level === level) && (!s || [g.title, g.pattern, g.explanation].some((x) => x.toLowerCase().includes(s))));
  }, [data, q, level]);

  // tautan ke pelajaran tata bahasa terkait (judul pelajaran memuat judul topik)
  const lessonFor = (title: string) => path.data?.lessons.find((l) => l.title.toLowerCase().includes(title.toLowerCase()));

  if (loading) return <PageSkeleton />;
  if (error || !data) return <ErrorState message={error ?? "Gagal memuat tata bahasa."} onRetry={refetch} />;

  return (
    <div>
      <PageHeader title={`Tata Bahasa ${level === "all" ? "N5 & N4" : level}`} subtitle={`${rows.length} pola dengan penjelasan, contoh, dan latihan.`} />
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr,140px]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari pola tata bahasa…" className="pl-10" aria-label="Cari tata bahasa" /></div>
        <Select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Filter level"><option value="all">Semua level</option><option value="N5">N5</option><option value="N4">N4</option></Select>
      </div>
      {rows.length === 0 ? <EmptyState title="Tidak ada pola yang cocok" /> : (
        <ul className="space-y-3">
          {rows.map((g, i) => {
            const isOpen = open === g.id;
            const lesson = lessonFor(g.title);
            return (
              <li key={g.id}>
                <Card className="!p-0 overflow-hidden">
                  <button className="flex w-full items-center gap-3 p-4 text-left" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : g.id)}>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-black text-brand-dark">{i + 1}</span>
                    <span className="min-w-0 flex-1"><span className="block font-extrabold">{g.title}</span><span className="jp block truncate text-sm text-brand-dark">{g.pattern}</span></span>
                    <ChevronDown className={cn("h-5 w-5 shrink-0 transition-transform", isOpen && "rotate-180")} />
                  </button>
                  {isOpen && (
                    <div className="anim-slide border-t border-line p-4">
                      <p className="jp rounded-xl bg-brand-soft px-3 py-2 font-bold text-brand-dark">{g.pattern}</p>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{g.explanation}</p>
                      {g.notes && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm"><b>Catatan: </b>{g.notes}</p>}
                      <h3 className="mt-4 text-sm font-extrabold uppercase tracking-wide text-muted">Contoh</h3>
                      <ul className="mt-2 space-y-2">
                        {g.examples.map((e, k) => (
                          <li key={k} className="flex items-start gap-2 rounded-xl bg-cream p-3">
                            <div className="min-w-0 flex-1"><p className="jp font-bold">{e.jp}</p><p className="text-sm text-muted">{e.id}</p></div>
                            <SpeakButton text={e.jp} className="h-8 w-8" />
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 flex items-center justify-between gap-2"><Badge tone="green">{g.jlpt_level}</Badge>
                        {lesson && <Link href={`/lesson?id=${lesson.id}`} className="rounded-xl bg-brand px-4 py-2 text-sm font-black text-white shadow-[0_3px_0_#2f855a]">Latihan topik ini</Link>}
                      </div>
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

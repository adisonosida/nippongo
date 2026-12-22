"use client";
import * as React from "react";
import { Search } from "lucide-react";
import { PageHeader, PageSkeleton, ErrorState, EmptyState, Badge } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/form";
import { SpeakButton } from "@/components/shared/speak-button";
import { SrsAddButton } from "@/components/shared/srs-add-button";
import { Pager } from "@/components/shared/pager";
import { useQuery } from "@/hooks/use-query";
import { getVocabulary } from "@/services/content";
import { VOCAB_CATEGORIES } from "@/data/vocabulary";
import { VOCAB_CATEGORIES_N4 } from "@/data/n4/vocabulary";
import { useSettings } from "@/hooks/use-settings";

const PAGE = 20;

export default function VocabularyPage() {
  const { data, loading, error, refetch } = useQuery(getVocabulary, []);
  const { settings } = useSettings();
  const [q, setQ] = React.useState("");
  const [cat, setCat] = React.useState("all");
  const [level, setLevel] = React.useState("all");
  const [page, setPage] = React.useState(1);

  const filtered = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data ?? []).filter((v) => (level === "all" || v.jlpt_level === level) && (cat === "all" || v.category === cat) &&
      (!s || [v.kanji, v.hiragana, v.romaji, v.meaning].some((x) => (x ?? "").toLowerCase().includes(s))));
  }, [data, q, cat, level]);

  if (loading) return <PageSkeleton />;
  if (error || !data) return <ErrorState message={error ?? "Gagal memuat kosakata."} onRetry={refetch} />;

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE));
  const rows = filtered.slice((page - 1) * PAGE, page * PAGE);
  const cats = level === "N5" ? VOCAB_CATEGORIES : level === "N4" ? VOCAB_CATEGORIES_N4 : [...VOCAB_CATEGORIES, ...VOCAB_CATEGORIES_N4];
  const catTitle = (id: string) => [...VOCAB_CATEGORIES, ...VOCAB_CATEGORIES_N4].find((c) => c.id === id)?.title ?? id;
  const levelCount = filtered.length;

  return (
    <div>
      <PageHeader title={`Kosakata ${level === "all" ? "N5 & N4" : level}`} subtitle={`${levelCount} kata dalam ${cats.length} kategori.`} />
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr,120px,220px]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" /><Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Cari kata, romaji, atau arti…" className="pl-10" aria-label="Cari kosakata" /></div>
        <Select value={level} onChange={(e) => { setLevel(e.target.value); setCat("all"); setPage(1); }} aria-label="Filter level">
          <option value="all">Semua level</option><option value="N5">N5</option><option value="N4">N4</option>
        </Select>
        <Select value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }} aria-label="Filter kategori">
          <option value="all">Semua kategori</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </Select>
      </div>
      {rows.length === 0 ? <EmptyState title="Tidak ada kata yang cocok">Coba kata kunci atau kategori lain.</EmptyState> : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {rows.map((v) => (
            <li key={v.id}>
              <Card className="h-full !p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="jp text-3xl font-black">{v.kanji || v.hiragana}</p>
                    {v.kanji && <p className="jp text-base text-muted">{v.hiragana}</p>}
                    {settings.show_romaji && <p className="text-sm font-bold text-brand-dark">{v.romaji}</p>}
                  </div>
                  <SpeakButton text={v.hiragana} />
                </div>
                <p className="mt-2 text-lg font-extrabold">{v.meaning}</p>
                <div className="mt-2 rounded-xl bg-cream p-2.5"><p className="jp font-bold">{v.example_jp}</p><p className="text-sm text-muted">{v.example_id}</p></div>
                <div className="mt-3 flex items-center justify-between gap-2"><div className="flex gap-1.5"><Badge tone="green">{v.jlpt_level}</Badge><Badge>{catTitle(v.category)}</Badge></div><SrsAddButton type="vocabulary" id={v.id} /></div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} pageCount={pageCount} onPage={setPage} total={filtered.length} />
    </div>
  );
}

"use client";
import * as React from "react";
import { Search } from "lucide-react";
import { PageHeader, PageSkeleton, ErrorState, EmptyState } from "@/components/ui/misc";
import { Input, Select } from "@/components/ui/form";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SpeakButton } from "@/components/shared/speak-button";
import { SrsAddButton } from "@/components/shared/srs-add-button";
import { TracePad } from "@/components/shared/trace-pad";
import { Pager } from "@/components/shared/pager";
import { useQuery } from "@/hooks/use-query";
import { getKanji } from "@/services/content";
import type { Kanji } from "@/types/db";

const PAGE = 36;

export default function KanjiPage() {
  const { data, loading, error, refetch } = useQuery(getKanji, []);
  const [q, setQ] = React.useState("");
  const [strokes, setStrokes] = React.useState("all");
  const [level, setLevel] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [sel, setSel] = React.useState<Kanji | null>(null);

  const filtered = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data ?? []).filter((k) => {
      const okStroke = strokes === "all" || (strokes === "1-4" ? k.stroke_count <= 4 : strokes === "5-8" ? k.stroke_count >= 5 && k.stroke_count <= 8 : k.stroke_count >= 9);
      return okStroke && (level === "all" || k.jlpt_level === level) && (!s || [k.character, k.onyomi, k.kunyomi, k.meaning, k.example_word].some((x) => (x ?? "").toLowerCase().includes(s)));
    });
  }, [data, q, strokes, level]);

  if (loading) return <PageSkeleton />;
  if (error || !data) return <ErrorState message={error ?? "Gagal memuat kanji."} onRetry={refetch} />;

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE));
  const rows = filtered.slice((page - 1) * PAGE, page * PAGE);

  return (
    <div>
      <PageHeader title={`Kanji ${level === "all" ? "N5 & N4" : level}`} subtitle={`${filtered.length} kanji dasar. Ketuk untuk bacaan, contoh, dan latihan menulis.`} />
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr,130px,200px]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" /><Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Cari kanji, bacaan, atau arti…" className="pl-10" aria-label="Cari kanji" /></div>
        <Select value={level} onChange={(e) => { setLevel(e.target.value); setPage(1); }} aria-label="Filter level"><option value="all">Semua level</option><option value="N5">N5</option><option value="N4">N4</option></Select>
        <Select value={strokes} onChange={(e) => { setStrokes(e.target.value); setPage(1); }} aria-label="Filter jumlah goresan">
          <option value="all">Semua goresan</option><option value="1-4">1–4 goresan</option><option value="5-8">5–8 goresan</option><option value="9+">9+ goresan</option>
        </Select>
      </div>
      {rows.length === 0 ? <EmptyState title="Tidak ada kanji yang cocok" /> : (
        <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
          {rows.map((k) => (
            <li key={k.id}>
              <button onClick={() => setSel(k)} className="w-full rounded-2xl border-2 border-line bg-white p-2 text-center shadow-[0_3px_0_#e5e7eb] hover:border-brand active:translate-y-[2px] active:shadow-none">
                <span className="jp block text-4xl font-black">{k.character}</span>
                <span className="block truncate text-xs font-bold text-muted">{k.meaning}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} pageCount={pageCount} onPage={setPage} total={filtered.length} />

      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        {sel && (
          <DialogContent title={`${sel.character} — ${sel.meaning}`} description={`${sel.stroke_count} goresan · ${sel.jlpt_level}`}>
            <div className="space-y-4">
              <p className="jp text-center text-9xl font-black">{sel.character}</p>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl bg-cream p-3"><dt className="text-xs font-bold text-muted">On&apos;yomi (bacaan Cina)</dt><dd className="jp text-lg font-bold">{sel.onyomi || "—"}</dd></div>
                <div className="rounded-xl bg-cream p-3"><dt className="text-xs font-bold text-muted">Kun&apos;yomi (bacaan Jepang)</dt><dd className="jp text-lg font-bold">{sel.kunyomi || "—"}</dd></div>
              </dl>
              <div className="rounded-xl bg-brand-soft p-3">
                <p className="text-xs font-bold text-brand-dark">Contoh kata</p>
                <p className="jp flex items-center gap-2 text-xl font-black">{sel.example_word} <span className="text-base font-bold text-muted">({sel.example_reading})</span><SpeakButton text={sel.example_reading || sel.example_word} className="h-8 w-8" /></p>
                <p className="text-sm">{sel.example_meaning}</p>
              </div>
              <div className="rounded-xl bg-cream p-3"><p className="jp font-bold">{sel.example_sentence}</p><p className="text-sm text-muted">{sel.example_sentence_id}</p></div>
              <div className="flex justify-center"><SrsAddButton type="kanji" id={sel.id} /></div>
              <div><p className="mb-2 text-center text-sm font-extrabold">Latihan menulis ({sel.stroke_count} goresan)</p><TracePad char={sel.character} size={240} /></div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}

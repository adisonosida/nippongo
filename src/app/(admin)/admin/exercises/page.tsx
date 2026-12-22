"use client";
import * as React from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { PageHeader, ErrorState, EmptyState, Badge, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, Select, Switch, Textarea } from "@/components/ui/form";
import { Pager } from "@/components/shared/pager";
import { useLookup } from "@/components/admin/crud-manager";
import { getSupabase } from "@/lib/supabase/client";
import { useQuery } from "@/hooks/use-query";
import { useToast } from "@/components/ui/toast";
import { EXERCISE_TYPES, type ExerciseType, type InputMode } from "@/types/content";
import type { Exercise, ExerciseOption } from "@/types/db";
import { newUuid } from "@/lib/utils/date";
import { validateDraft, type Draft } from "@/components/admin/exercise-validate";

const PAGE = 15;
const MODES: { value: InputMode; label: string }[] = [
  { value: "choice", label: "Pilihan (satu jawaban benar)" }, { value: "typing", label: "Mengetik" },
  { value: "arrange", label: "Menyusun kata" }, { value: "match", label: "Memasangkan" },
];
const lessonFrom = { table: "lessons", label: "title", orderBy: "title" };

const blank = (lesson = ""): Draft => ({
  id: null, lesson_id: lesson, type: "multiple_choice", input_mode: "choice", prompt: "", prompt_extra: "", audio_text: "", answer: "", accepted: "",
  explanation: "", difficulty: 1, position: 0, is_published: true,
  options: [{ key: newUuid(), label: "", is_correct: true, side: null, pair_key: "" }, { key: newUuid(), label: "", is_correct: false, side: null, pair_key: "" }],
});


export default function AdminExercises() {
  const toast = useToast();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [q, setQ] = React.useState("");
  const [lessonFilter, setLessonFilter] = React.useState("");
  const [draft, setDraft] = React.useState<Draft | null>(null);
  const [del, setDel] = React.useState<Exercise | null>(null);
  const [busy, setBusy] = React.useState(false);
  const lessons = useLookup(lessonFrom);

  React.useEffect(() => { const t = setTimeout(() => { setQ(search.trim()); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);

  const list = useQuery(async () => {
    let query = getSupabase().from("exercises").select("*", { count: "exact" });
    if (lessonFilter) query = query.eq("lesson_id", lessonFilter);
    if (q) query = query.ilike("prompt", `%${q.replace(/[,()%]/g, " ")}%`);
    const from = (page - 1) * PAGE;
    const { data, error, count } = await query.order("lesson_id").order("position").range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    return { rows: (data ?? []) as Exercise[], total: count ?? 0 };
  }, [page, q, lessonFilter]);

  const lessonName = (id: string) => lessons.data?.find((l) => l.value === id)?.label ?? "—";

  const openEdit = async (ex: Exercise) => {
    const { data, error } = await getSupabase().from("exercise_options").select("*").eq("exercise_id", ex.id).order("position");
    if (error) return toast.error("Gagal memuat pilihan", error.message);
    setDraft({
      id: ex.id, lesson_id: ex.lesson_id, type: ex.type, input_mode: ex.input_mode, prompt: ex.prompt, prompt_extra: ex.prompt_extra ?? "", audio_text: ex.audio_text ?? "",
      answer: ex.answer ?? "", accepted: (ex.accepted_answers ?? []).join("\n"), explanation: ex.explanation, difficulty: ex.difficulty, position: ex.position, is_published: ex.is_published,
      options: ((data ?? []) as ExerciseOption[]).map((o) => ({ key: o.id, label: o.label, is_correct: o.is_correct, side: o.side, pair_key: o.pair_key ?? "" })),
    });
  };

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const setOpt = (i: number, patch: Partial<Draft["options"][number]>) => setDraft((d) => d && ({ ...d, options: d.options.map((o, j) => (j === i ? { ...o, ...patch } : o)) }));
  const changeMode = (m: InputMode) => setDraft((d) => {
    if (!d) return d;
    const mk = (side: "left" | "right" | null, key = "") => ({ key: newUuid(), label: "", is_correct: false, side, pair_key: key });
    const options = m === "choice" ? [{ ...mk(null), is_correct: true }, mk(null)] : m === "match" ? [mk("left", "p1"), mk("right", "p1"), mk("left", "p2"), mk("right", "p2")] : m === "arrange" ? [mk(null), mk(null)] : [];
    return { ...d, input_mode: m, options };
  });

  const save = async () => {
    if (!draft) return;
    const err = validateDraft(draft);
    if (err) return toast.error("Soal belum valid", err);
    setBusy(true);
    const sb = getSupabase();
    const row = {
      lesson_id: draft.lesson_id, type: draft.type, input_mode: draft.input_mode, prompt: draft.prompt.trim(),
      prompt_extra: draft.prompt_extra.trim() || null, audio_text: draft.audio_text.trim() || null,
      answer: draft.input_mode === "typing" || draft.input_mode === "arrange" ? draft.answer.trim() : null,
      accepted_answers: draft.input_mode === "typing" || draft.input_mode === "arrange" ? draft.accepted.split("\n").map((s) => s.trim()).filter(Boolean) : [],
      explanation: draft.explanation.trim(), difficulty: draft.difficulty, position: draft.position, is_published: draft.is_published,
    };
    let id = draft.id;
    const res = id ? await sb.from("exercises").update(row).eq("id", id) : await sb.from("exercises").insert(row).select("id").single();
    if (res.error) { setBusy(false); return toast.error("Gagal menyimpan soal", res.error.message); }
    if (!id) id = (res.data as { id: string }).id;

    // ganti seluruh pilihan (hapus lalu isi ulang)
    const del = await sb.from("exercise_options").delete().eq("exercise_id", id);
    if (del.error) { setBusy(false); return toast.error("Gagal memperbarui pilihan", del.error.message); }
    const opts = draft.options.filter((o) => o.label.trim()).map((o, i) => ({
      exercise_id: id, label: o.label.trim(), is_correct: draft.input_mode === "choice" ? o.is_correct : false, position: i + 1,
      side: draft.input_mode === "match" ? o.side : null, pair_key: draft.input_mode === "match" ? o.pair_key.trim() : null,
    }));
    if (opts.length) {
      const ins = await sb.from("exercise_options").insert(opts);
      if (ins.error) { setBusy(false); return toast.error("Soal tersimpan, tetapi pilihan gagal disimpan", ins.error.message + " — buka soal ini lagi dan simpan ulang."); }
    }
    setBusy(false);
    toast.success(draft.id ? "Soal diperbarui" : "Soal ditambahkan");
    setDraft(null);
    list.refetch();
  };

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    const { error } = await getSupabase().from("exercises").delete().eq("id", del.id);
    setBusy(false);
    if (error) return toast.error("Gagal menghapus", error.message);
    toast.success("Soal dihapus"); setDel(null); list.refetch();
  };

  const total = list.data?.total ?? 0;
  const matchMode = draft?.input_mode === "match";

  return (
    <div>
      <PageHeader title="Latihan Soal" subtitle="12 jenis soal dengan 4 cara menjawab. Struktur soal divalidasi sebelum disimpan." action={<Button onClick={() => setDraft(blank(lessonFilter))}><Plus className="h-4 w-4" />Tambah Soal</Button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-52 flex-1"><Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari pertanyaan…" className="pl-10" aria-label="Cari soal" /></div>
        <Select value={lessonFilter} onChange={(e) => { setLessonFilter(e.target.value); setPage(1); }} className="w-full sm:w-72" aria-label="Filter pelajaran">
          <option value="">Pelajaran: semua</option>{(lessons.data ?? []).map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
        </Select>
      </div>

      {list.loading ? <div className="space-y-2"><Skeleton className="h-14" /><Skeleton className="h-14" /><Skeleton className="h-14" /></div>
        : list.error || !list.data ? <ErrorState message={list.error ?? "Gagal memuat soal."} onRetry={list.refetch} />
        : list.data.rows.length === 0 ? <EmptyState title="Belum ada soal" />
        : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-extrabold uppercase tracking-wide text-muted"><tr><th className="px-3 py-3">Pertanyaan</th><th className="px-3">Jenis</th><th className="px-3">Cara</th><th className="px-3">Pelajaran</th><th className="px-3 text-right">Aksi</th></tr></thead>
              <tbody className="divide-y divide-line">
                {list.data.rows.map((r) => (
                  <tr key={r.id}>
                    <td className="max-w-xs px-3 py-2.5"><p className="jp line-clamp-2 font-bold">{r.prompt}</p></td>
                    <td className="px-3"><Badge tone="green">{EXERCISE_TYPES.find((t) => t.value === r.type)?.label ?? r.type}</Badge></td>
                    <td className="px-3"><Badge>{r.input_mode}</Badge>{!r.is_published && <Badge tone="gold" className="ml-1">Draf</Badge>}</td>
                    <td className="max-w-[12rem] truncate px-3">{lessonName(r.lesson_id)}</td>
                    <td className="whitespace-nowrap px-3 text-right"><Button variant="ghost" size="icon" aria-label="Ubah soal" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" aria-label="Hapus soal" onClick={() => setDel(r)}><Trash2 className="h-4 w-4 text-sakura" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      <Pager page={page} pageCount={Math.max(1, Math.ceil(total / PAGE))} onPage={setPage} total={total} />

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        {draft && (
          <DialogContent wide title={draft.id ? "Ubah soal" : "Tambah soal"}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Pelajaran" htmlFor="x-lesson"><Select id="x-lesson" value={draft.lesson_id} onChange={(e) => set("lesson_id", e.target.value)}><option value="">— pilih —</option>{(lessons.data ?? []).map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}</Select></Field>
              <Field label="Jenis soal" htmlFor="x-type"><Select id="x-type" value={draft.type} onChange={(e) => set("type", e.target.value as ExerciseType)}>{EXERCISE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select></Field>
              <Field label="Cara menjawab" htmlFor="x-mode"><Select id="x-mode" value={draft.input_mode} onChange={(e) => changeMode(e.target.value as InputMode)}>{MODES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Kesulitan" htmlFor="x-diff"><Select id="x-diff" value={draft.difficulty} onChange={(e) => set("difficulty", Number(e.target.value))}><option value={1}>1 (mudah)</option><option value={2}>2</option><option value={3}>3 (sulit)</option></Select></Field>
                <Field label="Urutan" htmlFor="x-pos"><Input id="x-pos" inputMode="numeric" value={draft.position} onChange={(e) => set("position", Number(e.target.value) || 0)} /></Field>
              </div>
              <div className="sm:col-span-2"><Field label="Pertanyaan" htmlFor="x-prompt"><Textarea id="x-prompt" value={draft.prompt} onChange={(e) => set("prompt", e.target.value)} /></Field></div>
              <Field label="Teks tambahan (huruf besar / bacaan)" htmlFor="x-extra"><Input id="x-extra" value={draft.prompt_extra} onChange={(e) => set("prompt_extra", e.target.value)} /></Field>
              <Field label="Teks audio (soal mendengarkan)" htmlFor="x-audio" hint="Diucapkan oleh suara perangkat."><Input id="x-audio" value={draft.audio_text} onChange={(e) => set("audio_text", e.target.value)} /></Field>

              {(draft.input_mode === "typing" || draft.input_mode === "arrange") && (
                <>
                  <Field label="Jawaban benar" htmlFor="x-ans" hint={draft.input_mode === "arrange" ? "Kalimat lengkap tanpa spasi." : undefined}><Input id="x-ans" value={draft.answer} onChange={(e) => set("answer", e.target.value)} /></Field>
                  <Field label="Jawaban lain yang diterima (satu per baris)" htmlFor="x-acc"><Textarea id="x-acc" className="min-h-16" value={draft.accepted} onChange={(e) => set("accepted", e.target.value)} /></Field>
                </>
              )}
              <div className="sm:col-span-2"><Field label="Penjelasan (ditampilkan setelah menjawab)" htmlFor="x-exp"><Textarea id="x-exp" value={draft.explanation} onChange={(e) => set("explanation", e.target.value)} /></Field></div>

              {draft.input_mode !== "typing" && (
                <div className="sm:col-span-2">
                  <p className="mb-2 text-sm font-bold">{draft.input_mode === "choice" ? "Pilihan jawaban" : draft.input_mode === "arrange" ? "Potongan kata (isi sesuai URUTAN BENAR; akan diacak saat tampil)" : "Pasangan (kiri ↔ kanan, kunci pasangan sama)"}</p>
                  <ul className="space-y-2">
                    {draft.options.map((o, i) => (
                      <li key={o.key} className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-2">
                        {matchMode && <Select aria-label="Sisi" value={o.side ?? "left"} onChange={(e) => setOpt(i, { side: e.target.value as "left" | "right" })} className="h-10 w-24"><option value="left">Kiri</option><option value="right">Kanan</option></Select>}
                        <Input aria-label={`Teks pilihan ${i + 1}`} value={o.label} onChange={(e) => setOpt(i, { label: e.target.value })} className="h-10 min-w-40 flex-1" placeholder="Teks…" />
                        {matchMode && <Input aria-label="Kunci pasangan" value={o.pair_key} onChange={(e) => setOpt(i, { pair_key: e.target.value })} className="h-10 w-24" placeholder="kunci" />}
                        {draft.input_mode === "choice" && <label className="flex items-center gap-1.5 text-sm font-bold"><input type="radio" name="correct" checked={o.is_correct} onChange={() => setDraft((d) => d && ({ ...d, options: d.options.map((x, j) => ({ ...x, is_correct: j === i })) }))} />Benar</label>}
                        <Button type="button" variant="ghost" size="icon" aria-label="Hapus pilihan" onClick={() => setDraft((d) => d && ({ ...d, options: d.options.filter((_, j) => j !== i) }))}><X className="h-4 w-4" /></Button>
                      </li>
                    ))}
                  </ul>
                  <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => setDraft((d) => d && ({ ...d, options: [...d.options, { key: newUuid(), label: "", is_correct: false, side: matchMode ? "left" : null, pair_key: "" }] }))}><Plus className="h-4 w-4" />Tambah baris</Button>
                </div>
              )}
              <div className="flex items-center gap-3 sm:col-span-2"><Switch label="Terbitkan" checked={draft.is_published} onChange={(v) => set("is_published", v)} /><span className="text-sm font-bold">Terbitkan soal</span></div>
            </div>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="outline" onClick={() => setDraft(null)}>Batal</Button><Button loading={busy} onClick={save}>Simpan</Button></div>
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <DialogContent title="Hapus soal?" description="Percobaan pengguna pada soal ini ikut terhapus."><div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="outline" onClick={() => setDel(null)}>Batal</Button><Button variant="danger" loading={busy} onClick={remove}>Ya, hapus</Button></div></DialogContent>
      </Dialog>
    </div>
  );
}

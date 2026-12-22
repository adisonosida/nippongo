"use client";
import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, RotateCcw, WifiOff, XCircle, Zap } from "lucide-react";
import { PageHeader, PageSkeleton, ErrorState, EmptyState, Progress } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SpeakButton } from "@/components/shared/speak-button";
import { useAuth } from "@/lib/auth/auth-context";
import { useQuery } from "@/hooks/use-query";
import { buildCards, loadDue, type ReviewCard } from "@/services/review";
import { submitReview } from "@/services/activity";
import { REVIEW_DAILY_CAP, XP_PER_CORRECT_REVIEW } from "@/lib/gamification";
import type { ActivityResult } from "@/types/db";
import { playTone } from "@/lib/sfx";
import { useSettings } from "@/hooks/use-settings";
import { cn } from "@/lib/utils/cn";

type Answer = { item_type: "vocabulary" | "kanji"; item_id: string; chosen_id: string; correct: boolean };

function Session({ cards, onFinished }: { cards: ReviewCard[]; onFinished: () => void }) {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [i, setI] = React.useState(0);
  const [picked, setPicked] = React.useState<string | null>(null);
  const [answers, setAnswers] = React.useState<Answer[]>([]);
  const [phase, setPhase] = React.useState<"play" | "saving" | "done">("play");
  const [res, setRes] = React.useState<{ result?: ActivityResult; queued: boolean; estimate: number; ok: number } | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  const card = cards[i];

  const finish = async (all: Answer[]) => {
    if (!user) return;
    setPhase("saving"); setErr(null);
    const ok = all.filter((a) => a.correct).length;
    const estimate = Math.min(ok * XP_PER_CORRECT_REVIEW, REVIEW_DAILY_CAP);
    try {
      const out = await submitReview({ uid: user.id, items: all.map(({ item_type, item_id, chosen_id }) => ({ item_type, item_id, chosen_id })), estimateXp: estimate });
      setRes({ result: out.result, queued: out.queued, estimate, ok });
      setPhase("done");
      if (settings.sound_enabled) playTone("win");
    } catch (e) { setErr(e instanceof Error ? e.message : "Gagal menyimpan."); setPhase("play"); }
  };

  const choose = (id: string) => {
    if (picked) return;
    setPicked(id);
    if (settings.sound_enabled) playTone(id === card.item_id ? "ok" : "bad");
  };
  const next = () => {
    const a: Answer = { item_type: card.item_type, item_id: card.item_id, chosen_id: picked!, correct: picked === card.item_id };
    const all = [...answers, a];
    setAnswers(all);
    if (i + 1 >= cards.length) return void finish(all);
    setI(i + 1); setPicked(null);
  };

  if (phase === "saving") return <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-3"><Loader2 className="h-10 w-10 animate-spin text-brand" /><p className="font-bold">Menyimpan hasil ulasan…</p></div>;

  if (phase === "done" && res) {
    const r = res.result;
    return (
      <div className="anim-pop mx-auto flex max-w-md flex-col items-center gap-4 py-8 text-center">
        <CheckCircle2 className="h-16 w-16 text-brand" />
        <h1 className="text-3xl font-black">Ulasan selesai!</h1>
        <p className="text-muted">{res.ok} dari {answers.length} benar.</p>
        <div className="grid w-full grid-cols-2 gap-3">
          <div className="rounded-2xl bg-amber-50 p-3"><Zap className="mx-auto h-6 w-6 text-amber-500" /><p className="text-2xl font-black">{res.queued ? "~" : "+"}{r?.xp_earned ?? res.estimate}</p><p className="text-xs font-bold text-muted">XP</p></div>
          <div className="rounded-2xl bg-brand-soft p-3"><RotateCcw className="mx-auto h-6 w-6 text-brand" /><p className="text-2xl font-black">{Math.round((res.ok / answers.length) * 100)}%</p><p className="text-xs font-bold text-muted">Akurasi</p></div>
        </div>
        {res.queued && <p className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-left text-sm"><WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" /><span><b>Disimpan offline.</b> Jadwal ulasan dan XP resmi dihitung server saat sinkronisasi.</span></p>}
        {!!r?.achievements?.length && r.achievements.map((a) => <p key={a.code} className="w-full rounded-2xl bg-amber-50 p-3 font-bold">🏆 {a.title} (+{a.xp} XP)</p>)}
        <Button size="lg" className="w-full" onClick={onFinished}>Selesai</Button>
      </div>
    );
  }

  const correct = picked === card.item_id;
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center gap-3"><Progress value={((i + (picked ? 1 : 0)) / cards.length) * 100} className="flex-1" label="Kemajuan ulasan" /><span className="text-sm font-extrabold">{i + 1}/{cards.length}</span></div>
      {err && <p role="alert" className="mb-3 rounded-xl bg-sakura-soft p-3 text-sm font-semibold text-sakura">{err}</p>}
      <p className="text-xs font-extrabold uppercase tracking-wide text-brand-dark">{card.direction === "jp2id" ? "Apa artinya?" : "Pilih tulisan Jepangnya"} · {card.item_type === "kanji" ? "Kanji" : "Kosakata"}</p>
      <Card className="my-3 text-center">
        <p className={cn("jp font-black", card.direction === "jp2id" ? "text-6xl" : "text-3xl")}>{card.front}</p>
        {card.frontSub && <p className="jp mt-1 text-lg text-muted">{card.frontSub}</p>}
        <div className="mt-3"><SpeakButton text={card.speak} className="mx-auto" /></div>
      </Card>
      <div className="grid gap-3">
        {card.options.map((o) => {
          const right = o.id === card.item_id;
          return (
            <button key={o.id} disabled={!!picked} onClick={() => choose(o.id)}
              className={cn("jp min-h-14 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold shadow-[0_3px_0_#e5e7eb]",
                !picked && "border-line bg-white hover:bg-slate-50",
                picked && right && "border-brand bg-brand-soft",
                picked && !right && o.id === picked && "anim-shake border-sakura bg-sakura-soft",
                picked && !right && o.id !== picked && "border-line bg-white opacity-60")}>{o.label}</button>
          );
        })}
      </div>
      {picked && (
        <div className={cn("anim-pop mt-4 rounded-2xl border-2 p-4", correct ? "border-brand bg-brand-soft" : "border-sakura bg-sakura-soft")}>
          <p className="flex items-center gap-2 font-black">{correct ? <CheckCircle2 className="h-6 w-6 text-brand" /> : <XCircle className="h-6 w-6 text-sakura" />}{correct ? "Benar!" : "Jawaban benar:"} {!correct && <span className="jp">{card.back}</span>}</p>
          <Button className="mt-3 w-full" size="lg" variant={correct ? "primary" : "danger"} onClick={next}>{i + 1 >= cards.length ? "Selesai" : "Lanjut"}</Button>
        </div>
      )}
    </div>
  );
}

export default function ReviewPage() {
  const { user } = useAuth();
  const uid = user?.id ?? "";
  const due = useQuery(async () => {
    const d = await loadDue(uid, 20);
    const cards = await buildCards(d.rows);
    return { ...d, cards };
  }, [uid]);
  const [started, setStarted] = React.useState(false);

  if (due.loading) return <PageSkeleton />;
  if (due.error || !due.data) return <ErrorState message={due.error ?? "Gagal memuat ulasan."} onRetry={due.refetch} />;
  const { cards, total, stale } = due.data;

  if (started) return <Session cards={cards} onFinished={() => { setStarted(false); due.refetch(); }} />;

  return (
    <div className="space-y-5">
      <PageHeader title="Ulasan Hari Ini" subtitle="Ulangi kata dan kanji tepat sebelum Anda melupakannya (SRS)." />
      {stale && <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">Menampilkan daftar tersimpan (offline). Hasil akan disinkronkan nanti.</p>}
      {cards.length === 0 ? (
        <EmptyState icon={<CheckCircle2 className="h-12 w-12" />} title="Tidak ada kartu yang perlu diulas">
          Kata dan kanji masuk ke ulasan setelah Anda mengerjakan pelajaran kosakata/kanji, atau tekan “Tambah ke ulasan” di halaman Kosakata dan Kanji.
          <div className="mt-4"><Link href="/path" className="rounded-xl bg-brand px-5 py-2.5 font-black text-white shadow-[0_3px_0_#2f855a]">Ke jalur belajar</Link></div>
        </EmptyState>
      ) : (
        <Card className="text-center">
          <RotateCcw className="mx-auto h-14 w-14 text-brand" />
          <p className="mt-2 text-4xl font-black">{total}</p>
          <p className="text-sm font-bold text-muted">kartu jatuh tempo{total > cards.length ? ` · sesi ini ${cards.length} kartu` : ""}</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-navy/70">Jawab dengan jujur. Benar → jeda ulasan makin panjang. Salah → kartu kembali besok.</p>
          <Button size="lg" className="mt-5 w-full sm:w-auto sm:px-12" onClick={() => setStarted(true)}>Mulai ulasan</Button>
          <p className="mt-3 text-xs text-muted">Hadiah: {XP_PER_CORRECT_REVIEW} XP per jawaban benar, maks. {REVIEW_DAILY_CAP} XP/hari dari ulasan.</p>
        </Card>
      )}
    </div>
  );
}

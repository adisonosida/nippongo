"use client";
import * as React from "react";
import { Dumbbell } from "lucide-react";
import { PageHeader, ErrorState } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExercisePlayer } from "@/components/exercise/exercise-player";
import { getPracticeSet } from "@/services/content";
import type { ExerciseWithOptions } from "@/types/db";
import { useSettings } from "@/hooks/use-settings";
import { PRACTICE_DAILY_CAP } from "@/lib/gamification";

const FOCUS = [
  { id: "all", label: "Campuran", kinds: null },
  { id: "kana", label: "Hiragana & Katakana", kinds: ["hiragana", "katakana"] },
  { id: "vocab", label: "Kosakata", kinds: ["vocabulary"] },
  { id: "grammar", label: "Tata bahasa", kinds: ["grammar"] },
  { id: "kanji", label: "Kanji", kinds: ["kanji"] },
] as const;

export default function PracticePage() {
  const { settings } = useSettings();
  const [focus, setFocus] = React.useState<(typeof FOCUS)[number]["id"]>("all");
  const [count, setCount] = React.useState(10);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [set, setSet] = React.useState<ExerciseWithOptions[] | null>(null);
  const [round, setRound] = React.useState(0);

  const start = async () => {
    setBusy(true); setError(null);
    try {
      const f = FOCUS.find((x) => x.id === focus)!;
      const ex = await getPracticeSet(f.kinds ? [...f.kinds] : null, count);
      if (!ex.length) throw new Error("Belum ada soal untuk fokus ini. Jika Anda offline, unduh materi dulu di Pengaturan.");
      setSet(ex); setRound((r) => r + 1);
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal menyiapkan latihan."); }
    finally { setBusy(false); }
  };

  if (set) {
    return <ExercisePlayer key={round} mode="practice" title="Latihan" exercises={set}
      showRomaji={settings.show_romaji} soundEnabled={settings.sound_enabled} ttsEnabled={settings.tts_enabled} backHref="/practice" />;
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Latihan" subtitle="Asah kemampuan kapan saja, tanpa batas percobaan." />
      {error && <ErrorState message={error} />}
      <Card>
        <h2 className="font-extrabold">Pilih fokus</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {FOCUS.map((f) => (
            <button key={f.id} onClick={() => setFocus(f.id)} aria-pressed={focus === f.id} className={`press min-h-11 rounded-full px-4 py-2 text-sm font-bold ${focus === f.id ? "bg-brand text-white" : "bg-white ring-1 ring-line hover:bg-slate-50"}`}>{f.label}</button>
          ))}
        </div>
        <h2 className="mt-5 font-extrabold">Jumlah soal</h2>
        <div className="mt-3 flex gap-2">
          {[5, 10, 15, 20].map((n) => (
            <button key={n} onClick={() => setCount(n)} aria-pressed={count === n} className={`press h-12 min-w-14 flex-1 rounded-xl text-sm font-extrabold sm:flex-none sm:px-5 ${count === n ? "bg-brand text-white" : "bg-white ring-1 ring-line hover:bg-slate-50"}`}>{n}</button>
          ))}
        </div>
        <Button size="lg" className="mt-6 w-full" loading={busy} onClick={start}><Dumbbell className="h-5 w-5" />Mulai latihan</Button>
      </Card>
      <Card>
        <h2 className="font-extrabold">Aturan latihan</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-navy/80">
          <li>Tidak ada batas nyawa: Anda bisa belajar terus tanpa hambatan.</li>
          <li>1 XP per jawaban benar, maksimal <b>{PRACTICE_DAILY_CAP} XP</b> per hari dari latihan.</li>
        </ul>
      </Card>
    </div>
  );
}

"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Heart, Loader2, X, XCircle, WifiOff, Zap, Flame, Trophy, RotateCcw } from "lucide-react";
import type { ExerciseWithOptions, ActivityResult } from "@/types/db";
import type { LessonCard } from "@/types/content";
import { EXERCISE_TYPES } from "@/types/content";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/misc";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { LessonCards } from "./lesson-cards";
import { ArrangeInput, ChoiceInput, MatchInput, TypingInput } from "./inputs";
import { SpeakButton } from "@/components/shared/speak-button";
import { checkAnswerLocal, correctAnswerText, type AnswerPayload } from "@/lib/exercise/check";
import { estimateLessonXp, MAX_HEARTS, PRACTICE_DAILY_CAP, XP_PER_CORRECT_PRACTICE } from "@/lib/gamification";
import { submitLessonOrPractice } from "@/services/activity";
import { useAuth } from "@/lib/auth/auth-context";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";
import { speak } from "@/lib/tts";
import { playTone } from "@/lib/sfx";

interface Props {
  exercises: ExerciseWithOptions[];
  mode: "lesson" | "practice";
  lessonId?: string;
  title: string;
  cards?: LessonCard[];
  xpReward?: number;
  initialHearts: number;
  showRomaji: boolean;
  soundEnabled: boolean;
  ttsEnabled: boolean;
  /** pelajaran sudah pernah selesai (XP ulang 25%) — hanya untuk estimasi offline */
  alreadyCompleted?: boolean;
  backHref: string;
  nextHref?: string | null;
}

type Phase = "cards" | "play" | "submitting" | "done";
interface Recorded { exercise_id: string; answer: AnswerPayload; correct: boolean }

export function ExercisePlayer(p: Props) {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  const [phase, setPhase] = React.useState<Phase>(p.mode === "lesson" && p.cards && p.cards.length ? "cards" : "play");
  const [idx, setIdx] = React.useState(0);
  const [answer, setAnswer] = React.useState<AnswerPayload | null>(null);
  const [checked, setChecked] = React.useState<null | { correct: boolean }>(null);
  const [hearts, setHearts] = React.useState(p.initialHearts);
  const [recorded, setRecorded] = React.useState<Recorded[]>([]);
  const [confirmExit, setConfirmExit] = React.useState(false);
  const [outcome, setOutcome] = React.useState<{ result?: ActivityResult; queued: boolean; correct: number; wrong: number; failed: boolean; estimate: number; passed: boolean } | null>(null);
  const [finishedAt, setFinishedAt] = React.useState(0);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [startedAt] = React.useState(() => Date.now());

  const ex = p.exercises[idx];
  const total = p.exercises.length;

  const correctIds = React.useMemo(() => new Set((ex?.options ?? []).filter((o) => o.is_correct).map((o) => o.id)), [ex]);

  // pelafalan otomatis untuk soal mendengarkan
  React.useEffect(() => {
    if (phase !== "play" || !ex?.audio_text || !p.ttsEnabled) return;
    const t = setTimeout(() => speak(ex.audio_text!), 350);
    return () => clearTimeout(t);
  }, [phase, ex, p.ttsEnabled]);

  const finish = React.useCallback(async (rec: Recorded[], failed: boolean) => {
    if (!user) return;
    setPhase("submitting");
    setSubmitError(null);
    const correct = rec.filter((r) => r.correct).length;
    const wrong = rec.length - correct;
    const passed = !failed;
    const estimate = p.mode === "lesson"
      ? estimateLessonXp({ correct, wrong, lessonReward: p.xpReward ?? 20, firstCompletion: !p.alreadyCompleted, passed })
      : Math.min(correct * XP_PER_CORRECT_PRACTICE, PRACTICE_DAILY_CAP);
    try {
      const out = await submitLessonOrPractice({
        uid: user.id,
        mode: p.mode,
        lessonId: p.lessonId ?? null,
        answers: rec.map((r) => ({ exercise_id: r.exercise_id, answer: r.answer })),
        label: p.title,
        estimateXp: estimate,
        passed,
      });
      const res = out.result;
      setOutcome({
        result: res,
        queued: out.queued,
        correct: res?.correct ?? correct,
        wrong: res?.wrong ?? wrong,
        failed: res ? !!res.failed : failed,
        estimate,
        passed: res ? !!res.passed : passed,
      });
      setFinishedAt(Date.now());
      setPhase("done");
      if (p.soundEnabled) playTone(passed ? "win" : "lose");
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Gagal mengirim hasil.");
      setPhase("play");
      setOutcome(null);
      toast.error("Hasil belum terkirim", e instanceof Error ? e.message : undefined);
    }
  }, [user, p, toast]);

  const check = () => {
    if (!ex || !answer || checked) return;
    if (ex.input_mode === "match" && (answer as { pairs: unknown[] }).pairs.length !== ex.options.filter((o) => o.side === "left").length) return;
    const correct = checkAnswerLocal(ex, answer);
    setChecked({ correct });
    if (p.soundEnabled) playTone(correct ? "ok" : "bad");
    if (!correct && p.mode === "lesson") setHearts((h) => Math.max(0, h - 1));
  };

  const next = () => {
    if (!ex || !answer || !checked) return;
    const rec = [...recorded, { exercise_id: ex.id, answer, correct: checked.correct }];
    setRecorded(rec);
    const outOfHearts = p.mode === "lesson" && hearts <= 0;
    if (outOfHearts) return void finish(rec, true);
    if (idx + 1 >= total) return void finish(rec, false);
    setIdx(idx + 1);
    setAnswer(null);
    setChecked(null);
  };

  // Enter = periksa / lanjut
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || phase !== "play" || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if (checked) next(); else check();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  const typeLabel = EXERCISE_TYPES.find((t) => t.value === ex?.type)?.label ?? "";

  /* ----------------------------------------------------------- tampilan akhir */
  if (phase === "done" && outcome) {
    return <ResultScreen p={p} outcome={outcome} seconds={Math.max(1, Math.round((finishedAt - startedAt) / 1000))} onExit={() => router.push(p.backHref)} onNext={p.nextHref ? () => router.push(p.nextHref!) : undefined} />;
  }

  if (phase === "submitting") {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-brand" />
        <p className="font-bold">Menyimpan hasil…</p>
      </div>
    );
  }

  if (phase === "cards") {
    return (
      <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="text-lg font-black">{p.title}</h1>
          <button onClick={() => router.push(p.backHref)} aria-label="Keluar" className="rounded-lg p-2 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>
        <LessonCards cards={p.cards!} showRomaji={p.showRomaji} onDone={() => setPhase("play")} />
      </div>
    );
  }

  if (!ex) return null;

  const ready = !!answer && (ex.input_mode !== "match" || (answer as { pairs: unknown[] }).pairs.length === ex.options.filter((o) => o.side === "left").length);
  const wrongCorrectText = checked && !checked.correct ? correctAnswerText(ex) : "";
  const lockInputs = !!checked;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-7rem)] w-full max-w-2xl flex-col">
      {/* header latihan */}
      <div className="mb-4 flex items-center gap-3">
        <button onClick={() => setConfirmExit(true)} aria-label="Keluar dari latihan" className="rounded-lg p-2 hover:bg-slate-100"><X className="h-6 w-6" /></button>
        <Progress value={((idx + (checked ? 1 : 0)) / total) * 100} className="flex-1" label="Kemajuan latihan" />
        {p.mode === "lesson" && (
          <span className={cn("inline-flex items-center gap-1 font-extrabold text-sakura", checked && !checked.correct && "anim-heart")} aria-label={`${hearts} hati`}>
            <Heart className="h-6 w-6 fill-current" />{hearts}
          </span>
        )}
      </div>

      {submitError && <p role="alert" className="mb-3 rounded-xl bg-sakura-soft p-3 text-sm font-semibold text-sakura">{submitError}</p>}

      {/* soal */}
      <div key={ex.id} className="anim-slide flex-1">
        <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-brand-dark">{typeLabel}</p>
        <h2 className="jp whitespace-pre-line text-xl font-black leading-snug sm:text-2xl">{ex.prompt}</h2>
        {ex.audio_text && (
          <div className="my-5 flex justify-center">
            <button onClick={() => speak(ex.audio_text!)} className="flex h-20 w-20 items-center justify-center rounded-full bg-brand text-white shadow-[0_4px_0_#2f855a] active:translate-y-1" aria-label="Putar audio">
              <SpeakIcon />
            </button>
          </div>
        )}
        {ex.prompt_extra && (
          ex.prompt_extra.length > 18 || ex.prompt_extra.includes("\n")
            ? <p className="jp my-3 whitespace-pre-line rounded-2xl bg-cream p-4 text-base leading-relaxed">{ex.prompt_extra}</p>
            : <p className="jp my-4 text-center text-6xl font-black">{ex.prompt_extra}</p>
        )}
        <div className="mt-4">
          {ex.input_mode === "choice" && (
            <ChoiceInput options={ex.options} value={answer as { option_id: string } | null} onChange={(a) => setAnswer(a)} disabled={lockInputs} revealed={lockInputs} correctOptionIds={correctIds} />
          )}
          {ex.input_mode === "typing" && (
            <TypingInput value={answer as { text: string } | null} onChange={(a) => setAnswer(a.text.trim() ? a : null)} disabled={lockInputs} onSubmit={() => (checked ? next() : check())} />
          )}
          {ex.input_mode === "arrange" && (
            <ArrangeInput options={ex.options} value={answer as { tokens: string[] } | null} onChange={(a) => setAnswer(a.tokens.length ? a : null)} disabled={lockInputs} />
          )}
          {ex.input_mode === "match" && (
            <MatchInput options={ex.options} value={answer as { pairs: [string, string][] } | null}
              onChange={(a) => setAnswer(a.pairs.length ? a : null)}
              disabled={lockInputs} revealed={lockInputs} />
          )}
        </div>
      </div>

      {/* bilah umpan balik / tombol periksa */}
      <div className={cn("-mx-4 mt-6 border-t-2 px-4 py-4 sm:-mx-6 sm:px-6", checked ? (checked.correct ? "border-brand bg-brand-soft" : "border-sakura bg-sakura-soft") : "border-line bg-white")}>
        {checked ? (
          <div className="anim-pop mx-auto max-w-2xl">
            <div className="flex items-start gap-3">
              {checked.correct ? <CheckCircle2 className="mt-0.5 h-8 w-8 shrink-0 text-brand" /> : <XCircle className="mt-0.5 h-8 w-8 shrink-0 text-sakura" />}
              <div className="min-w-0 flex-1">
                <p className={cn("text-lg font-black", checked.correct ? "text-brand-dark" : "text-sakura")}>{checked.correct ? "Benar!" : "Kurang tepat"}</p>
                {!checked.correct && <p className="jp mt-0.5 text-sm"><span className="font-bold">Jawaban benar: </span>{wrongCorrectText}</p>}
                {ex.explanation && <p className="mt-1 whitespace-pre-line text-sm text-navy/80">{ex.explanation}</p>}
                {ex.input_mode === "typing" && ex.answer && !checked.correct && ex.audio_text == null && <div className="mt-2"><SpeakButton text={ex.answer} /></div>}
              </div>
            </div>
            <Button className="mt-3 w-full" variant={checked.correct ? "primary" : "danger"} size="lg" onClick={next}>
              {p.mode === "lesson" && hearts <= 0 ? "Lihat hasil" : idx + 1 >= total ? "Selesai" : "Lanjut"}
            </Button>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl">
            <Button className="w-full" size="lg" disabled={!ready} onClick={check}>Periksa</Button>
          </div>
        )}
      </div>

      <Dialog open={confirmExit} onOpenChange={setConfirmExit}>
        <DialogContent title="Keluar dari latihan?" description="Kemajuan sesi ini tidak akan disimpan.">
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button variant="danger" onClick={() => router.push(p.backHref)}>Ya, keluar</Button>
            <Button variant="outline" onClick={() => setConfirmExit(false)}>Lanjut belajar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SpeakIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

function ResultScreen({ p, outcome, seconds, onExit, onNext }: {
  p: Props; seconds: number; onExit: () => void; onNext?: () => void;
  outcome: { result?: ActivityResult; queued: boolean; correct: number; wrong: number; failed: boolean; estimate: number; passed: boolean };
}) {
  const router = useRouter();
  const r = outcome.result;
  const total = outcome.correct + outcome.wrong;
  const pct = total ? Math.round((outcome.correct / total) * 100) : 0;
  const failed = outcome.failed;
  const xp = r ? (r.xp_earned ?? 0) : outcome.estimate;
  return (
    <div className="anim-pop mx-auto flex min-h-[70dvh] max-w-md flex-col items-center justify-center gap-4 text-center">
      <div className={cn("flex h-24 w-24 items-center justify-center rounded-full", failed ? "bg-sakura-soft text-sakura" : "bg-brand-soft text-brand-dark")}>
        {failed ? <Heart className="h-12 w-12" /> : <Trophy className="h-12 w-12" />}
      </div>
      <h1 className="text-3xl font-black">{failed ? "Hati habis" : p.mode === "lesson" ? "Pelajaran selesai!" : "Latihan selesai!"}</h1>
      <p className="text-muted">
        {failed
          ? "Anda kehabisan hati. Hati pulih 1 setiap 30 menit, atau selesaikan sesi Latihan untuk memulihkannya."
          : `${outcome.correct} dari ${total} jawaban benar (${pct}%) dalam ${Math.max(1, Math.round(seconds / 60))} menit.`}
      </p>

      <div className="grid w-full grid-cols-3 gap-3">
        <div className="rounded-2xl bg-amber-50 p-3"><Zap className="mx-auto h-6 w-6 text-amber-500" /><p className="mt-1 text-2xl font-black">{outcome.queued ? "~" : "+"}{xp}</p><p className="text-xs font-bold text-muted">XP</p></div>
        <div className="rounded-2xl bg-brand-soft p-3"><CheckCircle2 className="mx-auto h-6 w-6 text-brand" /><p className="mt-1 text-2xl font-black">{pct}%</p><p className="text-xs font-bold text-muted">Akurasi</p></div>
        <div className="rounded-2xl bg-sakura-soft p-3"><Heart className="mx-auto h-6 w-6 fill-current text-sakura" /><p className="mt-1 text-2xl font-black">{r?.hearts ?? "-"}{r ? `/${MAX_HEARTS}` : ""}</p><p className="text-xs font-bold text-muted">Hati</p></div>
      </div>

      {outcome.queued && (
        <div className="flex w-full items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-left text-sm">
          <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p><b>Disimpan offline.</b> Hasil akan dikirim otomatis saat Anda online. XP di atas hanya perkiraan; angka resmi dihitung server saat sinkronisasi.</p>
        </div>
      )}
      {r?.first_completion === false && r.passed && <p className="text-sm text-muted">Pelajaran ini sudah pernah selesai, jadi XP yang diberikan 25%.</p>}
      {r?.heart_refilled && <p className="rounded-xl bg-sakura-soft px-3 py-2 text-sm font-bold text-sakura">❤️ +1 hati dipulihkan berkat latihan Anda!</p>}
      {!!r?.streak && <p className="inline-flex items-center gap-1.5 font-extrabold text-orange-600"><Flame className="h-5 w-5" /> Streak {r.streak} hari</p>}

      {!!r?.achievements?.length && (
        <div className="w-full space-y-2">
          {r.achievements.map((a) => (
            <div key={a.code} className="anim-slide flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-left">
              <Trophy className="h-7 w-7 text-amber-500" />
              <div><p className="text-xs font-bold text-amber-700">Pencapaian baru!</p><p className="font-extrabold">{a.title} <span className="text-sm text-amber-700">+{a.xp} XP</span></p></div>
            </div>
          ))}
        </div>
      )}
      {!!r?.challenges?.length && r.challenges.map((c) => (
        <p key={c.code} className="w-full rounded-2xl bg-brand-soft p-3 text-sm font-bold text-brand-dark">🎯 Tantangan harian selesai: {c.title} (+{c.xp} XP)</p>
      ))}

      <div className="flex w-full flex-col gap-2">
        {!failed && onNext && <Button size="lg" onClick={onNext}>Pelajaran berikutnya</Button>}
        {failed && <Button size="lg" onClick={() => router.push("/practice")}><RotateCcw className="h-5 w-5" /> Latihan untuk pulihkan hati</Button>}
        <Button size="lg" variant="outline" onClick={onExit}>Kembali</Button>
      </div>
    </div>
  );
}

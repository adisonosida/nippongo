"use client";
import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { haptic } from "@/lib/haptic";
import type { ExerciseOption } from "@/types/db";
import type { ArrangeAnswer, ChoiceAnswer, MatchAnswer, TypingAnswer } from "@/lib/exercise/check";

type Common = { disabled: boolean; correctOptionIds?: Set<string>; revealed: boolean };

/* ---------------------------------------------------------------- pilihan */
export function ChoiceInput({ options, value, onChange, disabled, revealed, correctOptionIds }: Common & {
  options: ExerciseOption[]; value: ChoiceAnswer | null; onChange: (a: ChoiceAnswer) => void;
}) {
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (disabled || (e.target as HTMLElement)?.tagName === "INPUT") return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) onChange({ option_id: options[n - 1].id });
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [options, onChange, disabled]);

  const long = options.some((o) => o.label.length > 14);
  return (
    <div role="radiogroup" className={cn("grid gap-3", long ? "grid-cols-1" : "grid-cols-1 min-[360px]:grid-cols-2")}>
      {options.map((o, i) => {
        const selected = value?.option_id === o.id;
        const isRight = revealed && correctOptionIds?.has(o.id);
        const isWrong = revealed && selected && !correctOptionIds?.has(o.id);
        return (
          <button
            key={o.id}
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => { haptic("tap"); onChange({ option_id: o.id }); }}
            className={cn(
              "press jp flex min-h-14 min-w-0 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold shadow-[0_3px_0_#e5e7eb]",
              selected && !revealed && "border-brand bg-brand-soft shadow-[0_3px_0_#38a169]",
              !selected && !isRight && "border-line bg-white hover:bg-slate-50",
              isRight && "border-brand bg-brand-soft shadow-[0_3px_0_#38a169]",
              isWrong && "anim-shake border-sakura bg-sakura-soft shadow-[0_3px_0_#e85d5d]",
            )}
          >
            <span className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-white text-xs font-extrabold text-muted sm:flex">{i + 1}</span>
            <span className="min-w-0 break-words">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- ketik */
export function TypingInput({ value, onChange, disabled, onSubmit, placeholder }: Pick<Common, "disabled"> & {
  value: TypingAnswer | null; onChange: (a: TypingAnswer) => void; onSubmit: () => void; placeholder?: string;
}) {
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div>
      <input
        ref={ref}
        lang="ja"
        value={value?.text ?? ""}
        disabled={disabled}
        onChange={(e) => onChange({ text: e.target.value })}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) onSubmit(); }}
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        aria-label="Jawaban Anda"
        placeholder={placeholder ?? "Ketik jawaban…"}
        className="jp h-14 w-full min-w-0 rounded-2xl border-2 border-line bg-white px-4 text-xl font-bold transition-colors focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 disabled:bg-slate-100"
      />
      <p className="mt-2 text-xs text-muted">Gunakan keyboard Jepang (IME) atau ketik romaji sesuai soal. Spasi dan tanda baca diabaikan.</p>
    </div>
  );
}

/* ----------------------------------------------------------------- susun */
export function ArrangeInput({ options, onChange, disabled }: Pick<Common, "disabled"> & {
  options: ExerciseOption[]; value?: ArrangeAnswer | null; onChange: (a: ArrangeAnswer) => void;
}) {
  // chosen = daftar id opsi terpilih berurutan
  const [chosen, setChosen] = React.useState<string[]>([]);
  const byId = React.useMemo(() => new Map(options.map((o) => [o.id, o])), [options]);

  const update = (next: string[]) => {
    setChosen(next);
    onChange({ tokens: next.map((id) => byId.get(id)!.label) });
  };
  const remaining = options.filter((o) => !chosen.includes(o.id));

  return (
    <div className="space-y-4">
      <div aria-label="Jawaban Anda" className="jp flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-white p-3">
        {chosen.length === 0 && <span className="text-sm text-muted">Ketuk kata di bawah untuk menyusun kalimat…</span>}
        {chosen.map((id) => (
          <button key={id} disabled={disabled} onClick={() => { haptic("tap"); update(chosen.filter((x) => x !== id)); }}
            className="press min-h-11 rounded-xl border-2 border-brand bg-brand-soft px-3 py-2 text-lg font-bold" aria-label={`Hapus ${byId.get(id)!.label}`}>
            {byId.get(id)!.label}
          </button>
        ))}
      </div>
      <div className="jp flex flex-wrap gap-2">
        {remaining.map((o) => (
          <button key={o.id} disabled={disabled} onClick={() => { haptic("tap"); update([...chosen, o.id]); }}
            className="press min-h-11 rounded-xl border-2 border-line bg-white px-3 py-2 text-lg font-bold shadow-[0_3px_0_#e5e7eb]">
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- pasangkan */
export function MatchInput({ options, value, onChange, disabled, revealed }: Pick<Common, "disabled" | "revealed"> & {
  options: ExerciseOption[]; value: MatchAnswer | null; onChange: (a: MatchAnswer) => void;
}) {
  const left = options.filter((o) => o.side === "left");
  const right = options.filter((o) => o.side === "right");
  const pairs = value?.pairs ?? [];
  const [selL, setSelL] = React.useState<string | null>(null);

  const pairOfLeft = (id: string) => pairs.find((p) => p[0] === id);
  const pairOfRight = (id: string) => pairs.find((p) => p[1] === id);
  const colorOf = (idx: number) => ["bg-emerald-100 border-emerald-500", "bg-sky-100 border-sky-500", "bg-amber-100 border-amber-500", "bg-violet-100 border-violet-500", "bg-rose-100 border-rose-500", "bg-teal-100 border-teal-500"][idx % 6];
  const idxOfLeft = (id: string) => left.findIndex((l) => l.id === id);

  const tapLeft = (id: string) => {
    if (disabled) return;
    haptic("tap");
    if (pairOfLeft(id)) { onChange({ pairs: pairs.filter((p) => p[0] !== id) }); setSelL(null); return; }
    setSelL(id);
  };
  const tapRight = (id: string) => {
    if (disabled) return;
    haptic("tap");
    const existing = pairOfRight(id);
    if (existing) { onChange({ pairs: pairs.filter((p) => p[1] !== id) }); return; }
    if (!selL) return;
    onChange({ pairs: [...pairs, [selL, id]] });
    setSelL(null);
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {left.map((o) => {
            const p = pairOfLeft(o.id);
            return (
              <button key={o.id} disabled={disabled} onClick={() => tapLeft(o.id)} aria-pressed={selL === o.id || !!p}
                className={cn("press jp min-h-12 w-full break-words rounded-xl border-2 px-3 py-2 text-base font-bold", p ? colorOf(idxOfLeft(o.id)) : selL === o.id ? "border-brand bg-brand-soft" : "border-line bg-white")}>
                {o.label}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {right.map((o) => {
            const p = pairOfRight(o.id);
            return (
              <button key={o.id} disabled={disabled} onClick={() => tapRight(o.id)} aria-pressed={!!p}
                className={cn("press jp min-h-12 w-full break-words rounded-xl border-2 px-3 py-2 text-base font-bold", p ? colorOf(idxOfLeft(p[0])) : "border-line bg-white")}>
                {o.label}
              </button>
            );
          })}
        </div>
      </div>
      {!revealed && <p className="mt-3 text-xs text-muted">Ketuk satu item di kiri, lalu pasangannya di kanan. Ketuk lagi untuk membatalkan.</p>}
    </div>
  );
}

"use client";
import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { LessonCard } from "@/types/content";
import { Button } from "@/components/ui/button";
import { SpeakButton } from "@/components/shared/speak-button";
import { Progress } from "@/components/ui/misc";

function CardView({ c, showRomaji }: { c: LessonCard; showRomaji: boolean }) {
  switch (c.type) {
    case "char":
      return (
        <div className="text-center">
          <p className="jp text-7xl font-black text-navy min-[400px]:text-8xl sm:text-9xl">{c.jp}</p>
          {showRomaji && <p className="mt-3 text-3xl font-extrabold text-brand-dark">{c.romaji}</p>}
          {c.note && <p className="mt-2 text-sm text-muted">{c.note}</p>}
          <div className="mt-4"><SpeakButton text={c.jp} className="mx-auto h-11 w-11" /></div>
        </div>
      );
    case "word":
      return (
        <div className="text-center">
          <p className="jp text-5xl font-black sm:text-6xl">{c.jp}</p>
          {c.reading !== c.jp && <p className="jp mt-1 text-xl text-muted">{c.reading}</p>}
          {showRomaji && <p className="mt-1 text-lg font-bold text-brand-dark">{c.romaji}</p>}
          <p className="mt-3 text-2xl font-extrabold">{c.meaning}</p>
          <div className="mt-3"><SpeakButton text={c.reading || c.jp} className="mx-auto" /></div>
          <div className="mt-4 rounded-2xl bg-cream p-3 text-left">
            <p className="jp text-lg font-bold">{c.example_jp}</p>
            <p className="text-sm text-muted">{c.example_id}</p>
          </div>
        </div>
      );
    case "kanji":
      return (
        <div className="text-center">
          <p className="jp text-7xl font-black min-[400px]:text-8xl">{c.jp}</p>
          <p className="mt-2 text-2xl font-extrabold">{c.meaning}</p>
          <dl className="mx-auto mt-3 grid max-w-xs grid-cols-2 gap-2 text-left text-sm">
            <div className="rounded-xl bg-cream p-2"><dt className="text-xs font-bold text-muted">On&apos;yomi</dt><dd className="jp font-bold">{c.onyomi || "—"}</dd></div>
            <div className="rounded-xl bg-cream p-2"><dt className="text-xs font-bold text-muted">Kun&apos;yomi</dt><dd className="jp font-bold">{c.kunyomi || "—"}</dd></div>
            <div className="rounded-xl bg-cream p-2"><dt className="text-xs font-bold text-muted">Jumlah goresan</dt><dd className="font-bold">{c.strokes}</dd></div>
            <div className="rounded-xl bg-cream p-2"><dt className="text-xs font-bold text-muted">Contoh</dt><dd className="jp font-bold">{c.word} ({c.word_reading})</dd></div>
          </dl>
          <p className="mt-2 text-sm text-muted">{c.word}: {c.word_meaning}</p>
        </div>
      );
    case "grammar":
      return (
        <div>
          <h3 className="text-xl font-black">{c.title}</h3>
          <p className="jp mt-2 rounded-xl bg-brand-soft px-3 py-2 font-bold text-brand-dark">{c.pattern}</p>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{c.explanation}</p>
          <ul className="mt-3 space-y-2">
            {c.examples.map((e, i) => (
              <li key={i} className="rounded-xl bg-cream p-3">
                <p className="jp flex items-center gap-2 font-bold">{e.jp}<SpeakButton text={e.jp} className="h-7 w-7" /></p>
                <p className="text-sm text-muted">{e.id}</p>
              </li>
            ))}
          </ul>
        </div>
      );
    default:
      return (
        <div>
          <h3 className="text-xl font-black">{c.title}</h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{c.body}</p>
        </div>
      );
  }
}

/** Kartu materi yang ditampilkan sebelum latihan soal. */
export function LessonCards({ cards, showRomaji, onDone }: { cards: LessonCard[]; showRomaji: boolean; onDone: () => void }) {
  const [i, setI] = React.useState(0);
  const last = i === cards.length - 1;
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
      <Progress value={((i + 1) / cards.length) * 100} className="h-2" label="Kartu materi" />
      <p className="mt-2 text-center text-xs font-bold text-muted">Materi {i + 1} / {cards.length}</p>
      <div key={i} className="anim-slide my-4 flex flex-1 items-center justify-center rounded-3xl border border-line bg-white p-5 shadow-soft">
        <div className="w-full"><CardView c={cards[i]} showRomaji={showRomaji} /></div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} aria-label="Sebelumnya"><ChevronLeft className="h-5 w-5" /></Button>
        {last
          ? <Button className="flex-1" onClick={onDone}>Mulai latihan</Button>
          : <Button className="flex-1" onClick={() => setI((x) => x + 1)}>Berikutnya <ChevronRight className="h-5 w-5" /></Button>}
      </div>
      {!last && <button onClick={onDone} className="press-flat mx-auto mt-3 min-h-11 rounded-xl px-4 text-sm font-bold text-muted underline hover:bg-slate-100">Lewati materi</button>}
    </div>
  );
}

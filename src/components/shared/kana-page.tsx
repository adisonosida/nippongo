"use client";
import * as React from "react";
import { PageHeader, Tabs, Badge } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SpeakButton } from "@/components/shared/speak-button";
import { TracePad } from "@/components/shared/trace-pad";
import { HIRAGANA_GROUPS, KATAKANA_GROUPS, KATAKANA_EXTRA_GROUP, flattenKana, type KanaChar, type KanaGroup, type KanaKind } from "@/lib/japanese/kana";
import { VOCABULARY } from "@/data/vocabulary";
import { cn } from "@/lib/utils/cn";

type Script = "hiragana" | "katakana";
type View = "tabel" | "baca" | "tulis" | "serapan";

const KIND_TABS: { value: KanaKind | "all"; label: string }[] = [
  { value: "basic", label: "Dasar (46)" },
  { value: "dakuten", label: "Dakuten" },
  { value: "handakuten", label: "Handakuten" },
  { value: "youon", label: "Youon" },
];

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

function makeQuestion(chars: KanaChar[]) {
  const c = chars[Math.floor(Math.random() * chars.length)];
  const wrongPool = [...new Set(chars.filter((x) => x.romaji !== c.romaji).map((x) => x.romaji))];
  return { c, opts: shuffle([c.romaji, ...shuffle(wrongPool).slice(0, 3)]) };
}

function ReadQuiz({ chars }: { chars: KanaChar[] }) {
  const [q, setQ] = React.useState(() => makeQuestion(chars));
  const [picked, setPicked] = React.useState<string | null>(null);
  const [score, setScore] = React.useState({ ok: 0, total: 0, streak: 0 });
  const nextQ = () => { setQ(makeQuestion(chars)); setPicked(null); };
  const answered = picked !== null;

  return (
    <Card className="mx-auto max-w-md text-center">
      <p className="text-sm font-bold text-muted">Pilih cara baca yang benar</p>
      <p className="jp my-4 text-8xl font-black">{q.c.kana}</p>
      <div className="grid grid-cols-2 gap-3">
        {q.opts.map((o) => {
          const right = o === q.c.romaji;
          return (
            <button key={o} disabled={answered} onClick={() => { setPicked(o); setScore((s) => ({ ok: s.ok + (right ? 1 : 0), total: s.total + 1, streak: right ? s.streak + 1 : 0 })); }}
              className={cn("rounded-2xl border-2 py-3 text-xl font-extrabold shadow-[0_3px_0_#e5e7eb]",
                !answered && "border-line bg-white hover:bg-slate-50",
                answered && right && "border-brand bg-brand-soft",
                answered && !right && o === picked && "anim-shake border-sakura bg-sakura-soft",
                answered && !right && o !== picked && "border-line bg-white opacity-60")}>{o}</button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between text-sm font-bold">
        <span>Skor: {score.ok}/{score.total}</span><span>Beruntun: {score.streak}</span>
      </div>
      {answered && <Button className="mt-3 w-full" onClick={nextQ}>Berikutnya</Button>}
      <p className="mt-3 text-xs text-muted">Latihan cepat lokal (tanpa XP). XP didapat dari pelajaran di Jalur Belajar.</p>
    </Card>
  );
}

export function KanaPage({ script }: { script: Script }) {
  const isKata = script === "katakana";
  const groups: KanaGroup[] = React.useMemo(() => (isKata ? [...KATAKANA_GROUPS, KATAKANA_EXTRA_GROUP] : HIRAGANA_GROUPS), [isKata]);
  const [view, setView] = React.useState<View>("tabel");
  const [kind, setKind] = React.useState<KanaKind | "all">("basic");
  const [sel, setSel] = React.useState<KanaChar | null>(null);
  const [writeChar, setWriteChar] = React.useState<KanaChar | null>(null);

  const all = React.useMemo(() => flattenKana(groups, script), [groups, script]);
  const shown = groups.filter((g) => (kind === "all" ? true : g.kind === kind));
  const quizPool = all.filter((c) => c.kind !== "extra");
  const loanwords = React.useMemo(() => VOCABULARY.filter((v) => /^[\u30A0-\u30FF\u30FC]+$/.test(v.hiragana)), []);

  const items: { value: View; label: string }[] = [
    { value: "tabel", label: "Tabel" }, { value: "baca", label: "Latihan membaca" }, { value: "tulis", label: "Latihan menulis" },
    ...(isKata ? [{ value: "serapan" as View, label: "Kata serapan" }] : []),
  ];

  return (
    <div className="space-y-4">
      <PageHeader title={isKata ? "Katakana カタカナ" : "Hiragana ひらがな"}
        subtitle={isKata ? "Untuk kata serapan dari bahasa asing dan nama asing." : "Huruf dasar untuk kata asli Jepang. Ketuk huruf untuk detail."} />
      <Tabs value={view} onChange={setView} items={items} />

      {view === "tabel" && (
        <>
          <Tabs value={kind} onChange={setKind} items={[...KIND_TABS, ...(isKata ? [{ value: "extra" as KanaKind, label: "Tambahan" }] : [])]} />
          <div className="space-y-4">
            {shown.map((g) => (
              <Card key={g.id}>
                <h2 className="mb-3 text-sm font-extrabold text-muted">{g.title}</h2>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-5 md:grid-cols-6">
                  {g.items.map(([k, r]) => {
                    const c = all.find((x) => x.kana === k)!;
                    return (
                      <button key={k} onClick={() => setSel(c)} className="rounded-xl border-2 border-line bg-white py-2 text-center shadow-[0_3px_0_#e5e7eb] transition-colors hover:border-brand active:translate-y-[2px] active:shadow-none" aria-label={`${k}, dibaca ${r}`}>
                        <span className="jp block text-2xl font-black sm:text-3xl">{k}</span>
                        <span className="block text-xs font-bold text-brand-dark">{r}</span>
                      </button>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {view === "baca" && <ReadQuiz chars={quizPool} />}

      {view === "tulis" && (
        <div className="grid gap-4 lg:grid-cols-[1fr,320px]">
          <Card>
            <p className="mb-3 text-sm text-muted">Pilih huruf untuk berlatih menulis.</p>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
              {all.filter((c) => c.kind === "basic" || c.kind === "extra").map((c) => (
                <button key={c.kana} onClick={() => setWriteChar(c)} className={cn("jp rounded-xl border-2 py-2 text-2xl font-black", writeChar?.kana === c.kana ? "border-brand bg-brand-soft" : "border-line bg-white")}>{c.kana}</button>
              ))}
            </div>
          </Card>
          <Card>
            {writeChar ? (
              <div className="text-center"><p className="mb-2 text-sm font-bold">Tulis: <span className="jp text-2xl">{writeChar.kana}</span> ({writeChar.romaji})</p><TracePad char={writeChar.kana} /></div>
            ) : <p className="py-10 text-center text-sm text-muted">Belum ada huruf dipilih.</p>}
          </Card>
        </div>
      )}

      {view === "serapan" && (
        <div>
          <p className="mb-3 text-sm text-muted">{loanwords.length} kata serapan dari daftar kosakata N5. Ditulis dengan katakana.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {loanwords.map((v) => (
              <Card key={`${v.category}-${v.hiragana}`} className="flex items-center gap-3 !p-3">
                <div className="min-w-0 flex-1"><p className="jp text-xl font-black">{v.hiragana}</p><p className="text-xs font-bold text-brand-dark">{v.romaji}</p><p className="text-sm">{v.meaning}</p></div>
                <SpeakButton text={v.hiragana} />
              </Card>
            ))}
          </div>
        </div>
      )}

      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        {sel && (
          <DialogContent title={`${sel.kana} — ${sel.romaji}`} description={isKata ? "Katakana" : "Hiragana"}>
            <div className="text-center">
              <p className="jp text-9xl font-black">{sel.kana}</p>
              <p className="mt-1 text-3xl font-extrabold text-brand-dark">{sel.romaji}</p>
              {sel.alt.length > 0 && <p className="mt-1 text-sm text-muted">Ejaan lain: {sel.alt.join(", ")}</p>}
              <div className="mt-3 flex justify-center gap-2"><SpeakButton text={sel.kana} className="h-11 w-11" /><Badge tone="gray">{sel.kind}</Badge></div>
              <div className="mt-5"><TracePad char={sel.kana} size={240} /></div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}

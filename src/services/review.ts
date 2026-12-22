import { getSupabase } from "@/lib/supabase/client";
import { getKanji, getVocabulary } from "@/services/content";
import { metaGet, metaSet } from "@/lib/offline/user-store";
import type { Kanji, SrsRow, Vocabulary } from "@/types/db";

export interface ReviewCard {
  key: string;
  item_type: "vocabulary" | "kanji";
  item_id: string;
  /** teks pertanyaan */
  front: string;
  frontSub?: string;
  /** teks jawaban */
  back: string;
  speak: string;
  options: { id: string; label: string }[];
  direction: "jp2id" | "id2jp";
}

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

interface Item { id: string; type: "vocabulary" | "kanji"; jp: string; sub: string; meaning: string; speak: string }

export async function loadDue(uid: string, limit = 20): Promise<{ rows: SrsRow[]; total: number; stale: boolean }> {
  try {
    const sb = getSupabase();
    const nowIso = new Date().toISOString();
    const { data, error, count } = await sb.from("spaced_repetition").select("*", { count: "exact" })
      .eq("user_id", uid).lte("next_review_at", nowIso).order("next_review_at").limit(limit);
    if (error) throw error;
    const rows = (data ?? []) as SrsRow[];
    void metaSet(uid, "due", { rows, total: count ?? rows.length });
    return { rows, total: count ?? rows.length, stale: false };
  } catch (e) {
    const c = await metaGet<{ rows: SrsRow[]; total: number }>(uid, "due");
    if (c) return { ...c, stale: true };
    throw e;
  }
}

export async function buildCards(rows: SrsRow[]): Promise<ReviewCard[]> {
  const [vocab, kanji] = await Promise.all([getVocabulary(), getKanji()]);
  const items = new Map<string, Item>();
  const pools: Item[] = [];
  for (const v of vocab as Vocabulary[]) { const it: Item = { id: v.id, type: "vocabulary", jp: v.kanji || v.hiragana, sub: v.kanji ? v.hiragana : "", meaning: v.meaning, speak: v.hiragana }; items.set(`vocabulary:${v.id}`, it); pools.push(it); }
  for (const k of kanji as Kanji[]) { const it: Item = { id: k.id, type: "kanji", jp: k.character, sub: [k.onyomi, k.kunyomi].filter(Boolean).join(" / "), meaning: k.meaning, speak: k.example_reading || k.character }; items.set(`kanji:${k.id}`, it); pools.push(it); }

  const cards: ReviewCard[] = [];
  for (const r of rows) {
    const it = items.get(`${r.item_type}:${r.item_id}`);
    if (!it) continue;
    const samePool = pools.filter((p) => p.type === it.type && p.id !== it.id && p.meaning !== it.meaning && p.jp !== it.jp);
    const wrong: Item[] = [];
    for (const p of shuffle(samePool)) { if (!wrong.some((w) => w.meaning === p.meaning)) wrong.push(p); if (wrong.length === 3) break; }
    if (wrong.length < 1) continue;
    const direction: "jp2id" | "id2jp" = Math.random() < 0.65 ? "jp2id" : "id2jp";
    const opts = shuffle([it, ...wrong]).map((o) => ({ id: o.id, label: direction === "jp2id" ? o.meaning : o.jp }));
    cards.push({
      key: `${r.item_type}:${r.item_id}`, item_type: r.item_type, item_id: r.item_id,
      front: direction === "jp2id" ? it.jp : it.meaning, frontSub: direction === "jp2id" ? it.sub : undefined,
      back: direction === "jp2id" ? it.meaning : it.jp, speak: it.speak, options: opts, direction,
    });
  }
  return cards;
}

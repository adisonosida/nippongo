"use client";
import { CrudManager, type FieldDef } from "@/components/admin/crud-manager";
import { Badge } from "@/components/ui/misc";
import { VOCAB_CATEGORIES } from "@/data/vocabulary";
import { toRomaji } from "@/lib/japanese/kana";

const cats = VOCAB_CATEGORIES.map((c) => ({ value: c.id, label: c.title }));
const levels = ["N5", "N4", "N3", "N2", "N1"].map((v) => ({ value: v, label: v }));

const fields: FieldDef[] = [
  { name: "kanji", label: "Kanji (opsional)", type: "text", nullable: true, maxLength: 60 },
  { name: "hiragana", label: "Hiragana / Katakana", type: "text", required: true, maxLength: 60 },
  { name: "romaji", label: "Romaji", type: "text", maxLength: 100, hint: "Kosongkan agar dibuat otomatis dari hiragana." },
  { name: "meaning", label: "Arti (Indonesia)", type: "text", required: true, maxLength: 200 },
  { name: "category", label: "Kategori", type: "select", required: true, defaultValue: "daily", options: cats },
  { name: "jlpt_level", label: "Level JLPT", type: "select", required: true, defaultValue: "N5", options: levels },
  { name: "example_jp", label: "Contoh kalimat (Jepang)", type: "text", full: true },
  { name: "example_id", label: "Terjemahan contoh", type: "text", full: true },
];

export default function AdminVocabulary() {
  return (
    <CrudManager table="vocabulary" title="Kosakata" singular="Kosakata" subtitle="Daftar kata. Perubahan langsung terlihat oleh pengguna."
      fields={fields} searchColumns={["hiragana", "kanji", "meaning", "romaji"]} orderBy={[{ column: "category" }, { column: "hiragana" }]}
      filters={[{ name: "cat", label: "Kategori", column: "category", options: cats }, { name: "lvl", label: "Level", column: "jlpt_level", options: levels }]}
      beforeSave={(p) => ({ ...p, romaji: String(p.romaji ?? "").trim() || toRomaji(String(p.hiragana)) })}
      columns={[
        { key: "kanji", label: "Kata", render: (r) => <span className="jp text-lg font-black">{String(r.kanji || r.hiragana)}</span> },
        { key: "hiragana", label: "Bacaan", render: (r) => <span className="jp">{String(r.hiragana)}</span> },
        { key: "meaning", label: "Arti" },
        { key: "category", label: "Kategori", render: (r) => <Badge>{cats.find((c) => c.value === r.category)?.label ?? String(r.category)}</Badge> },
        { key: "jlpt_level", label: "Level", render: (r) => <Badge tone="green">{String(r.jlpt_level)}</Badge> },
      ]} />
  );
}

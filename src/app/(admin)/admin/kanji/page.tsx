"use client";
import { CrudManager, type FieldDef } from "@/components/admin/crud-manager";
import { Badge } from "@/components/ui/misc";

const levels = ["N5", "N4", "N3", "N2", "N1"].map((v) => ({ value: v, label: v }));
const fields: FieldDef[] = [
  { name: "character", label: "Kanji", type: "text", required: true, maxLength: 1, hint: "Tepat 1 karakter." },
  { name: "meaning", label: "Arti", type: "text", required: true, maxLength: 200 },
  { name: "onyomi", label: "On'yomi", type: "text" },
  { name: "kunyomi", label: "Kun'yomi", type: "text" },
  { name: "stroke_count", label: "Jumlah goresan", type: "number", required: true, min: 1, max: 40, defaultValue: 1 },
  { name: "jlpt_level", label: "Level JLPT", type: "select", required: true, defaultValue: "N5", options: levels },
  { name: "example_word", label: "Contoh kata", type: "text" },
  { name: "example_reading", label: "Bacaan contoh kata", type: "text" },
  { name: "example_meaning", label: "Arti contoh kata", type: "text" },
  { name: "example_sentence", label: "Contoh kalimat", type: "text", full: true },
  { name: "example_sentence_id", label: "Terjemahan kalimat", type: "text", full: true },
];

export default function AdminKanji() {
  return (
    <CrudManager table="kanji" title="Kanji" singular="Kanji" subtitle="Kanji beserta bacaan, goresan, dan contoh."
      fields={fields} searchColumns={["character", "meaning", "onyomi", "kunyomi"]} orderBy={[{ column: "stroke_count" }, { column: "character" }]}
      filters={[{ name: "lvl", label: "Level", column: "jlpt_level", options: levels }]}
      columns={[
        { key: "character", label: "Kanji", render: (r) => <span className="jp text-2xl font-black">{String(r.character)}</span> },
        { key: "meaning", label: "Arti" },
        { key: "onyomi", label: "On", render: (r) => <span className="jp">{String(r.onyomi || "—")}</span> },
        { key: "kunyomi", label: "Kun", render: (r) => <span className="jp">{String(r.kunyomi || "—")}</span> },
        { key: "stroke_count", label: "Goresan" },
        { key: "jlpt_level", label: "Level", render: (r) => <Badge tone="green">{String(r.jlpt_level)}</Badge> },
      ]} />
  );
}

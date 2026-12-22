"use client";
import { CrudManager, type FieldDef } from "@/components/admin/crud-manager";
import { Badge } from "@/components/ui/misc";

const levels = ["N5", "N4", "N3", "N2", "N1"].map((v) => ({ value: v, label: v }));
const fields: FieldDef[] = [
  { name: "title", label: "Judul", type: "text", required: true, maxLength: 160 },
  { name: "slug", label: "Slug", type: "text", required: true, pattern: /^[a-z0-9-]{2,60}$/, patternMessage: "2–60 karakter: huruf kecil, angka, tanda minus." },
  { name: "pattern", label: "Rumus / pola", type: "text", full: true },
  { name: "jlpt_level", label: "Level JLPT", type: "select", required: true, defaultValue: "N5", options: levels },
  { name: "sort_order", label: "Urutan", type: "number", min: 0, max: 9999, defaultValue: 0 },
  { name: "explanation", label: "Penjelasan", type: "textarea" },
  { name: "notes", label: "Catatan", type: "textarea" },
  { name: "examples", label: "Contoh (JSON)", type: "json", defaultValue: [], hint: 'Array: [{"jp":"私は学生です。","id":"Saya mahasiswa.","tokens":["私は","学生","です"]}]' },
];

export default function AdminGrammar() {
  return (
    <CrudManager table="grammar" title="Tata Bahasa" singular="Pola" subtitle="Pola tata bahasa beserta penjelasan dan contoh."
      fields={fields} searchColumns={["title", "slug", "pattern"]} orderBy={[{ column: "sort_order" }]}
      filters={[{ name: "lvl", label: "Level", column: "jlpt_level", options: levels }]}
      beforeSave={(p) => { if (!Array.isArray(p.examples)) throw new Error("Contoh harus berupa array JSON."); return p; }}
      columns={[
        { key: "sort_order", label: "#" },
        { key: "title", label: "Judul", render: (r) => <span className="font-bold">{String(r.title)}</span> },
        { key: "pattern", label: "Pola", render: (r) => <span className="jp">{String(r.pattern)}</span> },
        { key: "jlpt_level", label: "Level", render: (r) => <Badge tone="green">{String(r.jlpt_level)}</Badge> },
        { key: "examples", label: "Contoh", render: (r) => Array.isArray(r.examples) ? (r.examples as unknown[]).length : 0 },
      ]} />
  );
}

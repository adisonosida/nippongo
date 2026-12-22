"use client";
import { CrudManager, PublishedBadge, type FieldDef } from "@/components/admin/crud-manager";

const unitFrom = { table: "units", label: "title", orderBy: "sort_order" };

const fields: FieldDef[] = [
  { name: "unit_id", label: "Unit", type: "select", required: true, optionsFrom: unitFrom },
  { name: "title", label: "Judul", type: "text", required: true, maxLength: 160 },
  { name: "xp_reward", label: "Hadiah XP", type: "number", min: 0, max: 200, defaultValue: 20, hint: "Maks. 200. Dihitung ulang oleh server." },
  { name: "sort_order", label: "Urutan", type: "number", min: 0, max: 9999, defaultValue: 0 },
  { name: "description", label: "Deskripsi", type: "textarea" },
  {
    name: "content", label: "Kartu materi (JSON)", type: "json", defaultValue: [],
    hint: 'Array kartu, mis. [{"type":"char","jp":"あ","romaji":"a"}] atau {"type":"text","title":"..","body":".."}. Jenis: char, word, grammar, kanji, text.',
  },
  { name: "is_published", label: "Terbitkan", type: "checkbox", defaultValue: false },
];

export default function AdminLessons() {
  return (
    <CrudManager table="lessons" title="Pelajaran" singular="Pelajaran" subtitle="Pelajaran terdiri dari kartu materi dan soal latihan (kelola soal di menu Latihan Soal)."
      fields={fields} searchColumns={["title"]} orderBy={[{ column: "unit_id" }, { column: "sort_order" }]}
      filters={[{ name: "unit", label: "Unit", column: "unit_id", optionsFrom: unitFrom }]}
      beforeSave={(p) => {
        if (!Array.isArray(p.content)) throw new Error("Kartu materi harus berupa array JSON.");
        return p;
      }}
      columns={[
        { key: "title", label: "Judul", render: (r) => <span className="font-bold">{String(r.title)}</span> },
        { key: "unit_id", label: "Unit", render: (r, c) => c.lookups.unit_id?.[String(r.unit_id)] ?? "—" },
        { key: "xp_reward", label: "XP" }, { key: "sort_order", label: "Urutan" },
        { key: "is_published", label: "Status", render: (r) => <PublishedBadge on={r.is_published} /> },
      ]}
      deleteWarning="Menghapus pelajaran juga menghapus soal dan progres pengguna pada pelajaran ini." />
  );
}

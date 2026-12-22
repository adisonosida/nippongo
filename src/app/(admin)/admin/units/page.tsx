"use client";
import { CrudManager, PublishedBadge, type FieldDef } from "@/components/admin/crud-manager";
import { Badge } from "@/components/ui/misc";
import { UNIT_KIND_LABEL } from "@/lib/path";

const kinds = Object.entries(UNIT_KIND_LABEL).map(([value, label]) => ({ value, label }));
const courseFrom = { table: "courses", label: "title", orderBy: "sort_order" };

const fields: FieldDef[] = [
  { name: "course_id", label: "Kursus", type: "select", required: true, optionsFrom: courseFrom },
  { name: "title", label: "Judul", type: "text", required: true, maxLength: 120 },
  { name: "kind", label: "Jenis", type: "select", required: true, defaultValue: "mixed", options: kinds },
  { name: "sort_order", label: "Urutan", type: "number", min: 0, max: 9999, defaultValue: 0 },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "is_published", label: "Terbitkan", type: "checkbox", defaultValue: false },
];

export default function AdminUnits() {
  return (
    <CrudManager table="units" title="Unit" singular="Unit" subtitle="Kelompok pelajaran dalam sebuah kursus."
      fields={fields} searchColumns={["title"]} orderBy={[{ column: "course_id" }, { column: "sort_order" }]}
      filters={[{ name: "course", label: "Kursus", column: "course_id", optionsFrom: courseFrom }]}
      columns={[
        { key: "title", label: "Judul", render: (r) => <span className="font-bold">{String(r.title)}</span> },
        { key: "course_id", label: "Kursus", render: (r, c) => c.lookups.course_id?.[String(r.course_id)] ?? "—" },
        { key: "kind", label: "Jenis", render: (r) => <Badge>{UNIT_KIND_LABEL[String(r.kind)] ?? String(r.kind)}</Badge> },
        { key: "sort_order", label: "Urutan" },
        { key: "is_published", label: "Status", render: (r) => <PublishedBadge on={r.is_published} /> },
      ]}
      deleteWarning="Menghapus unit juga menghapus pelajaran, soal, dan progres di dalamnya." />
  );
}

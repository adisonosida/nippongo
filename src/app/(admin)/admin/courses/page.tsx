"use client";
import { CrudManager, PublishedBadge, type FieldDef } from "@/components/admin/crud-manager";
import { Badge } from "@/components/ui/misc";

const fields: FieldDef[] = [
  { name: "title", label: "Judul", type: "text", required: true, maxLength: 120 },
  { name: "slug", label: "Slug", type: "text", required: true, pattern: /^[a-z0-9-]{2,40}$/, patternMessage: "2–40 karakter: huruf kecil, angka, tanda minus.", hint: "Unik, mis. n5" },
  { name: "jlpt_level", label: "Level JLPT", type: "select", required: true, defaultValue: "N5", options: ["N5", "N4", "N3", "N2", "N1"].map((v) => ({ value: v, label: v })) },
  { name: "sort_order", label: "Urutan", type: "number", min: 0, max: 9999, defaultValue: 0 },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "is_published", label: "Terbitkan", type: "checkbox", defaultValue: false },
];

export default function AdminCourses() {
  return (
    <CrudManager table="courses" title="Kursus" singular="Kursus" subtitle="Kursus per level JLPT. Level yang belum diterbitkan tampil sebagai “belum dirilis”."
      fields={fields} searchColumns={["title", "slug"]} orderBy={[{ column: "sort_order" }]}
      columns={[
        { key: "title", label: "Judul", render: (r) => <span className="font-bold">{String(r.title)}</span> },
        { key: "jlpt_level", label: "Level", render: (r) => <Badge tone="green">{String(r.jlpt_level)}</Badge> },
        { key: "slug", label: "Slug" }, { key: "sort_order", label: "Urutan" },
        { key: "is_published", label: "Status", render: (r) => <PublishedBadge on={r.is_published} /> },
      ]}
      deleteWarning="Menghapus kursus juga menghapus seluruh unit, pelajaran, soal, dan progres pengguna di dalamnya." />
  );
}

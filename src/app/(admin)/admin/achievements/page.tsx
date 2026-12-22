"use client";
import { CrudManager, type FieldDef } from "@/components/admin/crud-manager";
import { Badge } from "@/components/ui/misc";

const conds = [
  { value: "lessons_completed", label: "Jumlah pelajaran selesai" }, { value: "total_xp", label: "Total XP" }, { value: "streak", label: "Streak harian" },
  { value: "unit_kind_completed", label: "Semua unit jenis tertentu selesai" }, { value: "vocab_learned", label: "Kosakata dipelajari" },
  { value: "kanji_learned", label: "Kanji dipelajari" }, { value: "course_completed", label: "Kursus selesai" },
];
const fields: FieldDef[] = [
  { name: "title", label: "Judul", type: "text", required: true },
  { name: "code", label: "Kode", type: "text", required: true, pattern: /^[a-z0-9_]{2,40}$/, patternMessage: "2–40 karakter: huruf kecil, angka, garis bawah.", hint: "Unik dan permanen.", createOnly: true },
  { name: "icon", label: "Ikon (nama Lucide)", type: "text", required: true, defaultValue: "Trophy", hint: "mis. Trophy, Flame, Star, Medal, Zap" },
  { name: "xp_reward", label: "Hadiah XP", type: "number", required: true, min: 0, max: 1000, defaultValue: 10 },
  { name: "condition_type", label: "Syarat", type: "select", required: true, defaultValue: "lessons_completed", options: conds },
  { name: "threshold", label: "Ambang", type: "number", required: true, min: 0, defaultValue: 1 },
  { name: "condition_ref", label: "Referensi syarat", type: "text", nullable: true, hint: "Jenis unit (hiragana/katakana/…) atau slug kursus, bila relevan." },
  { name: "description", label: "Deskripsi", type: "textarea" },
  { name: "is_active", label: "Aktif", type: "checkbox", defaultValue: true },
];

export default function AdminAchievements() {
  return (
    <CrudManager table="achievements" title="Pencapaian" singular="Pencapaian" subtitle="Lencana otomatis yang diberikan server saat syarat terpenuhi."
      fields={fields} searchColumns={["title", "code"]} orderBy={[{ column: "xp_reward" }, { column: "title" }]}
      columns={[
        { key: "title", label: "Judul", render: (r) => <span className="font-bold">{String(r.title)}</span> },
        { key: "code", label: "Kode" },
        { key: "condition_type", label: "Syarat", render: (r) => `${conds.find((c) => c.value === r.condition_type)?.label ?? ""} ≥ ${String(r.threshold)}` },
        { key: "xp_reward", label: "XP" },
        { key: "is_active", label: "Status", render: (r) => <Badge tone={r.is_active ? "green" : "gray"}>{r.is_active ? "Aktif" : "Nonaktif"}</Badge> },
      ]}
      deleteWarning="Menghapus pencapaian juga mencabutnya dari semua pengguna. Pertimbangkan menonaktifkan saja." />
  );
}

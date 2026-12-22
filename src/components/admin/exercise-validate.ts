import type { ExerciseType, InputMode } from "@/types/content";

export interface Draft {
  id: string | null;
  lesson_id: string;
  type: ExerciseType;
  input_mode: InputMode;
  prompt: string;
  prompt_extra: string;
  audio_text: string;
  answer: string;
  accepted: string;
  explanation: string;
  difficulty: number;
  position: number;
  is_published: boolean;
  options: { key: string; label: string; is_correct: boolean; side: "left" | "right" | null; pair_key: string }[];
}

/** Validasi struktur soal sebelum disimpan (database tidak memaksakan aturan ini). */
export function validateDraft(d: Draft): string | null {
  if (!d.lesson_id) return "Pilih pelajaran.";
  if (!d.prompt.trim()) return "Pertanyaan wajib diisi.";
  const opts = d.options.filter((o) => o.label.trim());
  if (d.input_mode === "choice") {
    if (opts.length < 2) return "Minimal 2 pilihan jawaban.";
    if (opts.filter((o) => o.is_correct).length !== 1) return "Harus ada tepat satu jawaban benar.";
    if (new Set(opts.map((o) => o.label.trim())).size !== opts.length) return "Pilihan tidak boleh sama.";
  } else if (d.input_mode === "typing") {
    if (!d.answer.trim()) return "Jawaban benar wajib diisi.";
  } else if (d.input_mode === "arrange") {
    if (opts.length < 2) return "Minimal 2 potongan kata.";
    if (!d.answer.trim()) return "Jawaban benar (urutan lengkap) wajib diisi.";
    if (opts.map((o) => o.label.trim()).join("") !== d.answer.trim()) return "Gabungan potongan (urutan benar) harus sama dengan jawaban. Isi potongan sesuai urutan benar — urutan acak dibuat saat tampil.";
  } else if (d.input_mode === "match") {
    const L = opts.filter((o) => o.side === "left"), R = opts.filter((o) => o.side === "right");
    if (L.length < 2) return "Minimal 2 pasangan.";
    if (L.length !== R.length) return "Jumlah item kiri dan kanan harus sama.";
    const keys = new Set(L.map((o) => o.pair_key.trim()));
    if (keys.has("") || keys.size !== L.length) return "Setiap item kiri butuh kunci pasangan unik.";
    if (!R.every((o) => keys.has(o.pair_key.trim())) || new Set(R.map((o) => o.pair_key.trim())).size !== R.length) return "Kunci pasangan kanan harus cocok satu-satu dengan kiri.";
  }
  return null;
}


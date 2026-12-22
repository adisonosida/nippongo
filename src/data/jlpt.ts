/** Peta jalan JLPT. N5 dan N4 berisi konten; level lain jujur ditandai "belum dirilis". */
export interface JlptLevelInfo {
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  title: string;
  available: boolean;
  description: string;
  /** perkiraan umum, bukan angka resmi */
  approx: { vocab: string; kanji: string; hours: string };
  /** isi yang benar-benar ada di aplikasi (hanya untuk level yang tersedia) */
  contents?: string;
}

export const JLPT_LEVELS: JlptLevelInfo[] = [
  { level: "N5", title: "Pemula", available: true, description: "Dasar: hiragana, katakana, kosakata sehari-hari, pola kalimat sederhana, dan sekitar 100 kanji.", approx: { vocab: "±800", kanji: "±100", hours: "±150 jam" }, contents: "Isi saat ini: 300 kosakata, 30 pola tata bahasa, 100 kanji, hiragana & katakana, dan latihan membaca singkat." },
  { level: "N4", title: "Dasar", available: true, description: "Percakapan sehari-hari yang lebih luas, bentuk kata kerja lanjutan, dan sekitar 300 kanji.", approx: { vocab: "±1.500", kanji: "±300", hours: "±300 jam" }, contents: "Isi saat ini: 300 kosakata, 32 pola tata bahasa, 115 kanji, dan 6 teks bacaan. Ini kelanjutan N5 yang disusun sendiri dan belum mencakup seluruh cakupan N4 yang beredar di komunitas; tambahkan materi lewat dashboard admin." },
  { level: "N3", title: "Menengah", available: false, description: "Memahami teks dan percakapan sehari-hari dengan tingkat kesulitan sedang.", approx: { vocab: "±3.750", kanji: "±650", hours: "±450 jam" } },
  { level: "N2", title: "Menengah atas", available: false, description: "Memahami teks tentang topik umum dan situasi kerja/akademik.", approx: { vocab: "±6.000", kanji: "±1.000", hours: "±600 jam" } },
  { level: "N1", title: "Mahir", available: false, description: "Memahami bahasa Jepang dalam beragam situasi dan teks abstrak.", approx: { vocab: "±10.000", kanji: "±2.000", hours: "±900 jam" } },
];

export const JLPT_DISCLAIMER =
  "Soal di Nippongo adalah latihan buatan sendiri dan BUKAN soal resmi JLPT. Angka kosakata/kanji/jam belajar hanyalah perkiraan umum yang beredar di komunitas; JLPT tidak lagi menerbitkan daftar resmi. Informasi resmi ujian ada di situs penyelenggara JLPT.";

import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader, PublicFooter } from "@/components/layout/public-shell";
import { JLPT_DISCLAIMER } from "@/data/jlpt";

export const metadata: Metadata = { title: "Tentang" };

export default function AboutPage() {
  return (
    <>
      <PublicHeader />
      <main id="konten" className="mx-auto max-w-3xl space-y-8 px-4 py-12">
        <header>
          <h1 className="text-4xl font-black">Tentang Nippongo</h1>
          <p className="mt-3 text-lg text-navy/75">Nippongo (<span className="jp">日本語</span>) adalah aplikasi belajar bahasa Jepang berbahasa Indonesia yang dibuat agar belajar terasa ringan, konsisten, dan terukur.</p>
        </header>

        <section className="space-y-2">
          <h2 className="text-2xl font-black">Cara kerjanya</h2>
          <ul className="list-disc space-y-1.5 pl-6 text-navy/85">
            <li>Belajar lewat <b>jalur belajar</b> berurutan: kana → kosakata → tata bahasa → kanji → membaca.</li>
            <li>Setiap jawaban diperiksa <b>di server</b>. XP, hati, dan progres tidak bisa diubah dari sisi browser.</li>
            <li><b>Ulasan berjarak (SRS)</b> menjadwalkan ulang kata/kanji yang pernah Anda pelajari memakai algoritma gaya SM-2.</li>
            <li>Dapat dipasang sebagai aplikasi (PWA) dan dipakai <b>offline</b>; hasil belajar offline disinkronkan saat online kembali.</li>
          </ul>
        </section>

        <section className="space-y-2 rounded-2xl border border-line bg-cream p-5">
          <h2 className="text-xl font-black">Catatan kejujuran</h2>
          <p className="text-sm text-navy/85">{JLPT_DISCLAIMER}</p>
          <p className="text-sm text-navy/85">Pelafalan memakai suara bawaan perangkat Anda (SpeechSynthesis). Kualitas dan ketersediaan suara Jepang berbeda-beda per perangkat; bila tidak ada, tombol suara tidak ditampilkan.</p>
          <p className="text-sm text-navy/85">Konten (kosakata, kalimat contoh, penjelasan) disusun dan diperiksa secara cermat, namun tetap dapat mengandung kekeliruan. Jika menemukan kesalahan, mohon laporkan ke pengelola aplikasi.</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-2xl font-black">Privasi</h2>
          <p className="text-navy/85">Kami menyimpan email, nama tampilan, dan progres belajar Anda di database Supabase. Tidak ada iklan atau pelacak pihak ketiga. Data offline disimpan di perangkat Anda dan dipisahkan per akun.</p>
        </section>

        <div className="flex gap-3">
          <Link href="/register" className="rounded-xl bg-brand px-5 py-3 font-black text-white shadow-[0_3px_0_#2f855a]">Mulai belajar</Link>
          <Link href="/" className="rounded-xl border-2 border-line bg-white px-5 py-3 font-extrabold">Beranda</Link>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}

import Link from "next/link";
import { BookOpenCheck, Flame, RotateCcw, WifiOff, Trophy, Languages, Sparkles } from "lucide-react";
import { PublicHeader, PublicFooter } from "@/components/layout/public-shell";
import { InstallButton } from "@/components/shared/install-button";
import { JLPT_LEVELS } from "@/data/jlpt";

const FEATURES = [
  { icon: Languages, title: "Kana → Kanji → Kalimat", text: "Hiragana & Katakana lengkap, lalu 600 kosakata, 62 pola tata bahasa, dan 215 kanji (N5 + N4) dengan contoh kalimat." },
  { icon: BookOpenCheck, title: "12 jenis latihan", text: "Pilihan ganda, menyusun kalimat, memasangkan, mengetik, mendengarkan, dan lainnya — dinilai oleh server." },
  { icon: RotateCcw, title: "Ulasan berjarak (SRS)", text: "Kartu yang hampir Anda lupakan muncul tepat waktu, memakai algoritma gaya SM-2." },
  { icon: Flame, title: "Streak, XP & peringkat", text: "Belajar harian jadi kebiasaan: streak, XP, dan papan peringkat — tanpa batas nyawa, semua level terbuka." },
  { icon: WifiOff, title: "Bisa offline", text: "Unduh materi, belajar di perjalanan, dan hasil disinkronkan otomatis saat online." },
  { icon: Trophy, title: "Pencapaian", text: "Kumpulkan lencana dan tantangan harian untuk menjaga semangat." },
];

export default function LandingPage() {
  return (
    <>
      <PublicHeader />
      <main id="konten">
        <section className="seigaiha">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-brand-dark ring-1 ring-line"><Sparkles className="h-3.5 w-3.5" /> Gratis · Untuk pelajar Indonesia</span>
              <h1 className="mt-4 text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl">Belajar bahasa Jepang, <span className="text-brand">selangkah demi selangkah.</span></h1>
              <p className="mt-4 max-w-xl text-lg text-navy/75">Dari <span className="jp font-bold">あいうえお</span> sampai persiapan JLPT N5 dan N4 — dengan penjelasan Bahasa Indonesia, latihan interaktif, dan ulasan cerdas yang membuat kosakata benar-benar menempel.</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/register" className="rounded-xl bg-brand px-6 py-3.5 text-base font-black text-white shadow-[0_4px_0_#2f855a] hover:bg-brand-dark">Mulai belajar gratis</Link>
                <Link href="/login" className="rounded-xl border-2 border-line bg-white px-6 py-3 text-base font-extrabold shadow-[0_3px_0_#e5e7eb]">Saya sudah punya akun</Link>
              </div>
              <div className="mt-4"><InstallButton variant="ghost" size="sm" /></div>
            </div>
            <div className="relative mx-auto w-full max-w-sm" aria-hidden>
              <div className="anim-float rounded-[2rem] border border-line bg-white p-6 shadow-soft">
                <div className="flex items-center justify-between text-sm font-extrabold">
                  <span className="inline-flex items-center gap-1 text-orange-600"><Flame className="h-4 w-4" />12 hari</span>
                  <span className="inline-flex items-center gap-1 text-amber-600"><Sparkles className="h-4 w-4" />861 XP</span>
                </div>
                <p className="mt-6 text-center text-sm font-bold text-muted">Pilih cara baca yang benar</p>
                <p className="jp my-3 text-center text-8xl font-black">さ</p>
                <div className="grid grid-cols-2 gap-2 text-center text-lg font-extrabold">
                  <span className="rounded-xl border-2 border-line py-3">ka</span>
                  <span className="rounded-xl border-2 border-brand bg-brand-soft py-3 text-brand-dark">sa</span>
                  <span className="rounded-xl border-2 border-line py-3">ta</span>
                  <span className="rounded-xl border-2 border-line py-3">na</span>
                </div>
                <div className="mt-4 rounded-xl bg-brand-soft px-4 py-3 text-center font-black text-brand-dark">Benar! +2 XP</div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-center text-3xl font-black">Semua yang Anda butuhkan untuk N5 dan N4</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-line bg-white p-5 shadow-soft">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-dark"><f.icon className="h-6 w-6" /></span>
                <h3 className="mt-3 text-lg font-extrabold">{f.title}</h3>
                <p className="mt-1 text-sm text-navy/70">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-cream">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="text-center text-3xl font-black">Peta jalan JLPT</h2>
            <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-navy/70">Saat ini N5 dan N4 yang tersedia. N3–N1 ditampilkan sebagai rencana — tanpa data palsu.</p>
            <ol className="mt-8 grid gap-3 sm:grid-cols-5">
              {JLPT_LEVELS.map((l) => (
                <li key={l.level} className={`rounded-2xl border p-4 text-center ${l.available ? "border-brand bg-white shadow-soft" : "border-dashed border-line bg-white/60"}`}>
                  <p className="text-2xl font-black">{l.level}</p>
                  <p className="mt-1 text-xs font-bold text-muted">{l.title}</p>
                  <p className={`mt-2 text-xs font-extrabold ${l.available ? "text-brand-dark" : "text-muted"}`}>{l.available ? "Tersedia" : "Belum dirilis"}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-14 text-center">
          <h2 className="text-3xl font-black">Siap mulai? <span className="jp text-brand">頑張って！</span></h2>
          <p className="mt-2 text-navy/70">Buat akun dalam hitungan detik, lalu selesaikan pelajaran Hiragana pertama Anda hari ini.</p>
          <Link href="/register" className="mt-6 inline-block rounded-xl bg-brand px-8 py-3.5 text-base font-black text-white shadow-[0_4px_0_#2f855a]">Daftar sekarang</Link>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}

import Link from "next/link";
import { Brand } from "./brand";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur safe-top">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Brand />
        <nav aria-label="Menu publik" className="flex items-center gap-1 text-sm font-bold sm:gap-3">
          <Link href="/about" className="hidden rounded-lg px-3 py-2 hover:bg-slate-100 sm:block">Tentang</Link>
          <Link href="/login" className="rounded-lg px-3 py-2 hover:bg-slate-100">Masuk</Link>
          <Link href="/register" className="rounded-xl bg-brand px-4 py-2 text-white shadow-[0_3px_0_#2f855a]">Daftar</Link>
        </nav>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Nippongo — belajar bahasa Jepang untuk orang Indonesia.</p>
        <p>Soal latihan bukan soal resmi JLPT dan tidak berafiliasi dengan penyelenggara JLPT.</p>
      </div>
    </footer>
  );
}

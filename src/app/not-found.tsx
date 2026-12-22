import Link from "next/link";
import { Brand } from "@/components/layout/brand";

export default function NotFound() {
  return (
    <main id="konten" className="seigaiha flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <Brand />
      <p className="jp text-7xl font-black text-brand">迷子</p>
      <h1 className="text-3xl font-black">Halaman tidak ditemukan</h1>
      <p className="max-w-sm text-navy/70">Sepertinya Anda tersesat (<i>maigo</i>). Alamat yang Anda buka tidak ada.</p>
      <Link href="/dashboard" className="rounded-xl bg-brand px-6 py-3 font-black text-white shadow-[0_3px_0_#2f855a]">Kembali ke Dashboard</Link>
    </main>
  );
}

"use client";
import * as React from "react";
import { Download, Share, SquarePlus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useInstall } from "@/hooks/use-install";
import { useToast } from "@/components/ui/toast";

/** Tombol "Pasang Aplikasi": prompt native (Android/Desktop), panduan manual untuk iOS, deteksi standalone. */
export function InstallButton({ variant = "outline", size = "md", className }: { variant?: "primary" | "outline" | "soft" | "ghost"; size?: "sm" | "md"; className?: string }) {
  const { mode, install } = useInstall();
  const toast = useToast();
  const [guide, setGuide] = React.useState(false);

  if (mode === "installed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-soft px-3 py-2 text-sm font-bold text-brand-dark">
        <Check className="h-4 w-4" /> Aplikasi sudah terpasang
      </span>
    );
  }

  const onClick = async () => {
    if (mode === "prompt") {
      const r = await install();
      if (r === "accepted") toast.success("Nippongo sedang dipasang", "Cari ikonnya di layar utama Anda.");
    } else {
      setGuide(true);
    }
  };

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={onClick}>
        <Download className="h-4 w-4" /> Pasang Aplikasi
      </Button>
      <Dialog open={guide} onOpenChange={setGuide}>
        <DialogContent title="Pasang Nippongo di perangkat Anda" description={mode === "ios" ? "Panduan untuk iPhone / iPad (Safari)" : "Panduan pemasangan manual"}>
          {mode === "ios" ? (
            <ol className="space-y-4 text-sm">
              <li className="flex gap-3"><Share className="mt-0.5 h-5 w-5 shrink-0 text-brand" /><span>Buka halaman ini di <b>Safari</b>, lalu ketuk tombol <b>Bagikan</b> (ikon kotak dengan panah ke atas) di bagian bawah layar.</span></li>
              <li className="flex gap-3"><SquarePlus className="mt-0.5 h-5 w-5 shrink-0 text-brand" /><span>Gulir lalu pilih <b>“Tambah ke Layar Utama”</b> (Add to Home Screen).</span></li>
              <li className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand" /><span>Ketuk <b>Tambah</b>. Buka Nippongo dari ikon di layar utama agar tampil layar penuh.</span></li>
              <li className="rounded-xl bg-cream p-3 text-xs text-muted">Catatan: iOS tidak menyediakan tombol pasang otomatis. Peramban selain Safari mungkin tidak menampilkan opsi ini pada versi iOS lama.</li>
            </ol>
          ) : (
            <div className="space-y-3 text-sm">
              <p>Peramban Anda belum menawarkan pemasangan otomatis. Coba:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li><b>Chrome / Edge (Android &amp; Desktop):</b> menu ⋮ → <b>Instal aplikasi</b> / <b>Tambahkan ke layar utama</b>, atau ikon pasang di bilah alamat.</li>
                <li><b>Safari (iPhone/iPad):</b> Bagikan → Tambah ke Layar Utama.</li>
                <li>Pasang hanya tersedia lewat <b>HTTPS</b> (otomatis di Vercel) dan setelah service worker aktif — muat ulang halaman sekali bila baru pertama membuka.</li>
              </ul>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

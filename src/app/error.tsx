"use client";
import * as React from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  React.useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
      <h1 className="text-3xl font-black">Terjadi kesalahan</h1>
      <p className="max-w-sm text-navy/70">Maaf, ada yang tidak beres. Coba muat ulang halaman ini.</p>
      <button onClick={reset} className="rounded-xl bg-brand px-6 py-3 font-black text-white shadow-[0_3px_0_#2f855a]">Coba lagi</button>
    </main>
  );
}

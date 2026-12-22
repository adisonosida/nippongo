import * as React from "react";
import Link from "next/link";
import { Brand } from "./brand";

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main id="konten" className="seigaiha flex min-h-dvh flex-col items-center justify-center px-4 py-8 safe-top safe-bottom">
      <Brand className="mb-6" />
      <div className="anim-pop w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <h1 className="text-2xl font-black">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        <div className="mt-5">{children}</div>
      </div>
      {footer && <div className="mt-5 text-sm text-navy/80">{footer}</div>}
      <Link href="/about" className="mt-6 text-xs font-bold text-muted underline">Tentang Nippongo</Link>
    </main>
  );
}

"use client";
import * as React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { MAX_HEARTS } from "@/lib/gamification";
import { formatRelativeMinutes } from "@/lib/utils/date";

export function HeartsRow({ hearts, nextHeartInMs, compact }: { hearts: number; nextHeartInMs: number; compact?: boolean }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`${hearts} dari ${MAX_HEARTS} hati`}>
      {Array.from({ length: MAX_HEARTS }).map((_, i) => (
        <Heart key={i} className={i < hearts ? "h-6 w-6 fill-sakura text-sakura" : "h-6 w-6 text-slate-300"} />
      ))}
      {!compact && hearts < MAX_HEARTS && <span className="ml-2 text-xs font-bold text-muted">+1 dalam {formatRelativeMinutes(nextHeartInMs)}</span>}
    </div>
  );
}

export function NoHearts({ nextHeartInMs }: { nextHeartInMs: number }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-10 text-center">
      <Heart className="h-16 w-16 text-slate-300" />
      <h1 className="text-2xl font-black">Hati Anda habis</h1>
      <p className="text-muted">Satu hati pulih setiap 30 menit (berikutnya dalam {formatRelativeMinutes(nextHeartInMs)}). Anda juga bisa menyelesaikan sesi <b>Latihan</b> — hasil ≥80% memulihkan 1 hati.</p>
      <div className="flex gap-2">
        <Link href="/practice" className="rounded-xl bg-brand px-5 py-3 font-black text-white shadow-[0_3px_0_#2f855a]">Latihan sekarang</Link>
        <Link href="/review" className="rounded-xl border-2 border-line bg-white px-5 py-3 font-extrabold">Ulasan</Link>
      </div>
    </div>
  );
}

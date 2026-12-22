"use client";
import * as React from "react";
import { CloudOff, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { useSyncStatus } from "@/hooks/use-sync";
import { useOnline } from "@/hooks/use-online";
import { cn } from "@/lib/utils/cn";
import Link from "next/link";

/** Indikator status sinkronisasi + koneksi, selalu terlihat. */
export function SyncBadge({ className }: { className?: string }) {
  const online = useOnline();
  const s = useSyncStatus();

  let icon = <CheckCircle2 className="h-4 w-4" />;
  let text = "Tersinkron";
  let tone = "bg-brand-soft text-brand-dark";
  if (!online) { icon = <CloudOff className="h-4 w-4" />; text = s.pending ? `Offline · ${s.pending} menunggu` : "Offline"; tone = "bg-amber-100 text-amber-800"; }
  else if (s.syncing) { icon = <RefreshCw className="h-4 w-4 animate-spin" />; text = "Menyinkronkan…"; tone = "bg-sky-100 text-sky-800"; }
  else if (s.failed) { icon = <AlertTriangle className="h-4 w-4" />; text = `${s.failed} gagal sinkron`; tone = "bg-sakura-soft text-sakura"; }
  else if (s.pending) { icon = <RefreshCw className="h-4 w-4" />; text = `${s.pending} menunggu`; tone = "bg-sky-100 text-sky-800"; }

  return (
    <Link href="/settings#sinkronisasi" className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold", tone, className)} aria-live="polite" title="Status sinkronisasi">
      {icon}
      <span className="max-w-[9rem] truncate">{text}</span>
    </Link>
  );
}

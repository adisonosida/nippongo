import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Badge({ className, tone = "gray", ...p }: React.HTMLAttributes<HTMLSpanElement> & { tone?: "gray" | "green" | "red" | "gold" | "navy" }) {
  const tones = {
    gray: "bg-slate-100 text-slate-700",
    green: "bg-brand-soft text-brand-dark",
    red: "bg-sakura-soft text-sakura",
    gold: "bg-amber-100 text-amber-700",
    navy: "bg-navy text-white",
  } as const;
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold", tones[tone], className)} {...p} />;
}

export function Progress({ value, className, tone = "green", label }: { value: number; className?: string; tone?: "green" | "red" | "gold"; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const color = { green: "bg-brand", red: "bg-sakura", gold: "bg-gold" }[tone];
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} aria-label={label ?? "Kemajuan"} className={cn("h-3 w-full overflow-hidden rounded-full bg-slate-200", className)}>
      <div className={cn("h-full rounded-full transition-all duration-500", color)} style={{ width: `${v}%` }} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden />;
}

export function PageSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Memuat">
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon?: React.ReactNode; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-white/60 px-6 py-10 text-center">
      {icon && <div className="text-slate-400">{icon}</div>}
      <p className="text-base font-extrabold">{title}</p>
      {children && <div className="max-w-md text-sm text-muted">{children}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-sakura/30 bg-sakura-soft p-4 text-sm">
      <p className="font-bold text-sakura">Terjadi masalah</p>
      <p className="mt-1 text-navy/80">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-3 rounded-lg bg-white px-3 py-1.5 font-bold text-sakura shadow-sm hover:bg-slate-50">
          Coba lagi
        </button>
      )}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { value: T; label: string }[] }) {
  return (
    <div role="tablist" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
      {items.map((it) => (
        <button
          key={it.value}
          role="tab"
          aria-selected={value === it.value}
          onClick={() => onChange(it.value)}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors",
            value === it.value ? "bg-brand text-white" : "bg-white text-navy ring-1 ring-line hover:bg-slate-50",
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

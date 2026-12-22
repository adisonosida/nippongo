"use client";
import * as React from "react";
import { CheckCircle2, Info, XCircle, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Tone = "success" | "error" | "info";
interface ToastItem { id: number; tone: Tone; title: string; body?: string; action?: { label: string; onClick: () => void }; sticky?: boolean }

const Ctx = React.createContext<{ push: (t: Omit<ToastItem, "id">) => number; dismiss: (id: number) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const idRef = React.useRef(0);

  const dismiss = React.useCallback((id: number) => setItems((l) => l.filter((x) => x.id !== id)), []);
  const push = React.useCallback((t: Omit<ToastItem, "id">) => {
    const id = ++idRef.current;
    setItems((l) => [...l.slice(-3), { ...t, id }]);
    if (!t.sticky) setTimeout(() => dismiss(id), 5000);
    return id;
  }, [dismiss]);

  const value = React.useMemo(() => ({ push, dismiss }), [push, dismiss]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 p-3 safe-top" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} role="status" className={cn("anim-pop pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-white p-3 shadow-xl",
            t.tone === "success" && "border-brand/40", t.tone === "error" && "border-sakura/40", t.tone === "info" && "border-line")}>
            {t.tone === "success" ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" /> : t.tone === "error" ? <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-sakura" /> : <Info className="mt-0.5 h-5 w-5 shrink-0 text-navy" />}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold">{t.title}</p>
              {t.body && <p className="mt-0.5 text-sm text-muted">{t.body}</p>}
              {t.action && (
                <button onClick={() => { t.action!.onClick(); dismiss(t.id); }} className="mt-2 rounded-lg bg-brand px-3 py-1 text-sm font-bold text-white">
                  {t.action.label}
                </button>
              )}
            </div>
            <button onClick={() => dismiss(t.id)} aria-label="Tutup notifikasi" className="rounded p-1 text-muted hover:bg-slate-100"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  const c = React.useContext(Ctx);
  if (!c) throw new Error("useToast harus di dalam ToastProvider");
  return {
    success: (title: string, body?: string) => c.push({ tone: "success", title, body }),
    error: (title: string, body?: string) => c.push({ tone: "error", title, body }),
    info: (title: string, body?: string) => c.push({ tone: "info", title, body }),
    custom: c.push,
    dismiss: c.dismiss,
  };
}

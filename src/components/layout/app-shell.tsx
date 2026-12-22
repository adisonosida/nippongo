"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Flame, LogOut, Menu, Zap, ShieldCheck, X } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { ADMIN_NAV, BOTTOM_NAV, USER_NAV, type NavItem } from "./nav";
import { Brand } from "./brand";
import { SyncBadge } from "@/components/shared/sync-badge";
import { InstallButton } from "@/components/shared/install-button";
import { PageSkeleton } from "@/components/ui/misc";
import { useStats } from "@/hooks/use-profile-data";
import { cn } from "@/lib/utils/cn";

function NavList({ items, pathname, onNavigate }: { items: NavItem[]; pathname: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Menu utama" className="space-y-1">
      {items.map((it) => {
        const active = it.href === "/admin" || it.href === "/dashboard" ? pathname === it.href : pathname.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} onClick={onNavigate} aria-current={active ? "page" : undefined}
            className={cn("press-flat flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors active:bg-slate-200",
              active ? "bg-brand-soft text-brand-dark" : "text-navy/80 hover:bg-slate-100")}>
            <it.icon className="h-5 w-5 shrink-0" />
            <span className="truncate">{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function StatChips() {
  const { stats } = useStats();
  if (!stats) return null;
  return (
    <div className="flex items-center gap-1.5 text-sm font-extrabold sm:gap-2">
      <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-orange-600" title="Streak harian"><Flame className="h-4 w-4" />{stats.streak}</span>
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-600" title="Total XP"><Zap className="h-4 w-4" />{stats.total_xp}</span>
    </div>
  );
}

/** Rangka halaman pengguna & admin. mode="admin" memeriksa peran admin. */
export function AppShell({ children, mode }: { children: React.ReactNode; mode: "user" | "admin" }) {
  const { loading, user, profile, isAdmin, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [drawerAt, setDrawerAt] = React.useState<string | null>(null);
  const drawer = drawerAt === pathname; // otomatis menutup saat pindah halaman
  const setDrawer = (open: boolean) => setDrawerAt(open ? pathname : null);
  const items = mode === "admin" ? ADMIN_NAV : USER_NAV;

  React.useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname + window.location.search)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user || (mode === "admin" && !profile)) {
    return <div className="mx-auto max-w-3xl p-6"><PageSkeleton /></div>;
  }

  if (mode === "admin" && !isAdmin) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
        <ShieldCheck className="h-14 w-14 text-sakura" />
        <h1 className="text-2xl font-black">Akses ditolak</h1>
        <p className="text-muted">Halaman ini hanya untuk admin. Peran Anda diverifikasi di server (database), bukan di browser.</p>
        <Link href="/dashboard" className="rounded-xl bg-brand px-5 py-3 font-bold text-white">Kembali ke Dashboard</Link>
      </main>
    );
  }

  const logout = async () => { await signOut(); router.replace("/login"); };

  return (
    <div className="min-h-dvh lg:flex">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-white p-4 lg:flex">
        <Brand href={mode === "admin" ? "/admin" : "/dashboard"} className="mb-5 px-1" />
        {mode === "admin" && <p className="mb-2 px-3 text-xs font-extrabold uppercase tracking-wider text-sakura">Panel Admin</p>}
        <div className="min-h-0 flex-1 overflow-y-auto"><NavList items={items} pathname={pathname} /></div>
        <div className="mt-3 space-y-2 border-t border-line pt-3">
          {mode === "user" && isAdmin && <Link href="/admin" className="flex items-center gap-2 rounded-xl bg-navy px-3 py-2 text-sm font-bold text-white"><ShieldCheck className="h-4 w-4" />Panel Admin</Link>}
          {mode === "admin" && <Link href="/dashboard" className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold">← Aplikasi belajar</Link>}
          <button onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-sakura hover:bg-sakura-soft"><LogOut className="h-4 w-4" />Keluar</button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-line bg-white/90 px-3 py-2.5 backdrop-blur safe-top sm:px-5">
          <div className="flex shrink-0 items-center gap-2">
            <button className="press flex h-11 w-11 items-center justify-center rounded-xl hover:bg-slate-100 lg:hidden" aria-label="Buka menu" onClick={() => setDrawer(true)}><Menu className="h-6 w-6" /></button>
            <Brand href={mode === "admin" ? "/admin" : "/dashboard"} className="lg:hidden [&_span]:hidden sm:[&_span]:inline" />
          </div>
          <div className="flex min-w-0 items-center justify-end gap-2">
            {mode === "user" && <StatChips />}
            <SyncBadge className="hidden sm:inline-flex" />
          </div>
        </header>

        <main id="konten" className={cn("mx-auto w-full min-w-0 max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-7", mode === "user" && "pb-28 lg:pb-8")}>
          {children}
        </main>

        {/* Navigasi bawah mobile */}
        {mode === "user" && (
          <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white safe-bottom lg:hidden">
            <ul className="mx-auto grid w-full max-w-xl grid-cols-5">
              {BOTTOM_NAV.map((it) => {
                const active = pathname.startsWith(it.href);
                return (
                  <li key={it.href}>
                    <Link href={it.href} aria-current={active ? "page" : undefined} className={cn("press-flat flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[11px] font-bold transition-colors active:bg-slate-100", active ? "text-brand-dark" : "text-muted")}>
                      <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-brand-soft")}><it.icon className="h-6 w-6" /></span><span className="max-w-full truncate">{it.label}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <button onClick={() => setDrawer(true)} className="press-flat flex min-h-14 w-full min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[11px] font-bold text-muted transition-colors active:bg-slate-100"><span className="flex h-7 w-12 items-center justify-center"><Menu className="h-6 w-6" /></span>Lainnya</button>
              </li>
            </ul>
          </nav>
        )}
      </div>

      {/* Drawer mobile */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setDrawer(false)} />
          <div className="anim-slide absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white p-4 safe-top safe-bottom">
            <div className="mb-3 flex items-center justify-between">
              <Brand href={mode === "admin" ? "/admin" : "/dashboard"} />
              <button onClick={() => setDrawer(false)} aria-label="Tutup menu" className="press flex h-11 w-11 items-center justify-center rounded-xl hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto"><NavList items={items} pathname={pathname} onNavigate={() => setDrawer(false)} /></div>
            <div className="mt-3 space-y-2 border-t border-line pt-3">
              <SyncBadge className="w-full justify-center" />
              <InstallButton className="w-full" size="sm" />
              {mode === "user" && isAdmin && <Link href="/admin" className="flex items-center justify-center gap-2 rounded-xl bg-navy px-3 py-2 text-sm font-bold text-white"><ShieldCheck className="h-4 w-4" />Panel Admin</Link>}
              {mode === "admin" && <Link href="/dashboard" className="flex items-center justify-center rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold">← Aplikasi belajar</Link>}
              <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-sakura hover:bg-sakura-soft"><LogOut className="h-4 w-4" />Keluar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

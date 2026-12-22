"use client";
import * as React from "react";
import { Search, ShieldCheck, ShieldOff } from "lucide-react";
import { PageHeader, ErrorState, EmptyState, Badge, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Pager } from "@/components/shared/pager";
import { useQuery } from "@/hooks/use-query";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/auth-context";
import { useToast } from "@/components/ui/toast";
import { formatDateID } from "@/lib/utils/date";

interface UserRow { id: string; email: string; username: string; display_name: string; role: "user" | "admin"; total_xp: number; created_at: string; last_active: string | null; lessons_completed: number }
const PAGE = 15;

export default function AdminUsersPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [search, setSearch] = React.useState("");
  const [q, setQ] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [target, setTarget] = React.useState<UserRow | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => { const t = setTimeout(() => { setQ(search); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);

  const list = useQuery(async () => {
    const { data, error } = await getSupabase().rpc("admin_list_users", { p_search: q, p_limit: PAGE, p_offset: (page - 1) * PAGE });
    if (error) throw new Error(error.message);
    return data as { total: number; rows: UserRow[] };
  }, [q, page]);

  const changeRole = async () => {
    if (!target) return;
    setBusy(true);
    const next = target.role === "admin" ? "user" : "admin";
    const { error } = await getSupabase().rpc("admin_set_role", { p_user: target.id, p_role: next });
    setBusy(false);
    if (error) return toast.error("Gagal mengubah peran", error.message.includes("self") ? "Anda tidak dapat mengubah peran diri sendiri." : error.message);
    toast.success(`Peran diubah menjadi ${next === "admin" ? "Admin" : "Pengguna"}`);
    setTarget(null);
    list.refetch();
  };

  const total = list.data?.total ?? 0;
  return (
    <div>
      <PageHeader title="Manajemen Pengguna" subtitle="Cari pengguna dan atur peran. Peran diverifikasi di database, bukan di browser." />
      <div className="relative mb-4"><Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari email, nama pengguna, atau nama tampilan…" className="pl-10" aria-label="Cari pengguna" /></div>
      {list.loading ? <div className="space-y-2"><Skeleton className="h-14" /><Skeleton className="h-14" /><Skeleton className="h-14" /></div>
        : list.error || !list.data ? <ErrorState message={list.error ?? "Gagal memuat pengguna."} onRetry={list.refetch} />
        : list.data.rows.length === 0 ? <EmptyState title="Tidak ada pengguna ditemukan" />
        : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-extrabold uppercase tracking-wide text-muted"><tr><th className="px-3 py-3">Pengguna</th><th className="px-3">Peran</th><th className="px-3">XP</th><th className="px-3">Pelajaran</th><th className="px-3">Terakhir aktif</th><th className="px-3">Bergabung</th><th className="px-3 text-right">Aksi</th></tr></thead>
              <tbody className="divide-y divide-line">
                {list.data.rows.map((u) => (
                  <tr key={u.id}>
                    <td className="px-3 py-2.5"><p className="font-bold">{u.display_name || u.username}</p><p className="text-xs text-muted">@{u.username} · {u.email}</p></td>
                    <td className="px-3"><Badge tone={u.role === "admin" ? "navy" : "gray"}>{u.role === "admin" ? "Admin" : "Pengguna"}</Badge></td>
                    <td className="px-3 font-bold">{u.total_xp}</td><td className="px-3">{u.lessons_completed}</td>
                    <td className="px-3">{formatDateID(u.last_active)}</td><td className="px-3">{formatDateID(u.created_at)}</td>
                    <td className="px-3 text-right"><Button size="sm" variant="outline" disabled={u.id === user?.id} onClick={() => setTarget(u)}>{u.role === "admin" ? <><ShieldOff className="h-4 w-4" />Cabut admin</> : <><ShieldCheck className="h-4 w-4" />Jadikan admin</>}</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      <Pager page={page} pageCount={Math.max(1, Math.ceil(total / PAGE))} onPage={setPage} total={total} />
      <Dialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        {target && (
          <DialogContent title={target.role === "admin" ? "Cabut akses admin?" : "Jadikan admin?"} description={`@${target.username} (${target.email})`}>
            <p className="mb-4 text-sm">{target.role === "admin" ? "Pengguna ini tidak lagi dapat membuka panel admin." : "Admin dapat mengubah semua konten dan melihat data pengguna. Pastikan Anda mempercayai orang ini."}</p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="outline" onClick={() => setTarget(null)}>Batal</Button><Button variant={target.role === "admin" ? "danger" : "primary"} loading={busy} onClick={changeRole}>Ya, lanjutkan</Button></div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}

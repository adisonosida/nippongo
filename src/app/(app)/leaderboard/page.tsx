"use client";
import * as React from "react";
import { Crown, Medal, WifiOff } from "lucide-react";
import { PageHeader, PageSkeleton, ErrorState, Tabs, EmptyState } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { useQuery } from "@/hooks/use-query";
import { getSupabase } from "@/lib/supabase/client";
import type { LeaderboardRow } from "@/types/db";
import { AVATAR_EMOJI } from "@/lib/validation";
import { cn } from "@/lib/utils/cn";

type Period = "weekly" | "monthly" | "total";

export default function LeaderboardPage() {
  const [period, setPeriod] = React.useState<Period>("weekly");
  const { data, loading, error, refetch } = useQuery(async () => {
    const { data, error } = await getSupabase().rpc("get_leaderboard", { p_period: period, p_limit: 50 });
    if (error) throw new Error(error.message);
    return (data ?? []) as LeaderboardRow[];
  }, [period]);

  return (
    <div>
      <PageHeader title="Papan Peringkat" subtitle="Peringkat berdasarkan XP. Atur tampil/tidaknya nama Anda di Pengaturan." />
      <Tabs value={period} onChange={setPeriod} items={[{ value: "weekly", label: "Mingguan" }, { value: "monthly", label: "Bulanan" }, { value: "total", label: "Sepanjang waktu" }]} />
      <div className="mt-4">
        {loading ? <PageSkeleton /> : error || !data ? (
          <ErrorState message={navigator.onLine ? (error ?? "Gagal memuat.") : "Papan peringkat membutuhkan koneksi internet."} onRetry={refetch} />
        ) : data.length === 0 ? (
          <EmptyState icon={<WifiOff className="h-10 w-10" />} title="Belum ada data">Belum ada XP pada periode ini. Jadilah yang pertama!</EmptyState>
        ) : (
          <ol className="space-y-2">
            {data.map((r) => (
              <li key={`${r.rank}-${r.username}`}>
                <Card className={cn("flex items-center gap-3 !p-3", r.is_me && "border-brand bg-brand-soft")}>
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-black", r.rank === 1 ? "bg-amber-400 text-white" : r.rank === 2 ? "bg-slate-300" : r.rank === 3 ? "bg-orange-300" : "bg-slate-100")}>{r.rank <= 3 ? (r.rank === 1 ? <Crown className="h-5 w-5" /> : <Medal className="h-5 w-5" />) : r.rank}</span>
                  <span className="text-2xl" aria-hidden>{AVATAR_EMOJI[r.avatar] ?? "🌸"}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-extrabold">{r.display_name || r.username}{r.is_me && " (Anda)"}</p><p className="truncate text-xs text-muted">@{r.username}</p></div>
                  <p className="font-black">{r.xp} <span className="text-xs font-bold text-muted">XP</span></p>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

import * as React from "react";
import { getSupabase } from "@/lib/supabase/client";

export interface AdminStats {
  total_users: number; new_users_7d: number; active_users_7d: number; active_users_30d: number;
  lessons_completed: number; total_xp: number; attempts_total: number; accuracy: number;
  signups_by_day: { day: string; count: number }[]; active_by_day: { day: string; count: number }[];
  hardest_exercises: { id: string; prompt: string; attempts: number; accuracy: number }[];
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const { data, error } = await getSupabase().rpc("admin_stats");
  if (error) throw new Error(error.message);
  return data as AdminStats;
}

export function MiniBars({ data, label }: { data: { day: string; count: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="flex h-32 items-end gap-1.5" role="img" aria-label={label}>
      {data.length === 0 && <p className="m-auto text-sm text-muted">Belum ada data.</p>}
      {data.map((d) => (
        <div key={d.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${d.day}: ${d.count}`}>
          <span className="text-[10px] font-bold text-muted">{d.count}</span>
          <div className="w-full rounded-t bg-brand" style={{ height: `${Math.max(6, (d.count / max) * 100)}%` }} />
          <span className="text-[10px] text-muted">{String(d.day).slice(8, 10)}</span>
        </div>
      ))}
    </div>
  );
}


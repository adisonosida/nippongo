"use client";
import * as React from "react";
import * as Icons from "lucide-react";
import { Lock, Trophy } from "lucide-react";
import { PageHeader, PageSkeleton, ErrorState, Progress, Badge } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/lib/auth/auth-context";
import { useQuery } from "@/hooks/use-query";
import { getAchievements } from "@/services/content";
import { getSupabase } from "@/lib/supabase/client";
import { useStats } from "@/hooks/use-profile-data";
import type { Achievement, MyStats } from "@/types/db";
import { formatDateID } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";

function iconFor(name: string) {
  const I = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[name];
  return I ?? Trophy;
}

function currentValue(a: Achievement, s: MyStats | null): number | null {
  if (!s) return null;
  switch (a.condition_type) {
    case "lessons_completed": return s.lessons_completed;
    case "total_xp": return s.total_xp;
    case "streak": return s.longest_streak;
    case "vocab_learned": return s.vocab_learned;
    case "kanji_learned": return s.kanji_learned;
    default: return null;
  }
}

export default function AchievementsPage() {
  const { user } = useAuth();
  const { stats } = useStats();
  const list = useQuery(getAchievements, []);
  const mine = useQuery(async () => {
    const { data, error } = await getSupabase().from("user_achievements").select("achievement_id,unlocked_at").eq("user_id", user!.id);
    if (error) throw new Error(error.message);
    return Object.fromEntries((data ?? []).map((r: { achievement_id: string; unlocked_at: string }) => [r.achievement_id, r.unlocked_at]));
  }, [user?.id]);

  if (list.loading || mine.loading) return <PageSkeleton />;
  if (list.error || !list.data) return <ErrorState message={list.error ?? "Gagal memuat pencapaian."} onRetry={list.refetch} />;
  const unlocked = mine.data ?? {};
  const count = list.data.filter((a) => unlocked[a.id]).length;
  const sorted = [...list.data].sort((a, b) => Number(!!unlocked[b.id]) - Number(!!unlocked[a.id]) || a.xp_reward - b.xp_reward);

  return (
    <div>
      <PageHeader title="Pencapaian" subtitle={`${count} dari ${list.data.length} lencana terbuka.`} />
      <Progress value={(count / Math.max(1, list.data.length)) * 100} className="mb-5" label="Pencapaian terbuka" />
      <ul className="grid gap-3 sm:grid-cols-2">
        {sorted.map((a) => {
          const on = !!unlocked[a.id];
          const Icon = iconFor(a.icon);
          const cur = currentValue(a, stats);
          return (
            <li key={a.id}>
              <Card className={cn("flex h-full items-start gap-3", on ? "border-amber-300 bg-amber-50/60" : "opacity-90")}>
                <span className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl", on ? "bg-amber-400 text-white" : "bg-slate-100 text-slate-400")}>{on ? <Icon className="h-7 w-7" /> : <Lock className="h-6 w-6" />}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2"><p className="font-extrabold">{a.title}</p><Badge tone="gold">+{a.xp_reward} XP</Badge></div>
                  <p className="text-sm text-navy/70">{a.description}</p>
                  {on ? <p className="mt-1 text-xs font-bold text-amber-700">Terbuka {formatDateID(unlocked[a.id])}</p>
                    : cur !== null && a.threshold > 0 ? (<><Progress value={(cur / a.threshold) * 100} tone="gold" className="mt-2 h-2" label={a.title} /><p className="mt-0.5 text-xs text-muted">{Math.min(cur, a.threshold)} / {a.threshold}</p></>) : null}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

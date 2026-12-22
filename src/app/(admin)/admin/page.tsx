"use client";
import * as React from "react";
import Link from "next/link";
import { Activity, BookOpenCheck, Target, Users, Zap } from "lucide-react";
import { PageHeader, PageSkeleton, ErrorState } from "@/components/ui/misc";
import { Card, CardTitle } from "@/components/ui/card";
import { useQuery } from "@/hooks/use-query";
import { ADMIN_NAV } from "@/components/layout/nav";
import { fetchAdminStats, MiniBars } from "@/components/admin/stats";

export default function AdminDashboard() {
  const { data, loading, error, refetch } = useQuery(fetchAdminStats, []);
  if (loading) return <PageSkeleton />;
  if (error || !data) return <ErrorState message={error ?? "Gagal memuat statistik."} onRetry={refetch} />;
  const tiles = [
    { icon: Users, label: "Total pengguna", value: data.total_users, sub: `+${data.new_users_7d} dalam 7 hari` },
    { icon: Activity, label: "Aktif 7 hari", value: data.active_users_7d, sub: `${data.active_users_30d} aktif 30 hari` },
    { icon: BookOpenCheck, label: "Pelajaran selesai", value: data.lessons_completed, sub: "seluruh pengguna" },
    { icon: Zap, label: "Total XP", value: data.total_xp, sub: "diberikan server" },
    { icon: Target, label: "Akurasi jawaban", value: `${data.accuracy}%`, sub: `${data.attempts_total} percobaan` },
  ];
  return (
    <div className="space-y-5">
      <PageHeader title="Dashboard Admin" subtitle="Ringkasan penggunaan Nippongo." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tiles.map((t) => (<Card key={t.label}><t.icon className="h-6 w-6 text-brand" /><p className="mt-2 text-3xl font-black">{t.value}</p><p className="text-sm font-bold">{t.label}</p><p className="text-xs text-muted">{t.sub}</p></Card>))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardTitle>Pendaftar baru (14 hari)</CardTitle><div className="mt-4"><MiniBars data={data.signups_by_day} label="Pendaftar per hari" /></div></Card>
        <Card><CardTitle>Pengguna aktif harian (14 hari)</CardTitle><div className="mt-4"><MiniBars data={data.active_by_day} label="Pengguna aktif per hari" /></div></Card>
      </div>
      <Card>
        <CardTitle>Kelola konten</CardTitle>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ADMIN_NAV.filter((n) => n.href !== "/admin").map((n) => (<Link key={n.href} href={n.href} className="flex items-center gap-3 rounded-xl border border-line p-3 font-bold hover:bg-slate-50"><n.icon className="h-5 w-5 text-brand" />{n.label}</Link>))}
        </div>
      </Card>
    </div>
  );
}

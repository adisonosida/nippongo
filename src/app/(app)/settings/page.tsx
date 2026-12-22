"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { CloudDownload, Database, KeyRound, RefreshCw, Trash2, LogOut } from "lucide-react";
import { PageHeader, PageSkeleton, Badge } from "@/components/ui/misc";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Switch } from "@/components/ui/form";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { InstallButton } from "@/components/shared/install-button";
import { Progress } from "@/components/ui/misc";
import { useSettings } from "@/hooks/use-settings";
import { useSyncStatus } from "@/hooks/use-sync";
import { useOnline } from "@/hooks/use-online";
import { useAuth } from "@/lib/auth/auth-context";
import { useToast } from "@/components/ui/toast";
import { downloadAllContent, getDownloadMeta } from "@/services/content";
import { clearContentStore } from "@/lib/offline/content-store";
import { deleteAllLocalData, deleteUserData, outboxList, type OutboxItem } from "@/lib/offline/user-store";
import { getSupabase } from "@/lib/supabase/client";
import { passwordRule } from "@/lib/validation";
import { useQuery } from "@/hooks/use-query";

function Row({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0"><p className="font-bold">{title}</p>{desc && <p className="text-sm text-muted">{desc}</p>}</div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const toast = useToast();
  const online = useOnline();
  const { user, signOut } = useAuth();
  const { settings, loading, update } = useSettings();
  const sync = useSyncStatus();
  const meta = useQuery(getDownloadMeta, []);
  const [dl, setDl] = React.useState<{ done: number; total: number; label: string } | null>(null);
  const [failedItems, setFailedItems] = React.useState<OutboxItem[]>([]);
  const [pw, setPw] = React.useState({ a: "", b: "" });
  const [pwErr, setPwErr] = React.useState<string | null>(null);
  const [confirm, setConfirm] = React.useState<null | "cache" | "all">(null);

  React.useEffect(() => { if (user) void outboxList(user.id).then((l) => setFailedItems(l.filter((i) => i.status === "failed"))); }, [user, sync.failed, sync.pending]);

  if (loading || !user) return <PageSkeleton />;

  const save = async (patch: Parameters<typeof update>[0]) => {
    try { await update(patch); } catch (e) { toast.error("Gagal menyimpan pengaturan", navigator.onLine ? (e instanceof Error ? e.message : undefined) : "Anda sedang offline."); }
  };

  const download = async () => {
    setDl({ done: 0, total: 1, label: "mulai" });
    try {
      const m = await downloadAllContent((done, total, label) => setDl({ done, total, label }));
      toast.success("Materi offline siap", `${m.counts.lessons ?? 0} pelajaran, ${m.counts.exercises ?? 0} soal, ${m.counts.vocabulary ?? 0} kosakata tersimpan.`);
      meta.refetch();
    } catch (e) { toast.error("Unduhan gagal", e instanceof Error ? e.message : undefined); }
    finally { setDl(null); }
  };

  const changePw = async () => {
    setPwErr(null);
    const ok = passwordRule.safeParse(pw.a);
    if (!ok.success) return setPwErr(ok.error.issues[0].message);
    if (pw.a !== pw.b) return setPwErr("Konfirmasi kata sandi tidak sama.");
    const { error } = await getSupabase().auth.updateUser({ password: pw.a });
    if (error) return setPwErr(error.message);
    setPw({ a: "", b: "" });
    toast.success("Kata sandi diperbarui");
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Pengaturan" />

      <Card>
        <CardTitle>Belajar</CardTitle>
        <div className="divide-y divide-line">
          <Row title="Target XP harian" desc="Dipakai untuk bilah target di dashboard.">
            <Select value={settings.daily_goal_xp} onChange={(e) => save({ daily_goal_xp: Number(e.target.value) })} className="w-28" aria-label="Target XP harian">
              {[10, 20, 30, 50, 100, 200].map((n) => <option key={n} value={n}>{n} XP</option>)}
            </Select>
          </Row>
          <Row title="Tampilkan romaji" desc="Cara baca huruf latin di kartu materi dan kosakata."><Switch label="Tampilkan romaji" checked={settings.show_romaji} onChange={(v) => save({ show_romaji: v })} /></Row>
          <Row title="Efek suara" desc="Bunyi saat jawaban benar/salah."><Switch label="Efek suara" checked={settings.sound_enabled} onChange={(v) => save({ sound_enabled: v })} /></Row>
          <Row title="Pelafalan otomatis" desc="Memutar suara pada soal mendengarkan (suara bawaan perangkat)."><Switch label="Pelafalan otomatis" checked={settings.tts_enabled} onChange={(v) => save({ tts_enabled: v })} /></Row>
          <Row title="Tampil di papan peringkat" desc="Jika dimatikan, Anda tidak muncul di daftar publik."><Switch label="Tampil di papan peringkat" checked={settings.show_on_leaderboard} onChange={(v) => save({ show_on_leaderboard: v })} /></Row>
        </div>
      </Card>

      <Card id="sinkronisasi">
        <CardTitle className="flex items-center gap-2"><RefreshCw className="h-5 w-5" />Sinkronisasi &amp; offline</CardTitle>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <Badge tone={online ? "green" : "gold"}>{online ? "Online" : "Offline"}</Badge>
          <Badge>{sync.pending} menunggu</Badge>
          <Badge tone={sync.failed ? "red" : "gray"}>{sync.failed} gagal</Badge>
          {sync.lastSyncAt && <span className="text-xs text-muted">Terakhir sinkron {new Date(sync.lastSyncAt).toLocaleTimeString("id-ID")}</span>}
        </div>
        {sync.lastError && <p className="mt-2 text-sm text-amber-700">{sync.lastError}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={sync.syncNow} loading={sync.syncing} disabled={!online || sync.pending === 0}>Sinkronkan sekarang</Button>
          {sync.failed > 0 && <><Button size="sm" variant="outline" onClick={sync.retry}>Coba ulang yang gagal</Button><Button size="sm" variant="ghost" onClick={sync.discard}>Buang yang gagal</Button></>}
        </div>
        {failedItems.length > 0 && (
          <ul className="mt-3 space-y-1 text-xs text-sakura">{failedItems.map((i) => <li key={i.id}>• {i.label ?? i.kind}: {i.error}</li>)}</ul>
        )}
        <hr className="my-4 border-line" />
        <Row title="Unduh materi untuk offline" desc={meta.data ? `Terakhir diunduh ${new Date(meta.data.at).toLocaleString("id-ID")} · ${meta.data.counts.lessons ?? 0} pelajaran, ${meta.data.counts.vocabulary ?? 0} kosakata, ${meta.data.counts.kanji ?? 0} kanji` : "Belum diunduh. Teks materi saja (±2 MB), tanpa gambar/audio."}>
          <Button size="sm" onClick={download} loading={!!dl} disabled={!online}><CloudDownload className="h-4 w-4" />{meta.data ? "Perbarui" : "Unduh"}</Button>
        </Row>
        {dl && <div className="mt-1"><Progress value={(dl.done / dl.total) * 100} label="Unduhan" /><p className="mt-1 text-xs text-muted">Mengunduh {dl.label}…</p></div>}
        <Row title="Pasang sebagai aplikasi" desc="Buka dari layar utama, layar penuh, dan lebih cepat."><InstallButton size="sm" /></Row>
      </Card>

      <Card>
        <CardTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5" />Keamanan</CardTitle>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Kata sandi baru" htmlFor="npw"><Input id="npw" type="password" autoComplete="new-password" value={pw.a} onChange={(e) => setPw((p) => ({ ...p, a: e.target.value }))} /></Field>
          <Field label="Ulangi kata sandi" htmlFor="npw2"><Input id="npw2" type="password" autoComplete="new-password" value={pw.b} onChange={(e) => setPw((p) => ({ ...p, b: e.target.value }))} /></Field>
        </div>
        {pwErr && <p role="alert" className="mt-2 text-sm font-semibold text-sakura">{pwErr}</p>}
        <Button className="mt-3" size="sm" onClick={changePw} disabled={!pw.a}>Ubah kata sandi</Button>
      </Card>

      <Card>
        <CardTitle className="flex items-center gap-2"><Database className="h-5 w-5" />Data di perangkat ini</CardTitle>
        <p className="mt-2 text-sm text-muted">Data offline disimpan per akun di IndexedDB. Token login dikelola Supabase dan <b>tidak</b> disimpan di cache aplikasi.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setConfirm("cache")}><Trash2 className="h-4 w-4" />Hapus materi offline</Button>
          <Button size="sm" variant="danger" onClick={() => setConfirm("all")}><Trash2 className="h-4 w-4" />Hapus semua data lokal</Button>
          <Button size="sm" variant="outline" onClick={async () => { await signOut(); router.replace("/login"); }}><LogOut className="h-4 w-4" />Keluar</Button>
        </div>
      </Card>

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent title={confirm === "all" ? "Hapus semua data lokal?" : "Hapus materi offline?"} description={confirm === "all" ? "Antrean sinkronisasi yang belum terkirim ikut terhapus." : "Materi dapat diunduh lagi kapan saja."}>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button variant="danger" onClick={async () => {
              if (confirm === "all") { await deleteUserData(user.id); await deleteAllLocalData(); } else await clearContentStore();
              setConfirm(null); meta.refetch(); sync.syncNow(); toast.success("Data lokal dihapus");
            }}>Ya, hapus</Button>
            <Button variant="outline" onClick={() => setConfirm(null)}>Batal</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

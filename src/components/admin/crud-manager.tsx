"use client";
import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { PageHeader, ErrorState, EmptyState, Badge, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, Select, Switch, Textarea } from "@/components/ui/form";
import { Pager } from "@/components/shared/pager";
import { getSupabase } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toast";
import { useQuery } from "@/hooks/use-query";

export type Row = Record<string, unknown> & { id: string };

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "select" | "checkbox" | "json" | "lines";
  required?: boolean;
  min?: number;
  max?: number;
  maxLength?: number;
  pattern?: RegExp;
  patternMessage?: string;
  hint?: string;
  options?: { value: string; label: string }[];
  /** opsi dimuat dari tabel lain (FK) */
  optionsFrom?: { table: string; value?: string; label: string; orderBy?: string };
  defaultValue?: unknown;
  /** sembunyikan di form tambah/ubah */
  hidden?: boolean;
  /** hanya boleh diisi saat membuat */
  createOnly?: boolean;
  nullable?: boolean;
  /** kolom lebar penuh */
  full?: boolean;
};

export type ColumnDef = { key: string; label: string; render?: (row: Row, ctx: { lookups: Record<string, Record<string, string>> }) => React.ReactNode; className?: string };

export interface FilterDef { name: string; label: string; column: string; options?: { value: string; label: string }[]; optionsFrom?: FieldDef["optionsFrom"] }

export interface CrudProps {
  table: string;
  title: string;
  subtitle?: string;
  singular: string;
  columns: ColumnDef[];
  fields: FieldDef[];
  searchColumns?: string[];
  orderBy?: { column: string; ascending?: boolean }[];
  filters?: FilterDef[];
  pageSize?: number;
  select?: string;
  /** terakhir sebelum disimpan: ubah payload (mis. hitung kolom turunan) */
  beforeSave?: (payload: Record<string, unknown>, isNew: boolean) => Record<string, unknown>;
  canCreate?: boolean;
  canDelete?: boolean;
  deleteWarning?: string;
}

/** Muat opsi (id → label) dari tabel lain, dipakai untuk FK select dan label kolom. */
export function useLookup(spec?: FieldDef["optionsFrom"]) {
  return useQuery(async () => {
    if (!spec) return [] as { value: string; label: string }[];
    const vcol = spec.value ?? "id";
    const { data, error } = await getSupabase().from(spec.table).select(`${vcol},${spec.label}`).order(spec.orderBy ?? spec.label).limit(1000);
    if (error) throw new Error(error.message);
    return ((data ?? []) as unknown as Record<string, unknown>[]).map((r) => ({ value: String(r[vcol]), label: String(r[spec.label] ?? r[vcol]) }));
  }, [spec?.table, spec?.label]);
}

function buildSchema(fields: FieldDef[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const f of fields) {
    if (f.hidden) continue;
    let s: z.ZodType;
    switch (f.type) {
      case "number": {
        let n = z.coerce.number({ message: "Harus berupa angka." }).int("Harus bilangan bulat.");
        if (f.min !== undefined) n = n.min(f.min, `Minimal ${f.min}.`);
        if (f.max !== undefined) n = n.max(f.max, `Maksimal ${f.max}.`);
        s = f.required === false || f.nullable ? z.union([z.literal(""), n]) : n;
        break;
      }
      case "checkbox": s = z.boolean(); break;
      case "json":
        s = z.string().superRefine((v, ctx) => { try { JSON.parse(v || "null"); } catch { ctx.addIssue({ code: "custom", message: "JSON tidak valid." }); } });
        break;
      case "lines": s = z.string(); break;
      default: {
        let t = z.string().trim();
        if (f.required) t = t.min(1, `${f.label} wajib diisi.`);
        if (f.maxLength) t = t.max(f.maxLength, `Maksimal ${f.maxLength} karakter.`);
        if (f.pattern) t = t.regex(f.pattern, f.patternMessage ?? "Format tidak valid.");
        s = t;
      }
    }
    shape[f.name] = s;
  }
  return z.object(shape);
}

function toForm(fields: FieldDef[], row: Row | null): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const f of fields) {
    if (f.hidden) continue;
    const v = row ? row[f.name] : f.defaultValue;
    if (f.type === "checkbox") o[f.name] = Boolean(v ?? false);
    else if (f.type === "json") o[f.name] = JSON.stringify(v ?? (f.defaultValue ?? []), null, 2);
    else if (f.type === "lines") o[f.name] = Array.isArray(v) ? (v as string[]).join("\n") : "";
    else if (f.type === "number") o[f.name] = v === null || v === undefined ? "" : String(v);
    else o[f.name] = v === null || v === undefined ? "" : String(v);
  }
  return o;
}

function fromForm(fields: FieldDef[], v: Record<string, unknown>): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const f of fields) {
    if (f.hidden) continue;
    const x = v[f.name];
    if (f.type === "json") o[f.name] = JSON.parse((x as string) || "null");
    else if (f.type === "lines") o[f.name] = String(x ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
    else if (f.type === "number") o[f.name] = x === "" || x === null ? null : Number(x);
    else if (f.type === "checkbox") o[f.name] = Boolean(x);
    else if (typeof x === "string") o[f.name] = f.nullable && x.trim() === "" ? null : x.trim();
    else o[f.name] = x;
  }
  return o;
}

function FieldInput({ f, form, lookups }: { f: FieldDef; form: ReturnType<typeof useForm<Record<string, unknown>>>; lookups: Record<string, { value: string; label: string }[]> }) {
  const { register, formState: { errors }, watch, setValue } = form;
  const err = errors[f.name]?.message as string | undefined;
  const opts = f.options ?? lookups[f.name] ?? [];
  let control: React.ReactNode;
  if (f.type === "textarea") control = <Textarea id={`f-${f.name}`} aria-invalid={!!err} {...register(f.name)} />;
  else if (f.type === "json") control = <Textarea id={`f-${f.name}`} className="min-h-40 font-mono text-xs" aria-invalid={!!err} {...register(f.name)} />;
  else if (f.type === "lines") control = <Textarea id={`f-${f.name}`} className="min-h-20" aria-invalid={!!err} {...register(f.name)} />;
  else if (f.type === "number") control = <Input id={`f-${f.name}`} inputMode="numeric" aria-invalid={!!err} {...register(f.name)} />;
  else if (f.type === "select") control = (
    <Select id={`f-${f.name}`} aria-invalid={!!err} {...register(f.name)}>
      {(!f.required || f.nullable) && <option value="">— pilih —</option>}
      {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </Select>
  );
  else if (f.type === "checkbox") control = <Switch label={f.label} checked={Boolean(watch(f.name))} onChange={(v) => setValue(f.name, v, { shouldDirty: true })} />;
  else control = <Input id={`f-${f.name}`} aria-invalid={!!err} {...register(f.name)} />;
  return <div className={f.full || f.type === "textarea" || f.type === "json" || f.type === "lines" ? "sm:col-span-2" : ""}><Field label={f.label} htmlFor={`f-${f.name}`} error={err} hint={f.hint}>{control}</Field></div>;
}

export function CrudManager(p: CrudProps) {
  const toast = useToast();
  const pageSize = p.pageSize ?? 15;
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [debounced, setDebounced] = React.useState("");
  const [filterVals, setFilterVals] = React.useState<Record<string, string>>({});
  const [editing, setEditing] = React.useState<Row | "new" | null>(null);
  const [deleting, setDeleting] = React.useState<Row | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => { const t = setTimeout(() => { setDebounced(search.trim()); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);

  const list = useQuery(async () => {
    let q = getSupabase().from(p.table).select(p.select ?? "*", { count: "exact" });
    for (const f of p.filters ?? []) if (filterVals[f.name]) q = q.eq(f.column, filterVals[f.name]);
    if (debounced && p.searchColumns?.length) {
      const term = debounced.replace(/[,()%]/g, " ");
      q = q.or(p.searchColumns.map((c) => `${c}.ilike.%${term}%`).join(","));
    }
    for (const o of p.orderBy ?? [{ column: "created_at", ascending: false }]) q = q.order(o.column, { ascending: o.ascending ?? true });
    const from = (page - 1) * pageSize;
    const { data, error, count } = await q.range(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    return { rows: (data ?? []) as unknown as Row[], total: count ?? 0 };
  }, [p.table, page, debounced, JSON.stringify(filterVals)]);

  // lookup untuk field & filter & label kolom
  const lk = p.fields.filter((f) => f.optionsFrom);
  const l0 = useLookup(lk[0]?.optionsFrom); const l1 = useLookup(lk[1]?.optionsFrom); const l2 = useLookup(lk[2]?.optionsFrom);
  const lookups: Record<string, { value: string; label: string }[]> = {};
  [l0, l1, l2].forEach((l, i) => { if (lk[i]) lookups[lk[i].name] = l.data ?? []; });
  const f0 = useLookup(p.filters?.[0]?.optionsFrom); const f1 = useLookup(p.filters?.[1]?.optionsFrom);
  const filterOpts = (i: number) => (p.filters?.[i]?.options ?? (i === 0 ? f0.data : f1.data) ?? []);
  const labelMaps: Record<string, Record<string, string>> = {};
  for (const [name, opts] of Object.entries(lookups)) labelMaps[name] = Object.fromEntries(opts.map((o) => [o.value, o.label]));

  const schema = React.useMemo(() => buildSchema(p.fields), [p.fields]);
  const form = useForm<Record<string, unknown>>({ resolver: zodResolver(schema) as unknown as Resolver<Record<string, unknown>> });

  const openEditor = (row: Row | "new") => {
    form.reset(toForm(p.fields, row === "new" ? null : row));
    setEditing(row);
  };

  const submit = form.handleSubmit(async (values) => {
    const isNew = editing === "new";
    let payload = fromForm(p.fields.filter((f) => !(f.createOnly && !isNew)), values);
    if (p.beforeSave) {
      try { payload = p.beforeSave(payload, isNew); } catch (e) { return toast.error("Data tidak valid", e instanceof Error ? e.message : undefined); }
    }
    setBusy(true);
    const sb = getSupabase();
    const { error } = isNew ? await sb.from(p.table).insert(payload) : await sb.from(p.table).update(payload).eq("id", (editing as Row).id);
    setBusy(false);
    if (error) {
      const msg = error.code === "23505" ? "Data dengan nilai unik yang sama sudah ada." : error.code === "23503" ? "Referensi data tidak valid." : error.code === "42501" ? "Ditolak: Anda bukan admin." : error.message;
      return toast.error("Gagal menyimpan", msg);
    }
    toast.success(isNew ? `${p.singular} ditambahkan` : `${p.singular} diperbarui`);
    setEditing(null);
    list.refetch();
  });

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const { error } = await getSupabase().from(p.table).delete().eq("id", deleting.id);
    setBusy(false);
    if (error) return toast.error("Gagal menghapus", error.code === "23503" ? "Data masih dipakai oleh data lain." : error.message);
    toast.success(`${p.singular} dihapus`);
    setDeleting(null);
    list.refetch();
  };

  const total = list.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <PageHeader title={p.title} subtitle={p.subtitle} action={p.canCreate === false ? undefined : <Button onClick={() => openEditor("new")}><Plus className="h-4 w-4" />Tambah {p.singular}</Button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        {p.searchColumns?.length ? (
          <div className="relative min-w-52 flex-1"><Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari…" className="pl-10" aria-label={`Cari ${p.title}`} /></div>
        ) : null}
        {(p.filters ?? []).map((f, i) => (
          <Select key={f.name} value={filterVals[f.name] ?? ""} onChange={(e) => { setFilterVals((v) => ({ ...v, [f.name]: e.target.value })); setPage(1); }} className="w-full sm:w-56" aria-label={f.label}>
            <option value="">{f.label}: semua</option>
            {filterOpts(i).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        ))}
      </div>

      {list.loading ? <div className="space-y-2"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" /></div>
        : list.error || !list.data ? <ErrorState message={list.error ?? "Gagal memuat data."} onRetry={list.refetch} />
        : list.data.rows.length === 0 ? <EmptyState title={`Belum ada ${p.singular.toLowerCase()}`}>Tekan “Tambah {p.singular}” untuk membuat yang pertama.</EmptyState>
        : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-extrabold uppercase tracking-wide text-muted">
                <tr>{p.columns.map((c) => <th key={c.key} className="px-3 py-3">{c.label}</th>)}<th className="px-3 py-3 text-right">Aksi</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.data.rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    {p.columns.map((c) => (
                      <td key={c.key} className={`max-w-[18rem] px-3 py-2.5 align-top ${c.className ?? ""}`}>
                        {c.render ? c.render(r, { lookups: labelMaps }) : <span className="line-clamp-2 break-words">{String(r[c.key] ?? "—")}</span>}
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-3 py-2.5 text-right">
                      <Button variant="ghost" size="icon" aria-label={`Ubah ${p.singular}`} onClick={() => openEditor(r)}><Pencil className="h-4 w-4" /></Button>
                      {p.canDelete === false ? null : <Button variant="ghost" size="icon" aria-label={`Hapus ${p.singular}`} onClick={() => setDeleting(r)}><Trash2 className="h-4 w-4 text-sakura" /></Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      <Pager page={page} pageCount={pageCount} onPage={setPage} total={total} />

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent title={editing === "new" ? `Tambah ${p.singular}` : `Ubah ${p.singular}`} wide>
          <form onSubmit={submit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              {p.fields.filter((f) => !f.hidden && !(f.createOnly && editing !== "new")).map((f) => <FieldInput key={f.name} f={f} form={form} lookups={lookups} />)}
            </div>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Batal</Button>
              <Button type="submit" loading={busy}>Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent title={`Hapus ${p.singular}?`} description={p.deleteWarning ?? "Tindakan ini tidak dapat dibatalkan."}>
          <p className="mb-4 text-sm">{p.deleteWarning ?? "Data yang terhubung (mis. progres pengguna) dapat ikut terhapus."}</p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="outline" onClick={() => setDeleting(null)}>Batal</Button><Button variant="danger" loading={busy} onClick={confirmDelete}>Ya, hapus</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export const PublishedBadge = ({ on }: { on: unknown }) => <Badge tone={on ? "green" : "gray"}>{on ? "Terbit" : "Draf"}</Badge>;

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Pager({ page, pageCount, onPage, total }: { page: number; pageCount: number; onPage: (p: number) => void; total: number }) {
  if (pageCount <= 1) return <p className="mt-3 text-center text-xs text-muted">{total} data</p>;
  return (
    <div className="mt-4 flex items-center justify-between gap-2">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft className="h-4 w-4" />Sebelumnya</Button>
      <span className="text-xs font-bold text-muted">Hal. {page} / {pageCount} · {total} data</span>
      <Button variant="outline" size="sm" disabled={page >= pageCount} onClick={() => onPage(page + 1)}>Berikutnya<ChevronRight className="h-4 w-4" /></Button>
    </div>
  );
}

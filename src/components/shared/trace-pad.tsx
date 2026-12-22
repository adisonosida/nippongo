"use client";
import * as React from "react";
import { Eraser, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Kanvas latihan menulis: panduan huruf samar + goresan bebas. Penilaian dilakukan mandiri (tanpa pengenalan otomatis). */
export function TracePad({ char, size = 280 }: { char: string; size?: number }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const drawing = React.useRef(false);
  const last = React.useRef<{ x: number; y: number } | null>(null);
  const [guide, setGuide] = React.useState(true);
  const [dim, setDim] = React.useState(size);
  const wrapRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setDim(Math.min(size, Math.floor(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [size]);

  const clear = React.useCallback(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx?.clearRect(0, 0, c.width, c.height);
  }, []);

  React.useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = dim * dpr;
    c.height = dim * dpr;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineWidth = Math.max(8, dim / 22);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1f2937";
  }, [dim, char]);

  React.useEffect(() => { clear(); }, [char, clear]);

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = pos(e);
    const ctx = ref.current!.getContext("2d")!;
    ctx.beginPath();
    ctx.arc(last.current.x, last.current.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fillStyle = "#1f2937";
    ctx.fill();
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current || !last.current) return;
    const p = pos(e);
    const ctx = ref.current!.getContext("2d")!;
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };
  const up = () => { drawing.current = false; last.current = null; };

  return (
    <div className="w-full">
      <div ref={wrapRef} className="mx-auto w-full" style={{ maxWidth: size }}>
        <div className="relative overflow-hidden rounded-2xl border-2 border-line bg-white" style={{ width: dim, height: dim }}>
          {/* garis bantu */}
          <svg className="pointer-events-none absolute inset-0" width={dim} height={dim} aria-hidden>
            <line x1={dim / 2} y1="0" x2={dim / 2} y2={dim} stroke="#e5e7eb" strokeDasharray="6 6" />
            <line x1="0" y1={dim / 2} x2={dim} y2={dim / 2} stroke="#e5e7eb" strokeDasharray="6 6" />
          </svg>
          {guide && (
            <span className="jp pointer-events-none absolute inset-0 flex select-none items-center justify-center font-black text-slate-200" style={{ fontSize: dim * 0.75, lineHeight: 1 }} aria-hidden>{char}</span>
          )}
          <canvas
            ref={ref}
            style={{ width: dim, height: dim, touchAction: "none" }}
            className="absolute inset-0 cursor-crosshair"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            role="img"
            aria-label={`Area menulis huruf ${char}`}
          />
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        <Button variant="outline" size="sm" onClick={clear}><Eraser className="h-4 w-4" />Hapus</Button>
        <Button variant="outline" size="sm" onClick={() => setGuide((g) => !g)}>{guide ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}{guide ? "Sembunyikan panduan" : "Tampilkan panduan"}</Button>
      </div>
      <p className="mt-2 text-center text-xs text-muted">Tulis mengikuti panduan, lalu bandingkan sendiri. Aplikasi tidak menilai bentuk goresan.</p>
    </div>
  );
}

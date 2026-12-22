"use client";
import * as React from "react";
import { BookmarkPlus, Check } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";

/** Menambahkan kata/kanji ke antrean ulasan (SRS) secara manual. */
export function SrsAddButton({ type, id }: { type: "vocabulary" | "kanji"; id: string }) {
  const toast = useToast();
  const [state, setState] = React.useState<"idle" | "busy" | "done">("idle");
  return (
    <Button variant="soft" size="sm" disabled={state !== "idle"} onClick={async () => {
      setState("busy");
      const { error } = await getSupabase().rpc("enroll_srs", { p_item_type: type, p_item_id: id });
      if (error) { setState("idle"); return toast.error("Gagal menambahkan", navigator.onLine ? error.message : "Anda sedang offline."); }
      setState("done");
      toast.success("Ditambahkan ke ulasan", "Kartu akan muncul di Ulasan Hari Ini.");
    }}>
      {state === "done" ? <><Check className="h-4 w-4" />Masuk ulasan</> : <><BookmarkPlus className="h-4 w-4" />Tambah ke ulasan</>}
    </Button>
  );
}

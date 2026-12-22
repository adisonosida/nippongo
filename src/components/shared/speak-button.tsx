"use client";
import * as React from "react";
import { Volume2 } from "lucide-react";
import { speak, ttsSupported } from "@/lib/tts";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";

export function SpeakButton({ text, className, label = "Dengarkan" }: { text: string; className?: string; label?: string }) {
  const toast = useToast();
  const ok = React.useSyncExternalStore(() => () => undefined, ttsSupported, () => false);
  if (!ok) return null;
  return (
    <button
      type="button"
      aria-label={`${label}: ${text}`}
      onClick={(e) => {
        e.stopPropagation();
        if (!speak(text)) toast.info("Suara tidak tersedia", "Perangkat/peramban Anda tidak mendukung pelafalan bahasa Jepang.");
      }}
      className={cn("inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-brand-dark hover:bg-emerald-100", className)}
    >
      <Volume2 className="h-5 w-5" />
    </button>
  );
}

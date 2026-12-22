import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function Logo({ className, size = 36 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#38A169" />
      <circle cx="32" cy="30" r="15" fill="#FFF9ED" />
      <circle cx="32" cy="30" r="9" fill="#E85D5D" />
      <path d="M12 50c6-4 10-4 14 0s10 4 14 0 8-4 12 0" stroke="#FFF9ED" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Brand({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 font-black tracking-tight", className)} aria-label="Nippongo">
      <Logo />
      <span className="text-xl">Nippon<span className="text-brand">go</span></span>
    </Link>
  );
}

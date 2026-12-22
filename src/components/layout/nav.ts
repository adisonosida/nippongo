import {
  LayoutDashboard, Map, BookOpen, Languages, Library, FileText, Brain, GraduationCap, Dumbbell, RotateCcw,
  BarChart3, Trophy, Medal, User, Settings, Users, FolderTree, Layers, ListChecks, ShieldCheck, Type, LineChart, Home,
  type LucideIcon,
} from "lucide-react";

export interface NavItem { href: string; label: string; icon: LucideIcon; short?: string }

export const USER_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/path", label: "Jalur Belajar", icon: Map, short: "Belajar" },
  { href: "/review", label: "Ulasan Hari Ini", icon: RotateCcw, short: "Ulasan" },
  { href: "/practice", label: "Latihan", icon: Dumbbell },
  { href: "/hiragana", label: "Hiragana", icon: Languages },
  { href: "/katakana", label: "Katakana", icon: Type },
  { href: "/vocabulary", label: "Kosakata", icon: Library },
  { href: "/grammar", label: "Tata Bahasa", icon: FileText },
  { href: "/kanji", label: "Kanji", icon: Brain },
  { href: "/jlpt", label: "Persiapan JLPT", icon: GraduationCap },
  { href: "/progress", label: "Kemajuan", icon: BarChart3 },
  { href: "/achievements", label: "Pencapaian", icon: Trophy },
  { href: "/leaderboard", label: "Papan Peringkat", icon: Medal },
  { href: "/profile", label: "Profil", icon: User },
  { href: "/settings", label: "Pengaturan", icon: Settings },
];

/** Menu bawah (mobile): 4 tab utama + "Lainnya" */
export const BOTTOM_NAV: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/path", label: "Belajar", icon: Map },
  { href: "/review", label: "Ulasan", icon: RotateCcw },
  { href: "/practice", label: "Latihan", icon: Dumbbell },
];

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Pengguna", icon: Users },
  { href: "/admin/courses", label: "Kursus", icon: FolderTree },
  { href: "/admin/units", label: "Unit", icon: Layers },
  { href: "/admin/lessons", label: "Pelajaran", icon: BookOpen },
  { href: "/admin/exercises", label: "Latihan Soal", icon: ListChecks },
  { href: "/admin/vocabulary", label: "Kosakata", icon: Library },
  { href: "/admin/grammar", label: "Tata Bahasa", icon: FileText },
  { href: "/admin/kanji", label: "Kanji", icon: Brain },
  { href: "/admin/achievements", label: "Pencapaian", icon: Trophy },
  { href: "/admin/analytics", label: "Analitik Belajar", icon: LineChart },
];

export { ShieldCheck };

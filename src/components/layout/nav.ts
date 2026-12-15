import {
  BarChart3,
  BookOpen,
  Dumbbell,
  FileWarning,
  FileJson,
  FolderTree,
  GraduationCap,
  LayoutDashboard,
  Library,
  Languages,
  ListChecks,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };
export type LearnerNavKey = "dashboard" | "vocabulary" | "grammar" | "exceptions" | "lessons" | "practice" | "resources" | "statistics";

/** O'quvchi menyusi: nomlari tarjima fayllaridan olinadi (nav.<key>). Tartib — o'quv yo'li bo'yicha. */
export const learnerNav: { href: string; key: LearnerNavKey; icon: LucideIcon }[] = [
  { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/lessons", key: "lessons", icon: GraduationCap },
  { href: "/vocabulary", key: "vocabulary", icon: Languages },
  { href: "/grammar", key: "grammar", icon: BookOpen },
  { href: "/exceptions", key: "exceptions", icon: FileWarning },
  { href: "/practice", key: "practice", icon: Dumbbell },
  { href: "/resources", key: "resources", icon: Library },
  { href: "/statistics", key: "statistics", icon: BarChart3 },
];

export const adminNav: NavItem[] = [
  { href: "/admin", label: "Umumiy ko'rinish", icon: LayoutDashboard },
  { href: "/admin/users", label: "Foydalanuvchilar", icon: Users },
  { href: "/admin/vocabulary", label: "Lug'at", icon: Languages },
  { href: "/admin/grammar", label: "Grammatika", icon: BookOpen },
  { href: "/admin/exceptions", label: "Istisnolar", icon: FileWarning },
  { href: "/admin/lessons", label: "Darslar", icon: GraduationCap },
  { href: "/admin/exercises", label: "Mashqlar", icon: ListChecks },
  { href: "/admin/resources", label: "Manbalar", icon: Library },
  { href: "/admin/categories", label: "Kategoriyalar", icon: FolderTree },
  { href: "/admin/import", label: "Import / eksport", icon: FileJson },
];

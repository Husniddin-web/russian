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

export const learnerNav: NavItem[] = [
  { href: "/dashboard", label: "Bosh sahifa", icon: LayoutDashboard },
  { href: "/vocabulary", label: "Lug'at", icon: Languages },
  { href: "/grammar", label: "Grammatika", icon: BookOpen },
  { href: "/exceptions", label: "Istisnolar", icon: FileWarning },
  { href: "/lessons", label: "Darslar", icon: GraduationCap },
  { href: "/practice", label: "Mashqlar", icon: Dumbbell },
  { href: "/resources", label: "Manbalar", icon: Library },
  { href: "/statistics", label: "Statistika", icon: BarChart3 },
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
  { href: "/admin/import", label: "JSON import / eksport", icon: FileJson },
];

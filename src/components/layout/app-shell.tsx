"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  DoorOpen,
  Download,
  GraduationCap,
  LayoutDashboard,
  UserRoundCheck,
  UsersRound
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/teachers", label: "Giang vien", icon: UserRoundCheck },
  { href: "/students", label: "Hoc vien", icon: GraduationCap },
  { href: "/rooms", label: "Phong hoc", icon: DoorOpen },
  { href: "/courses", label: "Khoa hoc", icon: BookOpen },
  { href: "/schedules", label: "Lich hoc", icon: CalendarDays },
  { href: "/enrollments", label: "Dang ky", icon: UsersRound },
  { href: "/export", label: "Export CSV", icon: Download }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:block">
        <div className="mb-7">
          <p className="text-lg font-semibold text-slate-950">SASUCO</p>
          <p className="text-sm text-slate-500">Quan ly trung tam dao tao</p>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950",
                  active && "bg-slate-900 text-white hover:bg-slate-900 hover:text-white"
                )}
                href={item.href}
                key={item.href}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <p className="text-base font-semibold text-slate-950">SASUCO</p>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {navItems.map((item) => (
              <Link
                className={cn(
                  "whitespace-nowrap rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-600",
                  pathname === item.href && "border-slate-900 bg-slate-900 text-white"
                )}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </header>
        <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

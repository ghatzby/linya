"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  CalendarDays,
  Heart,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/types/database";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dates", label: "Dates", icon: CalendarDays },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface AppShellProps {
  children: React.ReactNode;
  user: Profile;
  householdName?: string;
}

export function AppShell({ children, user, householdName }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const initials = (user.full_name || user.email)
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-gradient min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/40 bg-white/50 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-violet-500 shadow-lg shadow-rose-500/20 transition-transform group-hover:scale-105">
              <Heart className="h-4 w-4 text-white fill-white" />
            </div>
            <div>
              <span className="text-lg font-semibold tracking-tight text-stone-900">
                DateKeeper
              </span>
              {householdName && (
                <p className="text-xs text-stone-500 hidden sm:block">
                  {householdName}
                </p>
              )}
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all",
                    active
                      ? "bg-white/80 text-stone-900 shadow-sm"
                      : "text-stone-500 hover:text-stone-900 hover:bg-white/50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Button size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/dates/new">
                <Plus className="h-4 w-4" />
                Add Date
              </Link>
            </Button>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-violet-400 text-xs font-semibold text-white">
              {initials}
            </div>
            <button
              onClick={handleSignOut}
              className="rounded-lg p-2 text-stone-400 hover:bg-white/60 hover:text-stone-600 transition-colors"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="flex md:hidden border-t border-white/30 px-2 py-2 gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-xs font-medium transition-all min-w-[64px]",
                  active
                    ? "bg-white/80 text-stone-900"
                    : "text-stone-500"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>

      <Link
        href="/dates/new"
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-rose-500 to-violet-500 text-white shadow-xl shadow-rose-500/30 transition-transform hover:scale-105 active:scale-95 sm:hidden"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </div>
  );
}

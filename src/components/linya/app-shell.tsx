"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Globe2, Heart, Home, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { LinyaLogo } from "./linya-logo";

const navItems = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/support", label: "Support", icon: Heart },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/universe", label: "Universe", icon: Globe2 },
  { href: "/profile", label: "Profile", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-gradient flex min-h-screen flex-col">
      <header className="leather-header sticky top-0 z-40">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <LinyaLogo size="sm" onDark />
          <p className="hidden font-display text-xs italic text-paper-aged/70 sm:block">
            Every change has a story.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-3 py-5 pb-24 sm:px-4">
        {children}
      </main>

      <nav className="leather-nav fixed bottom-0 left-0 right-0 z-50">
        <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-sm px-3 py-2 text-[10px] font-medium transition-colors",
                  active
                    ? "text-paper-aged"
                    : "text-paper-aged/45 hover:text-paper-aged/75"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5",
                    active && "stroke-paper-aged"
                  )}
                />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

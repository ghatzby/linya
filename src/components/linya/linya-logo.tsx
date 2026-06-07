import Link from "next/link";
import { cn } from "@/lib/utils";

interface LinyaLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  onDark?: boolean;
}

export function LinyaLogo({ className, size = "md", onDark = false }: LinyaLogoProps) {
  const sizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
  };

  return (
    <Link href="/home" className={cn("group inline-flex items-center gap-2", className)}>
      <span
        className={cn(
          "font-display font-semibold tracking-tight",
          onDark ? "text-paper-aged" : "text-ink",
          sizes[size]
        )}
      >
        Linya
      </span>
      <svg
        width={size === "lg" ? 48 : size === "md" ? 32 : 24}
        height={12}
        viewBox="0 0 48 12"
        className={cn(
          "transition-transform group-hover:scale-105",
          onDark ? "text-accent-warm" : "text-accent"
        )}
        aria-hidden
      >
        <circle cx="4" cy="6" r="3" fill="currentColor" opacity="0.7" />
        <path
          d="M 8 6 Q 16 6 20 8 Q 24 10 28 4 Q 32 0 36 6 Q 40 10 44 6"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="44" cy="6" r="3" fill="currentColor" opacity="0.5" />
      </svg>
    </Link>
  );
}

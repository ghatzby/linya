import Link from "next/link";
import { cn } from "@/lib/utils";

interface LinyaLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function LinyaLogo({ className, size = "md" }: LinyaLogoProps) {
  const sizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
  };

  return (
    <Link href="/home" className={cn("group inline-flex items-center gap-2", className)}>
      <span className={cn("font-bold tracking-tight text-stone-900", sizes[size])}>
        Linya
      </span>
      <svg
        width={size === "lg" ? 48 : size === "md" ? 32 : 24}
        height={12}
        viewBox="0 0 48 12"
        className="text-amber-500 transition-transform group-hover:scale-105"
        aria-hidden
      >
        <circle cx="4" cy="6" r="3" fill="currentColor" opacity="0.6" />
        <path
          d="M 8 6 Q 16 6 20 8 Q 24 10 28 4 Q 32 0 36 6 Q 40 10 44 6"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="44" cy="6" r="3" fill="#6366f1" opacity="0.8" />
      </svg>
    </Link>
  );
}

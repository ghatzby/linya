import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium transition-colors border",
  {
    variants: {
      variant: {
        default: "bg-paper-aged text-ink-muted border-paper-shadow",
        birthday: "bg-rose-100 text-rose-700",
        anniversary: "bg-violet-100 text-violet-700",
        appointment: "bg-blue-100 text-blue-700",
        trip: "bg-amber-100 text-amber-700",
        custom: "bg-stone-100 text-stone-600",
        high: "bg-red-100 text-red-700",
        medium: "bg-amber-100 text-amber-700",
        low: "bg-emerald-100 text-emerald-700",
        done: "bg-emerald-100 text-emerald-700",
        planned: "bg-blue-100 text-blue-700",
        not_started: "bg-stone-100 text-stone-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

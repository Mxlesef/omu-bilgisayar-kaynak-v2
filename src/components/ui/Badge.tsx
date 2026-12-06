import React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "primary"
  | "muted"
  | "outline"
  | "success"
  | "warning"
  | "destructive";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: "bg-foreground text-background border-transparent",
  primary:
    "border-primary/25 bg-primary/10 text-primary dark:border-primary/30 dark:bg-primary/15",
  muted: "border-border/60 bg-muted text-muted-foreground",
  outline: "border-border/70 bg-card text-foreground",
  success:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  warning:
    "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  destructive:
    "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export function Badge({
  variant = "muted",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums leading-tight",
        BADGE_VARIANTS[variant],
        className
      )}
      {...props}
    />
  );
}

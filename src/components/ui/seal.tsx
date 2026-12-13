import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface SealProps extends React.HTMLAttributes<HTMLSpanElement> {
  icon: LucideIcon;
  size?: "sm" | "md" | "lg";
  tone?: "primary" | "success" | "brass" | "muted";
}

const sizes = {
  sm: "h-9 w-9 [&_svg]:h-4 [&_svg]:w-4",
  md: "h-12 w-12 [&_svg]:h-5 [&_svg]:w-5",
  lg: "h-16 w-16 [&_svg]:h-7 [&_svg]:w-7",
};

const tones = {
  primary: "bg-accent text-primary border-primary/20",
  success: "bg-success/10 text-success border-success/25",
  brass: "bg-brass/10 text-brass border-brass/25",
  muted: "bg-muted text-muted-foreground border-border",
};

/**
 * A small wax-seal style mark: one line icon in a round tinted disc.
 * Used where pages previously put a large emoji above a heading.
 */
export function Seal({ icon: Icon, size = "md", tone = "primary", className, ...props }: SealProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border",
        sizes[size],
        tones[tone],
        className
      )}
      {...props}
    >
      <Icon strokeWidth={1.75} />
    </span>
  );
}

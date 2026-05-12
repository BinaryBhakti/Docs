import type { ElementType, ReactNode, HTMLAttributes } from "react";
import { cn } from "../lib/cn.js";

export type BentoCols = 1 | 2 | 3 | 4;

export interface BentoProps extends HTMLAttributes<HTMLDivElement> {
  cols?: BentoCols;
  gap?: "sm" | "md" | "lg";
  children?: ReactNode;
}

const colsMap: Record<BentoCols, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};

const gapMap = { sm: "gap-2", md: "gap-4", lg: "gap-6" };

export function Bento({
  cols = 3,
  gap = "md",
  className,
  children,
  ...rest
}: BentoProps) {
  return (
    <div
      data-testid="bento"
      className={cn("grid auto-rows-fr", colsMap[cols], gapMap[gap], className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export type BentoVariant = "default" | "accent" | "muted";

export interface BentoTileProps {
  span?: { col?: 1 | 2 | 3; row?: 1 | 2 };
  variant?: BentoVariant;
  as?: ElementType;
  className?: string;
  children?: ReactNode;
  [key: string]: unknown;
}

const colSpanMap: Record<number, string> = {
  1: "col-span-1",
  2: "sm:col-span-2",
  3: "lg:col-span-3",
};
const rowSpanMap: Record<number, string> = {
  1: "row-span-1",
  2: "row-span-2",
};

const variantMap: Record<BentoVariant, string> = {
  default:
    "bg-[var(--color-glass-fill)] border border-[var(--color-glass-border)] text-[var(--color-foreground)]",
  accent:
    "bg-[oklch(0.72_0.18_280_/_0.12)] border border-[oklch(0.72_0.18_280_/_0.35)] text-[var(--color-foreground)]",
  muted:
    "bg-[oklch(1_0_0_/_0.02)] border border-[oklch(1_0_0_/_0.05)] text-[oklch(0.7_0.01_250)]",
};

export function BentoTile({
  span,
  variant = "default",
  as,
  className,
  children,
  ...rest
}: BentoTileProps) {
  const Component = (as ?? "div") as ElementType;
  return (
    <Component
      data-testid="bento-tile"
      data-variant={variant}
      className={cn(
        "relative rounded-2xl p-5 backdrop-blur-xl transition-colors",
        variantMap[variant],
        span?.col ? colSpanMap[span.col] : undefined,
        span?.row ? rowSpanMap[span.row] : undefined,
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}

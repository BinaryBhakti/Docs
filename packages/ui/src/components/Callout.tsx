import type { ReactNode } from "react";
import { cn } from "../lib/cn.js";

export type CalloutVariant =
  | "info"
  | "warn"
  | "success"
  | "danger"
  | "machine";

export interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children?: ReactNode;
  className?: string;
}

const variantStyles: Record<
  CalloutVariant,
  { box: string; role: "note" | "alert" | "status"; label: string }
> = {
  info: {
    box: "border-sky-400/40 bg-sky-400/10 text-sky-100",
    role: "note",
    label: "Info",
  },
  warn: {
    box: "border-amber-400/40 bg-amber-400/10 text-amber-100",
    role: "alert",
    label: "Warning",
  },
  success: {
    box: "border-emerald-400/40 bg-emerald-400/10 text-emerald-100",
    role: "status",
    label: "Success",
  },
  danger: {
    box: "border-red-400/50 bg-red-500/10 text-red-100",
    role: "alert",
    label: "Danger",
  },
  machine: {
    box: "border-[oklch(0.72_0.18_280_/_0.6)] bg-[oklch(0.15_0.02_250)] font-mono text-[oklch(0.85_0.05_280)]",
    role: "note",
    label: "Machine-readable",
  },
};

export function Callout({
  variant = "info",
  title,
  children,
  className,
}: CalloutProps) {
  const v = variantStyles[variant];
  return (
    <div
      role={v.role}
      aria-label={v.label}
      data-variant={variant}
      data-testid="callout"
      className={cn(
        "relative rounded-xl border p-4 text-sm",
        v.box,
        variant === "machine" && "border-dashed",
        className,
      )}
    >
      <div className="mb-1 flex items-center gap-2">
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider",
            variant === "machine"
              ? "border border-[oklch(0.72_0.18_280_/_0.6)]"
              : "bg-white/10",
          )}
          data-testid="callout-badge"
        >
          {v.label}
        </span>
        {title && <span className="text-sm font-medium">{title}</span>}
      </div>
      <div className={variant === "machine" ? "font-mono text-xs" : ""}>
        {children}
      </div>
    </div>
  );
}

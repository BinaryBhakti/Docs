"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { cn } from "../lib/cn.js";

export type Stability = "stable" | "beta" | "experimental" | "deprecated";

export interface VersionItem {
  id: string;
  label: string;
  stability: Stability;
}

export interface VersionDrawerProps {
  versions: VersionItem[];
  active: string;
  onChange: (id: string) => void;
  open?: boolean;
  onClose?: () => void;
  className?: string;
}

const stabilityStyle: Record<Stability, string> = {
  stable: "bg-emerald-500/15 text-emerald-200 border-emerald-500/30",
  beta: "bg-sky-500/15 text-sky-200 border-sky-500/30",
  experimental: "bg-amber-500/15 text-amber-200 border-amber-500/30",
  deprecated: "bg-red-500/15 text-red-200 border-red-500/30",
};

export function VersionDrawer({
  versions,
  active,
  onChange,
  open = true,
  onClose,
  className,
}: VersionDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key="version-drawer"
          data-testid="version-drawer"
          role="dialog"
          aria-label="API versions"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className={cn(
            "fixed right-0 top-0 z-50 h-full w-80 border-l border-[var(--color-glass-border)] bg-[var(--color-background)]/95 p-5 backdrop-blur-xl",
            className,
          )}
        >
          <div className="flex items-center justify-between">
            <h2
              className="text-sm tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              API versions
            </h2>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="close"
                className="font-mono text-xs opacity-70 hover:opacity-100"
              >
                close
              </button>
            )}
          </div>
          <ul className="mt-4 flex flex-col gap-1.5">
            {versions.map((v) => {
              const isActive = v.id === active;
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => onChange(v.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md border border-transparent px-3 py-2 text-left text-sm transition-colors",
                      isActive
                        ? "border-[oklch(0.72_0.18_280_/_0.5)] bg-[oklch(0.72_0.18_280_/_0.15)]"
                        : "hover:border-[var(--color-glass-border)] hover:bg-[var(--color-glass-fill)]",
                    )}
                  >
                    <span>{v.label}</span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                        stabilityStyle[v.stability],
                      )}
                    >
                      {v.stability}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

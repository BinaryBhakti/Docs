import { cn } from "../lib/cn.js";

export interface NavHeatmapItem {
  href: string;
  label: string;
  priority?: number;
}

export interface NavHeatmapProps {
  items: NavHeatmapItem[];
  className?: string;
}

function heatClass(priority: number | undefined): string {
  const p = priority ?? 0;
  if (p >= 9) return "heat-5 bg-[oklch(0.72_0.18_280_/_0.45)]";
  if (p >= 7) return "heat-4 bg-[oklch(0.72_0.18_280_/_0.3)]";
  if (p >= 5) return "heat-3 bg-[oklch(0.72_0.18_280_/_0.18)]";
  if (p >= 3) return "heat-2 bg-[oklch(0.72_0.18_280_/_0.1)]";
  return "heat-1 bg-[oklch(0.72_0.18_280_/_0.04)]";
}

export function NavHeatmap({ items, className }: NavHeatmapProps) {
  return (
    <nav
      aria-label="documentation"
      data-testid="nav-heatmap"
      className={cn("flex flex-col gap-1 p-2", className)}
    >
      {items.map((it) => {
        const klass = heatClass(it.priority);
        return (
          <a
            key={it.href}
            href={it.href}
            data-priority={it.priority ?? 0}
            data-heat={klass.split(" ")[0]}
            className={cn(
              "flex items-center justify-between rounded-md border border-transparent px-3 py-1.5 text-sm transition-colors hover:border-[var(--color-glass-border)]",
              klass,
            )}
          >
            <span>{it.label}</span>
            {typeof it.priority === "number" && (
              <span className="font-mono text-[10px] opacity-60">
                {it.priority}
              </span>
            )}
          </a>
        );
      })}
    </nav>
  );
}

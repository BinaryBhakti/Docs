"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import { cn } from "../lib/cn.js";

export type AgentMode = "human" | "agent";

const STORAGE_KEY = "docs-ui:agent-mode";

interface AgentModeContextValue {
  mode: AgentMode;
  setMode: (mode: AgentMode) => void;
}

const AgentModeContext = createContext<AgentModeContextValue | null>(null);

export interface AgentModeProviderProps {
  initialMode?: AgentMode;
  children: ReactNode;
}

export function AgentModeProvider({
  initialMode = "human",
  children,
}: AgentModeProviderProps) {
  const [mode, setModeState] = useState<AgentMode>(initialMode);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "human" || stored === "agent") {
        setModeState(stored);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const setMode = useCallback((m: AgentMode) => {
    setModeState(m);
    try {
      window.localStorage.setItem(STORAGE_KEY, m);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);

  return (
    <AgentModeContext.Provider value={value}>
      {children}
    </AgentModeContext.Provider>
  );
}

export function useAgentMode(): AgentModeContextValue {
  const ctx = useContext(AgentModeContext);
  if (!ctx) {
    throw new Error("useAgentMode must be used within <AgentModeProvider>");
  }
  return ctx;
}

export interface AgentModeToggleProps {
  className?: string;
}

export function AgentModeToggle({ className }: AgentModeToggleProps) {
  const { mode, setMode } = useAgentMode();
  const modes: AgentMode[] = ["human", "agent"];

  return (
    <div
      role="radiogroup"
      aria-label="agent mode"
      data-testid="agent-mode-toggle"
      data-mode={mode}
      className={cn(
        "relative inline-flex rounded-full border border-[var(--color-glass-border)] bg-[var(--color-glass-fill)] p-0.5 font-mono text-xs",
        className,
      )}
    >
      {modes.map((m) => {
        const active = mode === m;
        return (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={active}
            data-active={active}
            onClick={() => setMode(m)}
            className={cn(
              "relative z-10 px-3 py-1 uppercase tracking-wider transition-colors",
              active ? "text-[var(--color-background)]" : "opacity-70",
            )}
          >
            {active && (
              <motion.span
                layoutId="agent-mode-indicator"
                className="absolute inset-0 -z-10 rounded-full bg-[oklch(0.85_0.1_280)]"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            {m}
          </button>
        );
      })}
    </div>
  );
}

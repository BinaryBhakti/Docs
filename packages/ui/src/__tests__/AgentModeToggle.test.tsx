import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import {
  AgentModeProvider,
  AgentModeToggle,
  useAgentMode,
} from "../components/AgentModeToggle.js";

function Probe() {
  const { mode } = useAgentMode();
  return <div data-testid="probe">{mode}</div>;
}

describe("AgentModeToggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists to localStorage and updates context", () => {
    render(
      <AgentModeProvider>
        <AgentModeToggle />
        <Probe />
      </AgentModeProvider>,
    );

    expect(screen.getByTestId("probe")).toHaveTextContent("human");

    act(() => {
      fireEvent.click(screen.getByRole("radio", { name: /agent/i }));
    });

    expect(screen.getByTestId("probe")).toHaveTextContent("agent");
    expect(window.localStorage.getItem("docs-ui:agent-mode")).toBe("agent");
  });

  it("reads initial mode from localStorage", () => {
    window.localStorage.setItem("docs-ui:agent-mode", "agent");
    render(
      <AgentModeProvider>
        <Probe />
      </AgentModeProvider>,
    );
    expect(screen.getByTestId("probe")).toHaveTextContent("agent");
  });
});

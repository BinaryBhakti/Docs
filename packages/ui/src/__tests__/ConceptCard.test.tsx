import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ConceptCard } from "../components/ConceptCard.js";

describe("ConceptCard", () => {
  it("renders concept fields and aliases", () => {
    render(
      <ConceptCard
        concept={{
          id: "rate-limit",
          label: "Rate Limit",
          summary: "Bound throughput",
          aliases: ["throttle", "quota"],
        }}
        href="/c/rate-limit"
      />,
    );
    expect(screen.getByText("Rate Limit")).toBeInTheDocument();
    expect(screen.getByText("Bound throughput")).toBeInTheDocument();
    expect(screen.getByText("throttle")).toBeInTheDocument();
    expect(screen.getByTestId("concept-card").tagName).toBe("A");
  });
});

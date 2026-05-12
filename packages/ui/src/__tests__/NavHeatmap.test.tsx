import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { NavHeatmap } from "../components/NavHeatmap.js";

describe("NavHeatmap", () => {
  it("applies heat class based on priority", () => {
    render(
      <NavHeatmap
        items={[
          { href: "/a", label: "Low", priority: 1 },
          { href: "/b", label: "Mid", priority: 6 },
          { href: "/c", label: "High", priority: 10 },
        ]}
      />,
    );
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("data-heat", "heat-1");
    expect(links[1]).toHaveAttribute("data-heat", "heat-3");
    expect(links[2]).toHaveAttribute("data-heat", "heat-5");
  });
});

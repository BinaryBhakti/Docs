import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Callout } from "../components/Callout.js";

describe("Callout", () => {
  it("renders info with note role", () => {
    render(<Callout variant="info">hi</Callout>);
    const el = screen.getByTestId("callout");
    expect(el).toHaveAttribute("data-variant", "info");
    expect(el).toHaveAttribute("role", "note");
  });

  it("danger has alert role", () => {
    render(<Callout variant="danger">bad</Callout>);
    expect(screen.getByTestId("callout")).toHaveAttribute("role", "alert");
  });

  it("machine variant uses machine-readable badge and font-mono styling", () => {
    render(<Callout variant="machine">payload</Callout>);
    const el = screen.getByTestId("callout");
    expect(el).toHaveAttribute("data-variant", "machine");
    expect(el.className).toMatch(/font-mono/);
    expect(screen.getByTestId("callout-badge")).toHaveTextContent(
      "Machine-readable",
    );
  });
});

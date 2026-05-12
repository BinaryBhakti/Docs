import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CodeBento } from "../components/CodeBento.js";

describe("CodeBento", () => {
  it("renders code and copy button", () => {
    render(<CodeBento code="const x = 1;" lang="ts" filename="x.ts" />);
    expect(screen.getByTestId("code-bento")).toBeInTheDocument();
    expect(screen.getByText("x.ts")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /copy/i })).toBeInTheDocument();
  });
});

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { VersionDrawer } from "../components/VersionDrawer.js";

describe("VersionDrawer", () => {
  it("renders versions and triggers onChange", () => {
    const onChange = vi.fn();
    render(
      <VersionDrawer
        open
        active="v2"
        onChange={onChange}
        versions={[
          { id: "v1", label: "v1", stability: "deprecated" },
          { id: "v2", label: "v2", stability: "stable" },
          { id: "v3", label: "v3", stability: "beta" },
        ]}
      />,
    );
    expect(screen.getByTestId("version-drawer")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /v3/ }));
    expect(onChange).toHaveBeenCalledWith("v3");
  });
});

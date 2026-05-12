import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Bento, BentoTile } from "../components/Bento.js";

describe("Bento", () => {
  it("renders grid with tiles", () => {
    render(
      <Bento cols={3}>
        <BentoTile>one</BentoTile>
        <BentoTile variant="accent" span={{ col: 2 }}>
          two
        </BentoTile>
      </Bento>,
    );
    expect(screen.getByTestId("bento")).toBeInTheDocument();
    const tiles = screen.getAllByTestId("bento-tile");
    expect(tiles).toHaveLength(2);
    expect(tiles[1]).toHaveAttribute("data-variant", "accent");
  });

  it("supports polymorphic as", () => {
    render(<BentoTile as="section">x</BentoTile>);
    expect(screen.getByTestId("bento-tile").tagName).toBe("SECTION");
  });
});

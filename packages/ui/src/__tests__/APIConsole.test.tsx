import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { APIConsole, type APIConsoleTransport } from "../components/APIConsole.js";

describe("APIConsole", () => {
  it("calls transport with constructed request and shows response", async () => {
    const transport: APIConsoleTransport = vi.fn(async () => ({
      status: 200,
      headers: { "content-type": "application/json" },
      body: '{"ok":true}',
    }));

    render(
      <APIConsole
        method="GET"
        url="https://api.example.com/v1/items"
        headers={{ Authorization: "Bearer t" }}
        transport={transport}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /send/i }));

    await waitFor(() => {
      expect(transport).toHaveBeenCalledWith({
        method: "GET",
        url: "https://api.example.com/v1/items",
        headers: { Authorization: "Bearer t" },
        body: undefined,
      });
    });
    expect(await screen.findByTestId("api-response")).toBeInTheDocument();
    expect(screen.getByText(/200/)).toBeInTheDocument();
  });
});

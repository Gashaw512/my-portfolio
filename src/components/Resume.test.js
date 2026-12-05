import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import Resume from "./Resume";

const originalFetch = global.fetch;

afterEach(() => {
  cleanup();
  if (originalFetch) global.fetch = originalFetch;
  else delete global.fetch;
});

test("shows a clear empty state when no CV has been published", async () => {
  global.fetch = jest.fn().mockResolvedValue({ status: 404, ok: false });

  render(<Resume />);

  expect(await screen.findByText("No CV has been published yet. Please check back soon.")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /download cv/i })).not.toBeInTheDocument();
  expect(screen.queryByTitle("Gashaw Kidanu curriculum vitae")).not.toBeInTheDocument();
});

test("uses the published CV endpoints when an upload is available", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    status: 200,
    ok: true,
    json: () => Promise.resolve({ fileName: "Gashaw_Kidanu_CV.pdf" })
  });

  render(<Resume />);

  expect(await screen.findByRole("link", { name: /download cv/i })).toHaveAttribute("href", "/api/cv?download=1");
  expect(screen.getByTitle("Gashaw Kidanu curriculum vitae")).toHaveAttribute("src", "/api/cv");
  expect(global.fetch).toHaveBeenCalledWith("/api/cv?metadata=1", { cache: "no-store" });
});

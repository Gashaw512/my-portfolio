import React from "react";
import { render, screen } from "@testing-library/react";
import MarkdownRenderer, { extractHeadings, slugifyHeading } from "./MarkdownRenderer";

test("renders Markdown structure and safe external links", () => {
  render(<MarkdownRenderer content={"## Session security\n\n**Protect** sessions with `rotation`.\n\n- Short expiry\n- Secure cookies\n\n[OWASP](https://owasp.org/)"} />);
  expect(screen.getByRole("heading", { name: "Session security" })).toBeInTheDocument();
  expect(screen.getByText("Protect").tagName).toBe("STRONG");
  expect(screen.getByRole("listitem", { name: "Short expiry" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "OWASP" })).toHaveAttribute("rel", "noopener noreferrer");
});

test("does not create links for unsafe URL schemes or render raw HTML", () => {
  const { container } = render(<MarkdownRenderer content={'[unsafe](javascript:alert(1))\n\n<script>alert("x")</script>'} />);
  expect(container.querySelector("a")).toBeNull();
  expect(container.querySelector("script")).toBeNull();
  expect(container.textContent).toContain("<script>");
});

test("extracts stable article headings for the table of contents", () => {
  expect(extractHeadings("# Title\n## Access Control\n### Session Lifecycle")).toEqual([
    { level: 2, title: "Access Control", id: "access-control" },
    { level: 3, title: "Session Lifecycle", id: "session-lifecycle" }
  ]);
  expect(slugifyHeading("Access Control & Sessions")).toBe("access-control-sessions");
});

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


test("table of contents ignores fenced code and disambiguates repeated headings", () => {
  expect(extractHeadings("## Overview\n\n```md\n## Not a section\n```\n\n## Overview")).toEqual([
    { level: 2, title: "Overview", id: "overview" },
    { level: 2, title: "Overview", id: "overview-2" }
  ]);
});


test("renders strikethrough and accessible image captions", () => {
  render(<MarkdownRenderer content={'~~outdated~~\n\n![Architecture](https://example.com/architecture.png "System architecture overview")'} />);
  expect(screen.getByText("outdated").tagName).toBe("DEL");
  expect(screen.getByRole("img", { name: "Architecture" })).toHaveAttribute("src", "https://example.com/architecture.png");
  expect(screen.getByText("System architecture overview")).toBeInTheDocument();
});

import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import usePublicContent from "../../hooks/usePublicContent";
import Writing from "./Writing";

jest.mock("../../hooks/usePublicContent");

const article = {
  id: "article-1",
  slug: "session-security",
  title: "Session Security",
  payload: {
    contentType: "article",
    summary: "A practical guide to session security.",
    content: "## Session lifecycle\n\nSession rotation and expiry matter.\n\n### Cookie controls\n\nUse secure cookie attributes.",
    publicationDate: "2026-12-10",
    tags: ["Application Security"]
  }
};

test("renders an article page with a generated table of contents", () => {
  usePublicContent.mockImplementation((kind) => ({
    items: kind === "publications" ? [article] : [],
    loading: false,
    error: ""
  }));

  render(
    <MemoryRouter initialEntries={["/writing/session-security"]}>
      <Routes><Route path="/writing/:slug" element={<Writing />} /></Routes>
    </MemoryRouter>
  );

  expect(screen.getByRole("heading", { name: "Session Security" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Session lifecycle" })).toHaveAttribute("href", "#session-lifecycle");
  expect(screen.getByRole("heading", { name: "Cookie controls" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "All writing" })).toHaveAttribute("href", "/writing");
});

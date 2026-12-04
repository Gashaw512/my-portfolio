import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProjectDetail from "./ProjectDetail";
import usePublicContent from "../hooks/usePublicContent";

jest.mock("../hooks/usePublicContent", () => ({
  __esModule: true,
  default: jest.fn()
}));

const project = {
  id: "project-1",
  slug: "sample-project",
  title: "Sample project",
  payload: {
    shortDescription: "A brief description of the work."
  }
};

function renderProject() {
  return render(
    <main>
      <MemoryRouter initialEntries={["/project/sample-project"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/project/:slug" element={<ProjectDetail />} />
        </Routes>
      </MemoryRouter>
    </main>
  );
}

beforeEach(() => {
  usePublicContent.mockReturnValue({ items: [project], loading: false, error: "" });
});

test("does not present a project without case-study details as a case study", () => {
  renderProject();

  expect(screen.getByRole("heading", { name: "Sample project" })).toBeInTheDocument();
  expect(screen.getByText("PROJECT / PROJECT")).toBeInTheDocument();
  expect(document.querySelector(".project-detail-grid")).not.toBeInTheDocument();
  expect(document.querySelectorAll("main")).toHaveLength(1);
});

test("retains the case-study layout when substantive details are published", () => {
  usePublicContent.mockReturnValue({
    items: [{
      ...project,
      payload: {
        ...project.payload,
        overview: "A useful, factual overview.",
        technologies: ["React"]
      }
    }],
    loading: false,
    error: ""
  });
  renderProject();

  expect(screen.getByText("PROJECT / CASE STUDY")).toBeInTheDocument();
  expect(screen.getByText("A useful, factual overview.")).toBeInTheDocument();
  expect(document.querySelector(".project-detail-grid")).toBeInTheDocument();
  expect(document.querySelectorAll("main")).toHaveLength(1);
});

import { fireEvent, render, screen } from "@testing-library/react";
import { Analytics } from "@vercel/analytics/react";
import { Link, MemoryRouter } from "react-router-dom";
import VisitorAnalytics, { getAnalyticsRoute } from "./VisitorAnalytics";

afterEach(() => {
  Analytics.mockClear();
});

test("tracks public SPA navigation using normalized route paths", () => {
  render(
    <MemoryRouter
      initialEntries={["/"]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <VisitorAnalytics />
      <Link to="/about">About</Link>
      <Link to="/project/private-personal-slug">Project</Link>
      <Link to="/admin">Admin</Link>
    </MemoryRouter>
  );

  expect(Analytics).toHaveBeenCalledTimes(1);
  expect(Analytics.mock.calls[0][0]).toMatchObject({ route: "/", path: "/" });

  fireEvent.click(screen.getByRole("link", { name: "About" }));
  expect(Analytics.mock.calls[Analytics.mock.calls.length - 1][0]).toMatchObject({
    route: "/about",
    path: "/about"
  });

  fireEvent.click(screen.getByRole("link", { name: "Project" }));
  expect(Analytics.mock.calls[Analytics.mock.calls.length - 1][0]).toMatchObject({
    route: "/project/:slug",
    path: "/project/:slug"
  });

  fireEvent.click(screen.getByRole("link", { name: "Admin" }));
  expect(Analytics.mock.calls[Analytics.mock.calls.length - 1][0]).toMatchObject({
    route: null,
    path: null
  });
});

test("does not initialize analytics for an administrator-only session", () => {
  render(
    <MemoryRouter
      initialEntries={["/admin"]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <VisitorAnalytics />
    </MemoryRouter>
  );

  expect(Analytics).not.toHaveBeenCalled();
});

test("normalizes only known public routes", () => {
  expect(getAnalyticsRoute("/project/a-private-slug")).toBe("/project/:slug");
  expect(getAnalyticsRoute("/project/a-private-slug/")).toBe("/project/:slug");
  expect(getAnalyticsRoute("/about/")).toBe("/about");
  expect(getAnalyticsRoute("/admin")).toBeNull();
  expect(getAnalyticsRoute("/administrator")).toBeNull();
  expect(getAnalyticsRoute("/private/visitor-id")).toBeNull();
  expect(getAnalyticsRoute("/project/one/two")).toBeNull();
});

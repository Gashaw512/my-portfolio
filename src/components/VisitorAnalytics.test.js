import { fireEvent, render, screen } from "@testing-library/react";
import { Analytics } from "@vercel/analytics/react";
import { Link, MemoryRouter } from "react-router-dom";
import VisitorAnalytics, { sanitizeAnalyticsEvent } from "./VisitorAnalytics";

afterEach(() => {
  Analytics.mockClear();
});

test("tracks internal public navigation through one persistent analytics component", () => {
  render(
    <MemoryRouter
      initialEntries={["/"]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <VisitorAnalytics />
      <Link to="/about">About</Link>
      <Link to="/project/portfolio-case">Project</Link>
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
    path: "/project/portfolio-case"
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

test("redacts query strings and dynamic project slugs before sending page views", () => {
  const event = {
    type: "pageview",
    url: `${window.location.origin}/project/person@example.com?token=private#access_token=secret`
  };

  expect(sanitizeAnalyticsEvent(event)).toEqual({
    type: "pageview",
    url: `${window.location.origin}/project/:slug`
  });
});

test("rejects administrator, unknown, and non-portfolio URLs", () => {
  expect(sanitizeAnalyticsEvent({ type: "pageview", url: `${window.location.origin}/admin` })).toBeNull();
  expect(sanitizeAnalyticsEvent({ type: "pageview", url: `${window.location.origin}/private/visitor-id` })).toBeNull();
  expect(sanitizeAnalyticsEvent({ type: "pageview", url: "https://other.example/about" })).toBeNull();
});

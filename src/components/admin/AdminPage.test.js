import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AdminPage from "./AdminPage";
import { useAuth } from "../../contexts/AuthContext";
import { apiRequest } from "../../lib/api";

jest.mock("../../contexts/AuthContext", () => ({
  useAuth: jest.fn()
}));

jest.mock("../../lib/api", () => ({
  apiRequest: jest.fn()
}));

jest.mock("../../lib/supabase", () => ({
  supabase: null
}));

const session = {
  access_token: "test-access-token",
  user: { id: "test-admin", email: "admin@example.com" }
};

beforeEach(() => {
  useAuth.mockReset();
  apiRequest.mockReset();
  useAuth.mockReturnValue({
    session,
    ready: true,
    signOut: jest.fn(),
    recoveryPending: false
  });
  apiRequest.mockImplementation((path) => Promise.resolve(
    path === "/api/admin/content" ? { items: [] } : { email: session.user.email }
  ));
});

test("a server-verified administrator reaches the dashboard", async () => {
  render(<AdminPage />);

  expect(await screen.findByRole("heading", { name: /at a glance/i })).toBeInTheDocument();
  expect(apiRequest).toHaveBeenCalledWith("/api/admin/session", { authenticated: true });
  expect(apiRequest).toHaveBeenCalledWith("/api/admin/content", { authenticated: true });
});

test("a content-load failure does not display as an administrator verification failure", async () => {
  const error = new Error("The administrator workspace is temporarily unavailable.");
  error.status = 503;
  apiRequest.mockImplementation((path) => path === "/api/admin/session"
    ? Promise.resolve({ email: session.user.email })
    : Promise.reject(error));

  render(<AdminPage />);

  expect(await screen.findByRole("heading", { name: /at a glance/i })).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent(error.message);
  expect(screen.queryByText("Administrator verification required.")).not.toBeInTheDocument();
});

test("an authenticated non-admin receives an explicit denial and no dashboard", async () => {
  const error = new Error("Your account is authenticated but is not authorized as an administrator.");
  error.status = 403;
  apiRequest.mockRejectedValue(error);

  render(<AdminPage />);

  expect(await screen.findByText(error.message)).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: /at a glance/i })).not.toBeInTheDocument();
});

test("an expired session is prompted to sign in again", async () => {
  const error = new Error("Session expired. Please sign in again.");
  error.status = 401;
  apiRequest.mockRejectedValue(error);

  render(<AdminPage />);

  expect(await screen.findByText(error.message)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
});

test("a temporary verification failure can be retried", async () => {
  const error = new Error("Administrator verification is temporarily unavailable.");
  error.status = 503;
  apiRequest
    .mockRejectedValueOnce(error)
    .mockResolvedValueOnce({ email: session.user.email })
    .mockResolvedValueOnce({ items: [] });

  render(<AdminPage />);

  fireEvent.click(await screen.findByRole("button", { name: "Try verification again" }));

  expect(await screen.findByRole("heading", { name: /at a glance/i })).toBeInTheDocument();
});

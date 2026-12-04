import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("./hooks/usePublicContent", () => ({
  __esModule: true,
  default: () => ({ items: [], loading: false, error: "" })
}));

jest.mock("./lib/api", () => ({
  apiRequest: jest.fn(() => Promise.resolve({ items: [] }))
}));

jest.mock("./lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: jest.fn(() => Promise.resolve({
        data: {
          session: {
            access_token: "test-access-token",
            user: { id: "test-admin", email: "admin@example.com" }
          }
        },
        error: null
      })),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } }
      }))
    }
  }
}));

test("a valid invitation callback opens the admin password setup screen", async () => {
  window.history.replaceState({}, "", "/#access_token=test-token&refresh_token=test-refresh&type=invite");

  const { unmount } = render(<App />);

  expect(await screen.findByRole("heading", { name: /update your password/i })).toBeInTheDocument();
  expect(screen.getByLabelText("New password")).toBeInTheDocument();
  expect(window.location.pathname).toBe("/admin");

  unmount();
  window.history.replaceState({}, "", "/");
});

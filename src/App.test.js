import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

afterEach(() => {
  window.history.replaceState({}, "", "/");
});

jest.mock("./hooks/usePublicContent", () => ({
  __esModule: true,
  default: () => ({ items: [], loading: false, error: "" })
}));

test("renders the portfolio home and primary navigation", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /gashaw kidanu/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /explore selected work/i })).toHaveAttribute("href", "/project");
});

test("the footer provides an accessible route to administrator sign-in", async () => {
  render(<App />);
  const adminLink = screen.getByRole("link", { name: /admin login/i });
  expect(adminLink).toHaveAttribute("href", "/admin");

  await userEvent.click(adminLink);
  expect(await screen.findByRole("heading", { name: /portfolio workspace/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/administrator password/i)).toHaveAttribute("type", "password");
  expect(screen.getByRole("button", { name: /forgot password/i })).toBeInTheDocument();
});

test("an expired Supabase callback opens admin sign-in with recovery guidance", async () => {
  window.history.replaceState({}, "", "/?error=access_denied&error_code=otp_expired&error_description=Email%20link%20has%20expired");
  const { unmount } = render(<App />);

  expect(await screen.findByText(/invitation or recovery link has expired/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /forgot password/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /email a sign-in link/i })).toBeInTheDocument();

  unmount();
  window.history.replaceState({}, "", "/");
});

test.each([
  ["/experience", /work shaped by/i],
  ["/project/unavailable", /project not/i]
])("%s content stays within the page's single main landmark", async (path, heading) => {
  window.history.replaceState({}, "", path);
  render(<App />);

  expect(await screen.findByRole("heading", { name: heading, level: 1 })).toBeInTheDocument();
  expect(document.querySelectorAll("main")).toHaveLength(1);
});

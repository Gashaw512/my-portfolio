import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("./hooks/usePublicContent", () => ({
  __esModule: true,
  default: () => ({ items: [], loading: false, error: "" })
}));

test("renders the portfolio home and primary navigation", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /gashaw kidanu/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /explore selected work/i })).toHaveAttribute("href", "/project");
});

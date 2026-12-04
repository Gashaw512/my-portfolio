import React, { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider, useAuth } from "./AuthContext";

jest.mock("../lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
      signInWithPassword: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      updateUser: jest.fn()
    }
  }
}));

beforeEach(() => {
  const { supabase } = require("../lib/supabase");
  supabase.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
  supabase.auth.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: jest.fn() } }
  });
  supabase.auth.signInWithPassword.mockResolvedValue({ error: null });
  supabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null });
  supabase.auth.updateUser.mockResolvedValue({ error: null });
});

function AuthActions() {
  const auth = useAuth();
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  return (
    <>
      <button onClick={() => auth.signInWithPassword("admin@example.com", "password-value")}>Sign in</button>
      <button onClick={() => auth.requestPasswordReset("admin@example.com")}>Reset password</button>
      <button onClick={async () => {
        await auth.updatePassword("new-password-value");
        setPasswordUpdated(true);
      }}>Update password</button>
      {passwordUpdated && <p role="status">Password updated.</p>}
    </>
  );
}

test("password sign-in delegates to Supabase without creating an account", async () => {
  const { supabase } = require("../lib/supabase");
  render(<AuthProvider><AuthActions /></AuthProvider>);

  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

  await waitFor(() => {
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "admin@example.com",
      password: "password-value"
    });
  });
});

test("password recovery links return to the admin recovery route", async () => {
  const { supabase } = require("../lib/supabase");
  render(<AuthProvider><AuthActions /></AuthProvider>);

  await userEvent.click(screen.getByRole("button", { name: "Reset password" }));

  await waitFor(() => {
    expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith("admin@example.com", {
      redirectTo: `${window.location.origin}/admin?recovery=1`
    });
  });
});

test("password updates are sent to the authenticated Supabase session", async () => {
  const { supabase } = require("../lib/supabase");
  render(<AuthProvider><AuthActions /></AuthProvider>);

  await userEvent.click(screen.getByRole("button", { name: "Update password" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Password updated.");

  await waitFor(() => {
    expect(supabase.auth.updateUser).toHaveBeenCalledWith({ password: "new-password-value" });
  });
});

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
      signOut: jest.fn(),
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
  supabase.auth.signOut.mockResolvedValue({ error: null });
  supabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null });
  supabase.auth.updateUser.mockResolvedValue({ error: null });
});

function AuthActions() {
  const auth = useAuth();
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [authError, setAuthError] = useState("");
  const [signedOut, setSignedOut] = useState(false);
  return (
    <>
      <button onClick={async () => {
        try {
          await auth.signInWithPassword("admin@example.com", "password-value");
        } catch (error) {
          setAuthError(error.message);
        }
      }}>Sign in</button>
      <button onClick={() => auth.requestPasswordReset("admin@example.com")}>Reset password</button>
      <button onClick={async () => {
        await auth.signOut();
        setSignedOut(true);
      }}>Sign out</button>
      <button onClick={async () => {
        await auth.updatePassword("new-password-value");
        setPasswordUpdated(true);
      }}>Update password</button>
      {passwordUpdated && <p role="status">Password updated.</p>}
      {authError && <p role="alert">{authError}</p>}
      {signedOut && <p role="status">Signed out.</p>}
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

test("authentication service failures are distinguished from invalid credentials", async () => {
  const { supabase } = require("../lib/supabase");
  supabase.auth.signInWithPassword.mockResolvedValue({
    error: Object.assign(new Error("network unavailable"), { name: "AuthRetryableFetchError" })
  });
  render(<AuthProvider><AuthActions /></AuthProvider>);

  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Unable to connect to the authentication service."
  );
});

test("sign out delegates to Supabase", async () => {
  const { supabase } = require("../lib/supabase");
  render(<AuthProvider><AuthActions /></AuthProvider>);

  await userEvent.click(screen.getByRole("button", { name: "Sign out" }));

  expect(await screen.findByRole("status")).toHaveTextContent("Signed out.");
  expect(supabase.auth.signOut).toHaveBeenCalledTimes(1);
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

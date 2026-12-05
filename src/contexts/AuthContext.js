import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

function sanitizeAuthDiagnosticMessage(message) {
  return String(message || "Authentication request failed.")
    .replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
    .replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(?:\.[A-Za-z0-9_-]*)?\b/g, "[REDACTED_TOKEN]")
    .replace(/\b(?:sb_secret|sb_publishable|sbp|sba)_[A-Za-z0-9_-]{8,}\b/gi, "[REDACTED_KEY]")
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[REDACTED_EMAIL]")
    .replace(/\b(?:access|refresh|service[-_ ]?role|api)[-_ ]?(?:token|key)\s*[:=]\s*\S+/gi, "[REDACTED_CREDENTIAL]")
    .slice(0, 240);
}

function logAuthFailure(operation, error) {
  if (process.env.NODE_ENV !== "development") return;
  const code = typeof error.code === "string" && /^[A-Za-z0-9._:-]{1,80}$/.test(error.code)
    ? error.code
    : "UNKNOWN";
  console.warn("[supabase-auth]", {
    operation,
    name: typeof error.name === "string" ? error.name : "AuthError",
    status: Number.isInteger(error.status) ? error.status : null,
    code,
    message: sanitizeAuthDiagnosticMessage(error.message)
  });
}

function getAuthFailureMessage(error, fallback) {
  if (error && (error.status >= 500 || error.name === "AuthRetryableFetchError")) {
    return "Unable to connect to the authentication service. Please try again.";
  }
  return fallback;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [recoveryPending, setRecoveryPending] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setReady(true);
      return undefined;
    }

    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setSession(null);
      } else {
        setSession(data.session);
      }
      setReady(true);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === "PASSWORD_RECOVERY") setRecoveryPending(true);
      if (event === "SIGNED_OUT") setRecoveryPending(false);
      setReady(true);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(() => ({
    session,
    ready,
    recoveryPending,
    configured: Boolean(supabase),
    signIn: async (email) => {
      if (!supabase) throw new Error("Supabase authentication is not configured.");
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/admin` }
      });
      if (error) {
        logAuthFailure("sign_in_link", error);
        throw new Error(getAuthFailureMessage(error, "Sign-in email could not be sent. Confirm that your admin account exists and email sign-in is enabled."));
      }
    },
    signInWithPassword: async (email, password) => {
      if (!supabase) throw new Error("Supabase authentication is not configured.");
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        logAuthFailure("password_sign_in", error);
        throw new Error(getAuthFailureMessage(error, "Sign-in could not be completed. Check your email and password, then try again."));
      }
    },
    requestPasswordReset: async (email) => {
      if (!supabase) throw new Error("Supabase authentication is not configured.");
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin?recovery=1`
      });
      if (error) {
        logAuthFailure("password_reset_request", error);
        throw new Error(getAuthFailureMessage(error, "The password-reset email could not be sent. Please try again."));
      }
    },
    updatePassword: async (password) => {
      if (!supabase) throw new Error("Supabase authentication is not configured.");
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        logAuthFailure("password_update", error);
        throw new Error(getAuthFailureMessage(error, "The password could not be updated. Please try again."));
      }
      setRecoveryPending(false);
    },
    signOut: async () => {
      if (!supabase) return;
      const { error } = await supabase.auth.signOut();
      if (error) {
        logAuthFailure("sign_out", error);
        throw new Error(getAuthFailureMessage(error, "Sign out could not be completed. Try again."));
      }
    }
  }), [session, ready, recoveryPending]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}

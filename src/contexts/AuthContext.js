import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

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
      if (error) throw new Error(getAuthFailureMessage(error, "Sign-in email could not be sent. Confirm that your admin account exists and email sign-in is enabled."));
    },
    signInWithPassword: async (email, password) => {
      if (!supabase) throw new Error("Supabase authentication is not configured.");
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(getAuthFailureMessage(error, "Sign-in could not be completed. Check your email and password, then try again."));
    },
    requestPasswordReset: async (email) => {
      if (!supabase) throw new Error("Supabase authentication is not configured.");
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin?recovery=1`
      });
      if (error) throw new Error(getAuthFailureMessage(error, "The password-reset email could not be sent. Please try again."));
    },
    updatePassword: async (password) => {
      if (!supabase) throw new Error("Supabase authentication is not configured.");
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(getAuthFailureMessage(error, "The password could not be updated. Please try again."));
      setRecoveryPending(false);
    },
    signOut: async () => {
      if (!supabase) return;
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(getAuthFailureMessage(error, "Sign out could not be completed. Try again."));
    }
  }), [session, ready, recoveryPending]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}

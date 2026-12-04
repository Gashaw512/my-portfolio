export async function apiRequest(path, options) {
  const requestOptions = { ...options };
  const headers = new Headers(requestOptions.headers || {});
  if (requestOptions.body && !(requestOptions.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (requestOptions.authenticated) {
    const { supabase } = await import("./supabase");
    if (!supabase) throw new Error("Supabase authentication is not configured.");
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error("Could not verify the current sign-in session.");
    if (!data.session) throw new Error("Sign in again to continue.");
    headers.set("Authorization", `Bearer ${data.session.access_token}`);
  }
  delete requestOptions.authenticated;

  let response;
  try {
    response = await fetch(path, {
      ...requestOptions,
      headers,
      cache: "no-store"
    });
  } catch {
    throw new Error("The portfolio service could not be reached. Check the connection and try again.");
  }

  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json") ? await response.json() : null;
  if (!response.ok) {
    const error = new Error(result && result.error ? result.error : `The request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return result;
}

export function getAccessToken() {
  return import("./supabase").then(({ supabase }) => {
    if (!supabase) return null;
    return supabase.auth.getSession().then(({ data, error }) => {
      if (error) throw new Error("Could not verify the current sign-in session.");
      return data.session ? data.session.access_token : null;
    });
  });
}

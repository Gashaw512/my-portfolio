const { createClient } = require("@supabase/supabase-js");

function getSupabaseUrl() {
  return process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
}

function getServiceKey() {
  return process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
}

function createPublicClient(dependencies = {}) {
  const url = getSupabaseUrl();
  const key = process.env.SUPABASE_ANON_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;
  if (!url || !key) {
    const error = new Error("Supabase public content configuration is incomplete.");
    error.status = 503;
    error.code = "SUPABASE_PUBLIC_CONFIGURATION_MISSING";
    error.publicMessage = "Public portfolio content is temporarily unavailable.";
    throw error;
  }
  const clientFactory = dependencies.createClient || createClient;
  return clientFactory(url, key, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function createServiceClient(dependencies = {}) {
  const url = getSupabaseUrl();
  const key = getServiceKey();
  if (!url || !key) {
    const error = new Error("Supabase server configuration is incomplete.");
    error.status = 503;
    error.code = "SUPABASE_SERVER_CONFIGURATION_MISSING";
    error.publicMessage = "Administrator verification is temporarily unavailable.";
    throw error;
  }
  const clientFactory = dependencies.createClient || createClient;
  return clientFactory(url, key, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function getBearerToken(req) {
  const authorization = req.headers.authorization || "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    const error = new Error("An access token is required.");
    error.status = 401;
    error.code = "AUTH_REQUIRED";
    error.publicMessage = "Sign in to continue.";
    throw error;
  }
  return tokenMatch[1];
}

async function assertAdmin(client, user) {
  const { data: admin, error: adminError } = await client
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    const error = new Error("Administrator allowlist lookup failed.");
    error.status = 503;
    error.code = "ADMIN_ALLOWLIST_LOOKUP_FAILED";
    error.publicMessage = "Administrator verification is temporarily unavailable.";
    error.cause = adminError;
    throw error;
  }
  if (!admin) {
    const error = new Error("This account is not authorized to manage the portfolio.");
    error.status = 403;
    error.code = "ADMIN_NOT_ALLOWLISTED";
    error.publicMessage = "Your account is authenticated but is not authorized as an administrator.";
    throw error;
  }
}

async function requireAdmin(req, dependencies = {}) {
  const token = getBearerToken(req);

  const url = getSupabaseUrl();
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;
  if (!url || !anonKey || !getServiceKey()) {
    const error = new Error("Supabase server configuration is incomplete.");
    error.status = 503;
    error.code = "SUPABASE_SERVER_CONFIGURATION_MISSING";
    error.publicMessage = "Administrator verification is temporarily unavailable.";
    throw error;
  }

  const authClient = (dependencies.createAuthClient || (() => createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  })))();
  let userData;
  let authError;
  try {
    ({ data: userData, error: authError } = await authClient.auth.getUser(token));
  } catch (cause) {
    const error = new Error("Supabase authentication service request failed.");
    error.status = 503;
    error.code = "AUTH_SERVICE_UNAVAILABLE";
    error.publicMessage = "Unable to connect to the authentication service. Please try again.";
    error.cause = cause;
    throw error;
  }
  const invalidSession = authError && (
    authError.status === 401 ||
    (authError.status === 403 && authError.code === "bad_jwt")
  );
  if (authError && !invalidSession) {
    const error = new Error("Supabase authentication service request failed.");
    error.status = 503;
    error.code = authError.code || "AUTH_SERVICE_UNAVAILABLE";
    error.publicMessage = "Unable to connect to the authentication service. Please try again.";
    error.cause = authError;
    throw error;
  }
  if (authError || !userData || !userData.user) {
    const error = new Error("The access token is invalid or has expired.");
    error.status = 401;
    error.code = "AUTH_SESSION_INVALID";
    error.publicMessage = "Session expired. Please sign in again.";
    throw error;
  }

  const service = (dependencies.createServiceClient || createServiceClient)();
  await assertAdmin(service, userData.user);

  return { client: service, user: userData.user };
}

module.exports = { assertAdmin, createPublicClient, createServiceClient, getBearerToken, getServiceKey, requireAdmin };

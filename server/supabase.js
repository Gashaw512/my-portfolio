const { createClient } = require("@supabase/supabase-js");
const { randomUUID } = require("node:crypto");
const requestIds = new WeakMap();

function getRequestCorrelationId(req) {
  if (req && typeof req === "object" && requestIds.has(req)) return requestIds.get(req);
  const headers = req.headers || {};
  const candidate = headers["x-vercel-id"] || headers["x-request-id"];
  const requestId = typeof candidate === "string" && /^[A-Za-z0-9._:-]{1,120}$/.test(candidate)
    ? candidate
    : randomUUID();
  if (req && typeof req === "object") requestIds.set(req, requestId);
  return requestId;
}

function getProjectRef(url) {
  try {
    const hostname = new URL(url).hostname;
    return hostname.endsWith(".supabase.co") ? hostname.slice(0, -".supabase.co".length) : "custom-host";
  } catch {
    return "invalid-url";
  }
}

function sanitizeDiagnosticMessage(message) {
  return String(message || "No upstream message")
    .replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
    .replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(?:\.[A-Za-z0-9_-]*)?\b/g, "[REDACTED_TOKEN]")
    .replace(/\b(?:sb_secret|sb_publishable|sbp|sba)_[A-Za-z0-9_-]{8,}\b/gi, "[REDACTED_KEY]")
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[REDACTED_EMAIL]")
    .slice(0, 240);
}

function logAdminDiagnostic(req, stage, fields, dependencies) {
  const diagnostic = {
    event: "admin_verification",
    request_id: getRequestCorrelationId(req),
    stage,
    ...fields
  };
  const logger = dependencies.logDiagnostic || ((entry) => {
    const method = entry.http_status >= 500 ? "error" : "info";
    console[method]("[admin-verification]", entry);
  });
  logger(diagnostic);
}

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
    logAdminDiagnostic(req, "configuration", {
      http_status: error.status,
      error_code: error.code,
      supabase_project_ref: url ? getProjectRef(url) : "missing",
      allowlist_query_reached: false
    }, dependencies);
    error.diagnosticLogged = true;
    throw error;
  }

  let userData;
  let authError;
  try {
    const authClient = (dependencies.createAuthClient || (() => createClient(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    })))();
    ({ data: userData, error: authError } = await authClient.auth.getUser(token));
  } catch (cause) {
    const error = new Error("Supabase authentication service request failed.");
    error.status = 503;
    error.code = "AUTH_SERVICE_UNAVAILABLE";
    error.publicMessage = "Unable to connect to the authentication service. Please try again.";
    error.cause = cause;
    logAdminDiagnostic(req, "auth_verification", {
      http_status: error.status,
      upstream_http_status: Number.isInteger(cause && cause.status) ? cause.status : null,
      error_code: cause && cause.code ? sanitizeDiagnosticMessage(cause.code) : error.code,
      message: sanitizeDiagnosticMessage(cause && cause.message),
      supabase_project_ref: getProjectRef(url),
      allowlist_query_reached: false
    }, dependencies);
    error.diagnosticLogged = true;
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
    logAdminDiagnostic(req, "auth_verification", {
      http_status: error.status,
      upstream_http_status: Number.isInteger(authError.status) ? authError.status : null,
      error_code: authError.code ? sanitizeDiagnosticMessage(authError.code) : error.code,
      message: sanitizeDiagnosticMessage(authError.message),
      supabase_project_ref: getProjectRef(url),
      allowlist_query_reached: false
    }, dependencies);
    error.diagnosticLogged = true;
    throw error;
  }
  if (authError || !userData || !userData.user) {
    const error = new Error("The access token is invalid or has expired.");
    error.status = 401;
    error.code = "AUTH_SESSION_INVALID";
    error.publicMessage = "Session expired. Please sign in again.";
    logAdminDiagnostic(req, "auth_verification", {
      http_status: error.status,
      upstream_http_status: Number.isInteger(authError && authError.status) ? authError.status : null,
      error_code: authError && authError.code ? sanitizeDiagnosticMessage(authError.code) : error.code,
      message: sanitizeDiagnosticMessage(authError && authError.message),
      supabase_project_ref: getProjectRef(url),
      allowlist_query_reached: false
    }, dependencies);
    error.diagnosticLogged = true;
    throw error;
  }

  logAdminDiagnostic(req, "auth_verified", {
    http_status: 200,
    supabase_project_ref: getProjectRef(url),
    user_id_present: Boolean(userData.user.id),
    allowlist_query_reached: false
  }, dependencies);

  let service;
  try {
    service = (dependencies.createServiceClient || createServiceClient)();
  } catch (error) {
    logAdminDiagnostic(req, "allowlist_client_initialization", {
      http_status: Number.isInteger(error.status) ? error.status : 503,
      upstream_http_status: Number.isInteger(error.status) ? error.status : null,
      error_code: error.code || "ADMIN_CLIENT_INITIALIZATION_FAILED",
      message: sanitizeDiagnosticMessage(error.message),
      supabase_project_ref: getProjectRef(url),
      user_id_present: Boolean(userData.user.id),
      allowlist_query_reached: false
    }, dependencies);
    error.diagnosticLogged = true;
    throw error;
  }

  try {
    await assertAdmin(service, userData.user);
  } catch (error) {
    const cause = error.cause || error;
    logAdminDiagnostic(req, "allowlist_lookup", {
      http_status: Number.isInteger(error.status) ? error.status : 503,
      upstream_http_status: Number.isInteger(cause.status) ? cause.status : null,
      error_code: cause.code ? sanitizeDiagnosticMessage(cause.code) : error.code || "ADMIN_ALLOWLIST_LOOKUP_FAILED",
      message: sanitizeDiagnosticMessage(cause.message),
      supabase_project_ref: getProjectRef(url),
      user_id_present: Boolean(userData.user.id),
      allowlist_query_reached: true,
      allowlist_match: error.code === "ADMIN_NOT_ALLOWLISTED" ? false : null
    }, dependencies);
    error.diagnosticLogged = true;
    throw error;
  }

  logAdminDiagnostic(req, "allowlist_lookup", {
    http_status: 200,
    supabase_project_ref: getProjectRef(url),
    user_id_present: Boolean(userData.user.id),
    allowlist_query_reached: true,
    allowlist_match: true
  }, dependencies);

  return { client: service, user: userData.user };
}

module.exports = {
  assertAdmin,
  createPublicClient,
  createServiceClient,
  getBearerToken,
  getServiceKey,
  getRequestCorrelationId,
  requireAdmin,
  sanitizeDiagnosticMessage
};

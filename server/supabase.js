const { createClient } = require("@supabase/supabase-js");

function getSupabaseUrl() {
  return process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
}

function createServiceClient() {
  const url = getSupabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    const error = new Error("Supabase server configuration is incomplete.");
    error.status = 503;
    throw error;
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function getBearerToken(req) {
  const authorization = req.headers.authorization || "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    const error = new Error("Sign in with an authorized administrator account.");
    error.status = 401;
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

  if (adminError) throw adminError;
  if (!admin) {
    const error = new Error("This account is not authorized to manage the portfolio.");
    error.status = 403;
    throw error;
  }
}

async function requireAdmin(req) {
  const token = getBearerToken(req);

  const url = getSupabaseUrl();
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;
  if (!url || !anonKey || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const error = new Error("Supabase server configuration is incomplete.");
    error.status = 503;
    throw error;
  }

  const authClient = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const { data: userData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !userData.user) {
    const error = new Error("Your session is invalid or has expired. Sign in again.");
    error.status = 401;
    throw error;
  }

  const service = createServiceClient();
  await assertAdmin(service, userData.user);

  return { client: service, user: userData.user };
}

module.exports = { assertAdmin, createServiceClient, getBearerToken, requireAdmin };

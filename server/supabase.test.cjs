const test = require("node:test");
const assert = require("node:assert/strict");
const { assertAdmin, createPublicClient, createServiceClient, getBearerToken, requireAdmin } = require("./supabase");
const { sendFailure } = require("./http");

const userId = "00000000-0000-4000-8000-000000000001";

function allowlistClient(matchingId, expectedUserId = matchingId) {
  return {
    from: (table) => {
      assert.equal(table, "admin_users");
      return {
        select: (columns) => {
          assert.equal(columns, "user_id");
          return {
            eq: (column, value) => {
              assert.equal(column, "user_id");
              assert.equal(value, expectedUserId);
              return {
                maybeSingle: async () => ({
                  data: matchingId ? { user_id: matchingId } : null,
                  error: null
                })
              };
            }
          };
        }
      };
    }
  };
}

async function withSupabaseEnvironment(run) {
  const names = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY"];
  const previous = Object.fromEntries(names.map((name) => [name, process.env[name]]));
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_ANON_KEY = "test-anon-key";
  delete process.env.SUPABASE_SECRET_KEY;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-server-key";
  try {
    await run();
  } finally {
    names.forEach((name) => {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    });
  }
}

test("public database reads use the anon key without requiring service-role access", async () => {
  await withSupabaseEnvironment(async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    let clientOptions;
    const client = createPublicClient({
      createClient: (...args) => {
        clientOptions = args;
        return { public: true };
      }
    });

    assert.deepEqual(client, { public: true });
    assert.equal(clientOptions[0], "https://example.supabase.co");
    assert.equal(clientOptions[1], "test-anon-key");
    assert.deepEqual(clientOptions[2], {
      auth: { autoRefreshToken: false, persistSession: false }
    });
  });
});

test("service clients use the current Supabase secret key server-side", async () => {
  await withSupabaseEnvironment(async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    process.env.SUPABASE_SECRET_KEY = "test-secret-key";
    let clientOptions;
    const client = createServiceClient({
      createClient: (...args) => {
        clientOptions = args;
        return { service: true };
      }
    });

    assert.deepEqual(client, { service: true });
    assert.equal(clientOptions[0], "https://example.supabase.co");
    assert.equal(clientOptions[1], "test-secret-key");
  });
});

test("service clients continue to support the legacy service-role key", async () => {
  await withSupabaseEnvironment(async () => {
    let clientOptions;
    createServiceClient({
      createClient: (...args) => {
        clientOptions = args;
        return { service: true };
      }
    });

    assert.equal(clientOptions[1], "test-server-key");
  });
});

test("admin APIs reject requests without a bearer token", () => {
  assert.throws(
    () => getBearerToken({ headers: {} }),
    (error) => error.status === 401
  );
});

test("admin verification reports unavailable when no server secret key is configured", async () => {
  await withSupabaseEnvironment(async () => {
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    await assert.rejects(requireAdmin({
      headers: { authorization: "Bearer verified-access-token" }
    }), (error) => error.status === 503 && error.code === "SUPABASE_SERVER_CONFIGURATION_MISSING");
  });
});

test("admin APIs reject authenticated users that are not on the admin list", async () => {
  await assert.rejects(assertAdmin(allowlistClient(null, userId), { id: userId }), (error) => error.status === 403);
});

test("admin database errors fail closed", async () => {
  const client = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: new Error("database unavailable") })
        })
      })
    })
  };

  await assert.rejects(assertAdmin(client, { id: userId }), (error) => (
    error.status === 503 && error.cause.message === "database unavailable"
  ));
});

test("admin verification authenticates the bearer token and authorizes by the returned UUID", async () => {
  await withSupabaseEnvironment(async () => {
    const user = { id: userId, email: "ADMIN@example.com" };
    let verifiedToken;
    const diagnostics = [];
    const serviceClient = allowlistClient(userId);
    const result = await requireAdmin({
      headers: { authorization: "Bearer verified-access-token", "x-vercel-id": "test-request-123" }
    }, {
      logDiagnostic: (entry) => diagnostics.push(entry),
      createAuthClient: () => ({
        auth: {
          getUser: async (token) => {
            verifiedToken = token;
            return { data: { user }, error: null };
          }
        }
      }),
      createServiceClient: () => serviceClient
    });

    assert.equal(verifiedToken, "verified-access-token");
    assert.equal(result.user, user);
    assert.equal(result.client, serviceClient);
    assert.deepEqual(diagnostics.map(({ stage }) => stage), ["auth_verified", "allowlist_lookup"]);
    assert.equal(diagnostics[0].request_id, "test-request-123");
    assert.equal(diagnostics[1].request_id, "test-request-123");
    assert.equal(diagnostics[0].supabase_project_ref, "example");
    assert.equal(diagnostics[1].allowlist_query_reached, true);
    assert.equal(diagnostics[1].allowlist_match, true);
    assert.equal(JSON.stringify(diagnostics).includes("verified-access-token"), false);
  });
});

test("admin verification accepts the current Supabase secret key variable", async () => {
  await withSupabaseEnvironment(async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    process.env.SUPABASE_SECRET_KEY = "test-secret-key";
    const user = { id: userId, email: "ADMIN@example.com" };
    const serviceClient = allowlistClient(userId);
    const result = await requireAdmin({
      headers: { authorization: "Bearer verified-access-token" }
    }, {
      createAuthClient: () => ({
        auth: {
          getUser: async () => ({ data: { user }, error: null })
        }
      }),
      createServiceClient: () => serviceClient
    });

    assert.equal(result.user, user);
    assert.equal(result.client, serviceClient);
  });
});

test("expired access tokens are rejected before allowlist lookup", async () => {
  await withSupabaseEnvironment(async () => {
    let allowlistChecked = false;
    await assert.rejects(requireAdmin({
      headers: { authorization: "Bearer expired-access-token" }
    }, {
      createAuthClient: () => ({
        auth: {
          getUser: async () => ({ data: { user: null }, error: { status: 401 } })
        }
      }),
      createServiceClient: () => {
        allowlistChecked = true;
        return allowlistClient(userId);
      }
    }), (error) => error.status === 401 && /expired/i.test(error.publicMessage));
    assert.equal(allowlistChecked, false);
  });
});

test("Supabase bad_jwt responses are rejected as invalid sessions", async () => {
  await withSupabaseEnvironment(async () => {
    let allowlistChecked = false;
    const diagnostics = [];
    await assert.rejects(requireAdmin({
      headers: { authorization: "Bearer malformed-access-token", "x-vercel-id": "bad-jwt-request" }
    }, {
      logDiagnostic: (entry) => diagnostics.push(entry),
      createAuthClient: () => ({
        auth: {
          getUser: async () => ({
            data: { user: null },
            error: { status: 403, code: "bad_jwt" }
          })
        }
      }),
      createServiceClient: () => {
        allowlistChecked = true;
        return allowlistClient(userId);
      }
    }), (error) => error.status === 401 && /expired/i.test(error.publicMessage));
    assert.equal(allowlistChecked, false);
    assert.equal(diagnostics[0].stage, "auth_verification");
    assert.equal(diagnostics[0].request_id, "bad-jwt-request");
    assert.equal(diagnostics[0].upstream_http_status, 403);
    assert.equal(diagnostics[0].allowlist_query_reached, false);
    assert.equal(JSON.stringify(diagnostics).includes("malformed-access-token"), false);
  });
});

test("auth diagnostics redact upstream tokens and emails", async () => {
  await withSupabaseEnvironment(async () => {
    const diagnostics = [];
    await assert.rejects(requireAdmin({
      headers: { authorization: "Bearer sensitive-access-token" }
    }, {
      logDiagnostic: (entry) => diagnostics.push(entry),
      createAuthClient: () => ({
        auth: {
          getUser: async () => ({
            data: { user: null },
            error: {
              status: 503,
              code: "upstream_error",
              message: "Auth failure for user@example.com eyJabcdefgh.abcdefgh.abcdefgh"
            }
          })
        }
      })
    }), (error) => error.status === 503);

    const serialized = JSON.stringify(diagnostics);
    assert.equal(diagnostics[0].upstream_http_status, 503);
    assert.equal(diagnostics[0].error_code, "upstream_error");
    assert.equal(serialized.includes("sensitive-access-token"), false);
    assert.equal(serialized.includes("user@example.com"), false);
    assert.equal(serialized.includes("eyJabcdefgh"), false);
    assert.equal(serialized.includes("[REDACTED_EMAIL]"), true);
    assert.equal(serialized.includes("[REDACTED_TOKEN]"), true);
  });
});

test("allowlist diagnostics distinguish lookup failures from missing admin records", async () => {
  await withSupabaseEnvironment(async () => {
    const diagnostics = [];
    await assert.rejects(requireAdmin({
      headers: { authorization: "Bearer verified-access-token", "x-vercel-id": "allowlist-failure" }
    }, {
      logDiagnostic: (entry) => diagnostics.push(entry),
      createAuthClient: () => ({
        auth: {
          getUser: async () => ({ data: { user: { id: userId } }, error: null })
        }
      }),
      createServiceClient: () => ({
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: null,
                error: { code: "42501", message: "permission denied for admin@example.com", status: 403 }
              })
            })
          })
        })
      })
    }), (error) => error.status === 503 && error.code === "ADMIN_ALLOWLIST_LOOKUP_FAILED");

    const lookup = diagnostics[1];
    assert.equal(lookup.stage, "allowlist_lookup");
    assert.equal(lookup.request_id, "allowlist-failure");
    assert.equal(lookup.allowlist_query_reached, true);
    assert.equal(lookup.allowlist_match, null);
    assert.equal(lookup.upstream_http_status, 403);
    assert.equal(lookup.error_code, "42501");
    assert.equal(lookup.message.includes("admin@example.com"), false);
  });
});

test("authenticated ordinary users are denied before admin data is returned", async () => {
  await withSupabaseEnvironment(async () => {
    const ordinaryUserId = "00000000-0000-4000-8000-000000000002";
    await assert.rejects(requireAdmin({
      headers: { authorization: "Bearer ordinary-user-token" }
    }, {
      createAuthClient: () => ({
        auth: {
          getUser: async () => ({
            data: { user: { id: ordinaryUserId, email: "visitor@example.com" } },
            error: null
          })
        }
      }),
      createServiceClient: () => allowlistClient(null, ordinaryUserId)
    }), (error) => error.status === 403 && /not authorized/i.test(error.publicMessage));
  });
});

test("admin failures expose safe status-specific messages", () => {
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(statusCode) { this.statusCode = statusCode; return this; },
    json(body) { this.body = body; return this; }
  };
  const error = new Error("database credentials or internal details");
  error.status = 503;
  error.publicMessage = "Administrator verification is temporarily unavailable.";
  const originalConsoleError = console.error;
  let logArguments;
  console.error = (...args) => { logArguments = args; };
  try {
    sendFailure(res, error, "Admin session verification failed");
  } finally {
    console.error = originalConsoleError;
  }

  assert.equal(res.statusCode, 503);
  assert.equal(res.body.error, "Administrator verification is temporarily unavailable.");
  assert.equal(res.headers["Cache-Control"], "no-store");
  assert.equal(logArguments[1].message, error.message);
});

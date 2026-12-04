const test = require("node:test");
const assert = require("node:assert/strict");
const { assertAdmin, getBearerToken } = require("./supabase");

test("admin APIs reject requests without a bearer token", () => {
  assert.throws(
    () => getBearerToken({ headers: {} }),
    (error) => error.status === 401
  );
});

test("admin APIs reject authenticated users that are not on the admin list", async () => {
  const client = {
    from: (table) => {
      assert.equal(table, "admin_users");
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: null, error: null })
          })
        })
      };
    }
  };

  await assert.rejects(assertAdmin(client, { id: "00000000-0000-4000-8000-000000000001" }), (error) => error.status === 403);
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

  await assert.rejects(assertAdmin(client, { id: "00000000-0000-4000-8000-000000000001" }), /database unavailable/);
});

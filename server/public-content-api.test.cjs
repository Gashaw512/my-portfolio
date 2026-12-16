const test = require("node:test");
const assert = require("node:assert/strict");
const contentHandler = require("../api/content");
const sitemapHandler = require("../api/sitemap");

function createResponse() {
  return {
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
    end() {
      return this;
    }
  };
}

function createQueryClient(result, calls) {
  const query = {
    select(columns) {
      calls.push(["select", columns]);
      return this;
    },
    eq(column, value) {
      calls.push(["eq", column, value]);
      return this;
    },
    order(column, options) {
      calls.push(["order", column, options]);
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve(result).then(resolve, reject);
    }
  };

  return {
    from(table) {
      calls.push(["from", table]);
      return query;
    }
  };
}

test("public content endpoint reads only published entries through its public client", async () => {
  const calls = [];
  const row = {
    id: "entry-1",
    kind: "projects",
    slug: "example-project",
    title: "Example project",
    payload: {},
    status: "published",
    featured: false,
    sort_order: 2,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-02T00:00:00Z",
    published_at: "2026-01-02T00:00:00Z"
  };
  const res = createResponse();

  await contentHandler({
    method: "GET",
    query: { kind: "projects" },
    headers: {}
  }, res, {
    createPublicClient: () => createQueryClient({ data: [row], error: null }, calls)
  });

  assert.equal(res.statusCode, 200);
  const { sort_order, ...expectedItem } = row;
  assert.deepEqual(res.body.items, [{ ...expectedItem, sortOrder: sort_order }]);
  assert.deepEqual(calls.filter(([method]) => method === "eq"), [
    ["eq", "status", "published"],
    ["eq", "kind", "projects"]
  ]);
  assert.deepEqual(calls.filter(([method]) => method === "order").map(([, column]) => column), [
    "sort_order",
    "published_at"
  ]);
  assert.equal(res.headers["Cache-Control"], "public, max-age=0, s-maxage=15");
});

test("sitemap uses public published-project reads", async () => {
  const calls = [];
  const res = createResponse();

  await sitemapHandler({
    method: "GET",
    headers: {}
  }, res, {
    createPublicClient: () => createQueryClient({
      data: [{ slug: "example-project" }],
      error: null
    }, calls)
  });

  assert.equal(res.statusCode, 200);
  assert.match(res.body, /\/project\/example-project/);
  assert.match(res.body, /\/security-case-studies\/example-project/);
  assert.match(res.body, /\/writing\/example-project/);
  assert.deepEqual(calls.filter(([method]) => method === "eq"), [
    ["eq", "kind", "projects"],
    ["eq", "status", "published"],
    ["eq", "kind", "security_case_studies"],
    ["eq", "status", "published"],
    ["eq", "kind", "publications"],
    ["eq", "status", "published"]
  ]);
});


test("public security case study reads are constrained to published content", async () => {
  const calls = [];
  const res = createResponse();
  await contentHandler({
    method: "GET",
    query: { kind: "security_case_studies" },
    headers: {}
  }, res, {
    createPublicClient: () => createQueryClient({ data: [], error: null }, calls)
  });

  assert.equal(res.statusCode, 200);
  assert.deepEqual(calls.filter(([method]) => method === "eq"), [
    ["eq", "status", "published"],
    ["eq", "kind", "security_case_studies"]
  ]);
});

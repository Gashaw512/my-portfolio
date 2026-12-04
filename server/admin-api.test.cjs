const test = require("node:test");
const assert = require("node:assert/strict");

const adminEndpoints = [
  { name: "session verification", handler: require("../api/admin/session"), method: "GET" },
  { name: "content reads", handler: require("../api/admin/content"), method: "GET" },
  { name: "content creation", handler: require("../api/admin/content"), method: "POST" },
  { name: "content edits and publishing", handler: require("../api/admin/content"), method: "PATCH" },
  { name: "content deletion", handler: require("../api/admin/content"), method: "DELETE" },
  { name: "media upload", handler: require("../api/admin/media"), method: "POST" },
  { name: "CV reads", handler: require("../api/admin/cv"), method: "GET" },
  { name: "CV publication", handler: require("../api/admin/cv"), method: "POST" },
  { name: "CV deletion", handler: require("../api/admin/cv"), method: "DELETE" }
];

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
    end() {
      return this;
    }
  };
}

for (const endpoint of adminEndpoints) {
  test(`anonymous requests are rejected by ${endpoint.name}`, async () => {
    const res = createResponse();
    await endpoint.handler({
      method: endpoint.method,
      headers: {},
      query: {},
      body: {}
    }, res);

    assert.equal(res.statusCode, 401);
    assert.match(res.body.error, /sign in/i);
    assert.equal(res.headers["Cache-Control"], "no-store");
  });
}

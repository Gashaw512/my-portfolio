const test = require("node:test");
const assert = require("node:assert/strict");
const { parseEntry } = require("./validation");

test("valid content is normalized and unknown payload keys are discarded", () => {
  const result = parseEntry({
    kind: "projects",
    title: "Liyu POS",
    status: "published",
    featured: true,
    sortOrder: 3,
    payload: {
      category: "Business software",
      shortDescription: "A point of sale project.",
      githubUrl: "https://github.com/Gashaw512/liyu-pos",
      internalNote: "must not be persisted"
    }
  });

  assert.equal(result.success, true);
  assert.equal(result.data.slug, "liyu-pos");
  assert.equal(result.data.payload.githubUrl, "https://github.com/Gashaw512/liyu-pos");
  assert.equal(Object.hasOwn(result.data.payload, "internalNote"), false);
  assert.deepEqual(result.data.payload.screenshots, []);
});

test("unsafe URLs and missing required fields are rejected", () => {
  const unsafeUrl = parseEntry({
    kind: "projects",
    title: "Unsafe project",
    status: "draft",
    payload: {
      category: "Security",
      shortDescription: "Project text.",
      githubUrl: "javascript:alert(1)"
    }
  });
  const missingRequired = parseEntry({
    kind: "experience",
    title: "Role",
    status: "draft",
    payload: { position: "Engineer" }
  });

  assert.equal(unsafeUrl.success, false);
  assert.equal(missingRequired.success, false);
});

test("invalid slugs and oversized lists are rejected", () => {
  const invalidSlug = parseEntry({
    kind: "skills",
    slug: "../private",
    title: "Security",
    status: "published",
    payload: { category: "Security", skills: ["Risk analysis"] }
  });
  const oversizedList = parseEntry({
    kind: "skills",
    title: "Security",
    status: "published",
    payload: { category: "Security", skills: Array.from({ length: 51 }, (_, index) => `Skill ${index}`) }
  });

  assert.equal(invalidSlug.success, false);
  assert.equal(oversizedList.success, false);
});

test("new project entries are valid when the ID is omitted", () => {
  const result = parseEntry({
    kind: "projects",
    title: "Zeelevate — Educational Platform",
    status: "published",
    sortOrder: 7,
    featured: false,
    payload: {
      category: "Education Technology / Full-stack Web Application",
      shortDescription: "A deployed educational platform for practical learning."
    }
  });

  assert.equal(result.success, true);
  assert.equal(result.data.slug, "zeelevate-educational-platform");
  assert.deepEqual(result.data.payload.features, []);
  assert.deepEqual(result.data.payload.technologies, []);
  assert.equal(result.data.payload.liveUrl, "");
});

test("an explicitly empty ID is rejected with a useful validation message", () => {
  const result = parseEntry({
    id: "",
    kind: "projects",
    title: "Zeelevate",
    status: "draft",
    payload: {
      category: "Education Technology",
      shortDescription: "A learning platform."
    }
  });

  assert.equal(result.success, false);
  assert.match(result.error, /entry ID is invalid/i);
});


test("security case studies accept structured public-safe content", () => {
  const result = parseEntry({
    kind: "security_case_studies",
    title: "Application security review",
    status: "draft",
    payload: {
      summary: "A public overview of an authorized application security assessment.",
      platform: "Web application",
      securityDomains: ["Authentication", "Authorization"],
      controlsAssessed: ["Session management"],
      references: ["https://owasp.org/"]
    }
  });

  assert.equal(result.success, true);
  assert.equal(result.data.kind, "security_case_studies");
  assert.deepEqual(result.data.payload.securityDomains, ["Authentication", "Authorization"]);
  assert.deepEqual(result.data.payload.deliverables, []);
});

test("project engineering and security fields remain optional", () => {
  const result = parseEntry({
    kind: "projects",
    title: "Optional project detail fields",
    status: "draft",
    payload: {
      category: "Software",
      shortDescription: "A project with only the existing required fields."
    }
  });

  assert.equal(result.success, true);
  assert.equal(result.data.payload.securityConsiderations, "");
  assert.equal(result.data.payload.relatedProjects.length, 0);
});


test("publication Markdown content supports long articles and validated content types", () => {
  const result = parseEntry({
    kind: "publications",
    title: "A technical article",
    status: "draft",
    payload: {
      contentType: "article",
      summary: "A short article summary.",
      content: "# Introduction\\n\\n" + "Security engineering. ".repeat(1200)
    }
  });
  assert.equal(result.success, true);
  assert.equal(result.data.payload.contentType, "article");
  assert.ok(result.data.payload.content.length > 2048);

  const invalidType = parseEntry({
    kind: "publications",
    title: "Invalid content type",
    status: "draft",
    payload: { contentType: "unknown", summary: "Summary." }
  });
  assert.equal(invalidType.success, false);
});

test("publication Markdown is bounded to prevent oversized content submissions", () => {
  const result = parseEntry({
    kind: "publications",
    title: "Oversized article",
    status: "draft",
    payload: { contentType: "article", summary: "Summary.", content: "x".repeat(50001) }
  });
  assert.equal(result.success, false);
  assert.match(result.error, /Article body/);
});


test("legacy publications without a content type remain formal publications", () => {
  const result = parseEntry({
    kind: "publications",
    title: "Existing publication",
    status: "published",
    payload: { summary: "An existing publication summary." }
  });
  assert.equal(result.success, true);
  assert.equal(result.data.payload.contentType, "formal-publication");
});

const { z } = require("zod");
const { collectionFields } = require("../src/data/collections");

const collectionKinds = Object.keys(collectionFields);

const entryEnvelope = z.object({
  id: z.string().uuid().optional(),
  kind: z.enum(collectionKinds),
  slug: z.string().max(120).optional(),
  title: z.string().trim().min(1).max(180),
  payload: z.record(z.unknown()),
  status: z.enum(["draft", "published"]),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(-100000).max(100000).default(0)
}).strict();

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

function validateField(field, value) {
  if (field.type === "checkbox") return typeof value === "boolean";
  if (field.type === "select") return typeof value === "string" && field.options.some((option) => option.value === value);
  if (field.type === "list" || field.type === "urls" || field.type === "images") {
    if (!Array.isArray(value) || value.length > 50) return false;
    return value.every((item) =>
      typeof item === "string" &&
      item.length <= 2048 &&
      (field.type === "list" || isSafeUrl(item))
    );
  }
  if (typeof value !== "string" || value.length > (field.type === "markdown" ? 50000 : field.type === "textarea" ? 20000 : 2048)) {
    return false;
  }
  if (field.type === "url" || field.type === "image" || field.type === "asset") return value === "" || isSafeUrl(value);
  if (field.type === "date") return value === "" || /^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.test(value);
  return true;
}

function isSafeUrl(value) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
  } catch {
    return false;
  }
}

function parseEntry(input) {
  const parsed = entryEnvelope.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path?.join(".");
    if (field === "id") {
      return { success: false, error: "The entry ID is invalid. Please reopen the entry and try again." };
    }
    return {
      success: false,
      error: field ? `${field} is missing or invalid.` : "Entry details are missing or invalid."
    };
  }

  const entry = parsed.data;
  const fields = collectionFields[entry.kind];
  const payload = {};
  for (const field of fields) {
    const value = entry.payload[field.name];
    if ((value === undefined || value === null || value === "") && !field.required) {
      payload[field.name] = field.type === "list" || field.type === "urls" || field.type === "images"
        ? []
        : field.type === "checkbox" ? false : field.type === "select" ? (field.options?.[0]?.value || "") : "";
      continue;
    }
    if (value === undefined || value === null || !validateField(field, value)) {
      return { success: false, error: `${field.label} is missing or invalid.` };
    }
    payload[field.name] = value;
  }

  const slug = (entry.slug || slugify(entry.title)).trim();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { success: false, error: "Use a URL-safe slug containing lowercase letters, numbers, and hyphens." };
  }

  return {
    success: true,
    data: {
      ...entry,
      slug,
      payload,
      featured: entry.featured || false,
      sortOrder: entry.sortOrder || 0
    }
  };
}

module.exports = { collectionKinds, isSafeUrl, parseEntry };

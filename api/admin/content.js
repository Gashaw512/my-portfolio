const { methodNotAllowed, readJson, sendFailure, sendJson } = require("../../server/http");
const { collectionKinds, parseEntry } = require("../../server/validation");
const { requireAdmin } = require("../../server/supabase");

const columns = "id,kind,slug,title,payload,status,featured,sort_order,created_at,updated_at,published_at";

module.exports = async function handler(req, res) {
  if (!["GET", "POST", "PATCH", "DELETE"].includes(req.method)) {
    return methodNotAllowed(res, ["GET", "POST", "PATCH", "DELETE"]);
  }

  try {
    const { client, user } = await requireAdmin(req);

    if (req.method === "GET") {
      const kind = typeof req.query.kind === "string" ? req.query.kind : "";
      if (kind && !collectionKinds.includes(kind)) {
        return sendJson(res, 400, { error: "Unknown portfolio content type." });
      }

      let query = client.from("portfolio_entries").select(columns);
      if (kind) query = query.eq("kind", kind);
      const { data, error } = await query.order("sort_order", { ascending: true }).order("updated_at", { ascending: false });
      if (error) throw error;
      return sendJson(res, 200, { items: data });
    }

    const body = readJson(req, 65536);
    if (req.method === "DELETE") {
      if (typeof body.id !== "string") return sendJson(res, 400, { error: "A content entry ID is required." });
      const { error } = await client.from("portfolio_entries").delete().eq("id", body.id);
      if (error) throw error;
      return sendJson(res, 200, { deleted: true });
    }

    const parsed = parseEntry(body);
    if (!parsed.success) return sendJson(res, 400, { error: parsed.error });
    const entry = parsed.data;
    const record = {
      kind: entry.kind,
      slug: entry.slug,
      title: entry.title,
      payload: entry.payload,
      status: entry.status,
      featured: entry.featured,
      sort_order: entry.sortOrder,
      created_by: user.id
    };

    let result;
    if (req.method === "POST") {
      result = await client.from("portfolio_entries").insert(record).select(columns).single();
    } else {
      if (!entry.id) return sendJson(res, 400, { error: "An entry ID is required to update content." });
      const { created_by, ...updates } = record;
      result = await client.from("portfolio_entries").update(updates).eq("id", entry.id).select(columns).single();
    }
    if (result.error) {
      if (result.error.code === "23505") return sendJson(res, 409, { error: "That slug is already in use for this section." });
      if (result.error.code === "PGRST116") return sendJson(res, 404, { error: "The content entry no longer exists." });
      throw result.error;
    }
    return sendJson(res, req.method === "POST" ? 201 : 200, { item: result.data });
  } catch (error) {
    return sendFailure(
      res,
      error,
      "Admin portfolio content request failed",
      "The administrator workspace is temporarily unavailable. Please try again."
    );
  }
};

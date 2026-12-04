const { collectionKinds } = require("../server/validation");
const { sendFailure, sendJson, methodNotAllowed } = require("../server/http");
const { createPublicClient } = require("../server/supabase");

module.exports = async function handler(req, res, dependencies = {}) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  try {
    const kind = typeof req.query.kind === "string" ? req.query.kind : "";
    if (kind && !collectionKinds.includes(kind)) {
      return sendJson(res, 400, { error: "Unknown portfolio content type." });
    }

    const client = (dependencies.createPublicClient || createPublicClient)();
    let query = client
      .from("portfolio_entries")
      .select("id,kind,slug,title,payload,status,featured,sort_order,created_at,updated_at,published_at")
      .eq("status", "published");

    if (kind) query = query.eq("kind", kind);
    if (typeof req.query.slug === "string") query = query.eq("slug", req.query.slug);

    const { data, error } = await query.order("sort_order", { ascending: true }).order("published_at", { ascending: false });
    if (error) throw error;

    return sendJson(res, 200, {
      items: data.map(({ sort_order, ...item }) => ({ ...item, sortOrder: sort_order }))
    }, {
      "Cache-Control": "public, max-age=0, s-maxage=15"
    });
  } catch (error) {
    return sendFailure(res, error, "Public portfolio content request failed");
  }
};

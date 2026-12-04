const { sendFailure, sendJson, methodNotAllowed } = require("../server/http");
const { createServiceClient } = require("../server/supabase");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  try {
    const client = createServiceClient();
    const { data: version, error } = await client
      .from("cv_versions")
      .select("storage_path,file_name,file_size,created_at")
      .eq("is_active", true)
      .maybeSingle();
    if (error) throw error;
    if (!version) return sendJson(res, 404, { error: "No published CV is available yet." });

    if (req.query.metadata === "1") {
      return sendJson(res, 200, {
        fileName: version.file_name,
        fileSize: version.file_size,
        updatedAt: version.created_at
      });
    }

    const download = req.query.download === "1";
    const { data, error: signError } = await client.storage
      .from("portfolio-cv")
      .createSignedUrl(version.storage_path, 60, download ? { download: version.file_name } : {});
    if (signError) throw signError;

    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Location", data.signedUrl);
    return res.status(302).end();
  } catch (error) {
    return sendFailure(res, error, "Public CV request failed");
  }
};

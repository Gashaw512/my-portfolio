const { methodNotAllowed, readJson, sendFailure, sendJson } = require("../../server/http");
const { requireAdmin } = require("../../server/supabase");

const maxFileSize = 10 * 1024 * 1024;
const cvName = "Gashaw_Kidanu_CV.pdf";

module.exports = async function handler(req, res) {
  if (!["GET", "POST", "DELETE"].includes(req.method)) {
    return methodNotAllowed(res, ["GET", "POST", "DELETE"]);
  }

  try {
    const { client, user } = await requireAdmin(req);

    if (req.method === "GET") {
      const { data, error } = await client
        .from("cv_versions")
        .select("id,storage_path,file_size,is_active,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return sendJson(res, 200, { versions: data });
    }

    const body = readJson(req, 2048);
    if (req.method === "POST") {
      if (
        typeof body.storagePath !== "string" ||
        !body.storagePath.startsWith(`${user.id}/`) ||
        !body.storagePath.endsWith(".pdf")
      ) {
        return sendJson(res, 400, { error: "Upload the PDF to your private CV storage first." });
      }

      const { data: file, error: downloadError } = await client.storage
        .from("portfolio-cv")
        .download(body.storagePath);
      if (downloadError) throw downloadError;
      if (!file || file.size < 1 || file.size > maxFileSize) {
        return sendJson(res, 400, { error: "The CV must be a PDF no larger than 10 MB." });
      }

      const signature = new Uint8Array(await file.slice(0, 5).arrayBuffer());
      if (String.fromCharCode(...signature) !== "%PDF-") {
        return sendJson(res, 400, { error: "The uploaded file is not a valid PDF." });
      }

      const { data: version, error: publishError } = await client.rpc("publish_cv_version", {
        p_storage_path: body.storagePath,
        p_file_size: file.size,
        p_created_by: user.id
      });
      if (publishError) throw publishError;

      return sendJson(res, 201, {
        version: {
          id: version.id,
          fileSize: version.file_size,
          isActive: version.is_active,
          createdAt: version.created_at
        }
      });
    }

    if (typeof body.id !== "string") {
      return sendJson(res, 400, { error: "A CV version ID is required." });
    }
    const { data: version, error: findError } = await client
      .from("cv_versions")
      .select("id,storage_path,is_active")
      .eq("id", body.id)
      .maybeSingle();
    if (findError) throw findError;
    if (!version) return sendJson(res, 404, { error: "That CV version no longer exists." });
    if (version.is_active) {
      return sendJson(res, 409, { error: "The active CV cannot be deleted. Publish a replacement first." });
    }

    const { error: removeError } = await client.storage.from("portfolio-cv").remove([version.storage_path]);
    if (removeError) throw removeError;
    const { error: deleteError } = await client.from("cv_versions").delete().eq("id", version.id);
    if (deleteError) throw deleteError;
    return sendJson(res, 200, { deleted: true });
  } catch (error) {
    return sendFailure(
      res,
      error,
      "Admin CV request failed",
      "The administrator workspace is temporarily unavailable. Please try again."
    );
  }
};

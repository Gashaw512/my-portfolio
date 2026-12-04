const crypto = require("node:crypto");
const { methodNotAllowed, readJson, sendFailure, sendJson } = require("../../server/http");
const { certificateTypes, detectFileType, imageTypes } = require("../../server/media");
const { requireAdmin } = require("../../server/supabase");

function invalidRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    const { client, user } = await requireAdmin(req);
    const body = readJson(req, 2048);
    if (
      typeof body.storagePath !== "string" ||
      !body.storagePath.startsWith(`${user.id}/`) ||
      !/^[0-9a-f-]{36}\.[a-z0-9]{2,5}$/i.test(body.storagePath.slice(user.id.length + 1)) ||
      !["image", "certificate"].includes(body.mediaType)
    ) {
      throw invalidRequest("Upload a supported image or certificate file first.");
    }

    const { data: file, error: downloadError } = await client.storage
      .from("portfolio-upload-staging")
      .download(body.storagePath);
    if (downloadError) throw downloadError;
    const maxSize = body.mediaType === "image" ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
    if (!file || file.size < 1 || file.size > maxSize) {
      throw invalidRequest(body.mediaType === "image"
        ? "The upload must be a JPEG, PNG, WebP or AVIF image no larger than 5 MB."
        : "The certificate must be a PDF or supported image no larger than 10 MB.");
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const actualType = detectFileType(bytes);
    const typeMap = body.mediaType === "image" ? imageTypes : certificateTypes;
    const metadata = typeMap[actualType];
    if (!metadata || bytes.length !== file.size) {
      throw invalidRequest("The file contents do not match a supported file type.");
    }

    const destinationPath = `${user.id}/${crypto.randomUUID()}.${metadata.extension}`;
    const { error: uploadError } = await client.storage
      .from(metadata.bucket)
      .upload(destinationPath, bytes, {
        contentType: actualType,
        cacheControl: "31536000",
        upsert: false
      });
    if (uploadError) throw uploadError;

    const { error: removeError } = await client.storage
      .from("portfolio-upload-staging")
      .remove([body.storagePath]);
    if (removeError) {
      await client.storage.from(metadata.bucket).remove([destinationPath]);
      throw removeError;
    }

    const { data: publicUrl } = client.storage.from(metadata.bucket).getPublicUrl(destinationPath);
    return sendJson(res, 201, { url: publicUrl.publicUrl, contentType: actualType, size: bytes.length });
  } catch (error) {
    return sendFailure(
      res,
      error,
      "Admin media upload failed",
      "The administrator workspace is temporarily unavailable. Please try again."
    );
  }
};

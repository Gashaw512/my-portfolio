const { methodNotAllowed, sendFailure, sendJson } = require("../../server/http");
const { requireAdmin } = require("../../server/supabase");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  try {
    const { user } = await requireAdmin(req);
    return sendJson(res, 200, { email: user.email || "" });
  } catch (error) {
    return sendFailure(
      res,
      error,
      "Admin session verification failed",
      "Administrator verification is temporarily unavailable."
    );
  }
};

function sendJson(res, status, value, headers) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  if (headers) {
    Object.entries(headers).forEach(([name, headerValue]) => res.setHeader(name, headerValue));
  }
  res.status(status).json(value);
}

function methodNotAllowed(res, methods) {
  res.setHeader("Allow", methods.join(", "));
  return sendJson(res, 405, { error: "Method not allowed." });
}

function readJson(req, maxBytes) {
  const contentType = req.headers["content-type"] || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    const error = new Error("Content-Type must be application/json.");
    error.status = 415;
    throw error;
  }

  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    const error = new Error("A JSON object is required.");
    error.status = 400;
    throw error;
  }

  if (Buffer.byteLength(JSON.stringify(body), "utf8") > maxBytes) {
    const error = new Error("Request body is too large.");
    error.status = 413;
    throw error;
  }
  return body;
}

function sendFailure(res, error, context) {
  const status = Number.isInteger(error && error.status) ? error.status : 500;
  if (status >= 500) {
    console.error(context, {
      code: error && error.code ? error.code : "INTERNAL_ERROR",
      message: error && error.message ? error.message : "Unexpected error"
    });
  }
  const message = status >= 500 ? "The request could not be completed. Please try again later." : error.message;
  return sendJson(res, status, { error: message });
}

module.exports = { methodNotAllowed, readJson, sendFailure, sendJson };

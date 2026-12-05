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

function sendFailure(res, error, context, fallbackPublicMessage) {
  const status = Number.isInteger(error && error.status) ? error.status : 500;
  if (status >= 500 && !(error && error.diagnosticLogged)) {
    const diagnostic = error && error.cause ? error.cause : error;
    console.error(context, {
      code: diagnostic && diagnostic.code ? diagnostic.code : error && error.code ? error.code : "INTERNAL_ERROR",
      message: diagnostic && diagnostic.message ? diagnostic.message : "Unexpected error"
    });
  }
  let message;
  if (error && error.publicMessage) {
    message = error.publicMessage;
  } else if (status >= 500 && fallbackPublicMessage) {
    message = fallbackPublicMessage;
  } else if (status >= 500) {
    message = "The request could not be completed. Please try again later.";
  } else {
    message = error.message;
  }
  return sendJson(res, status, { error: message });
}

module.exports = { methodNotAllowed, readJson, sendFailure, sendJson };

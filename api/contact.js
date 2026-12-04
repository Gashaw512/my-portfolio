const crypto = require("node:crypto");
const { z } = require("zod");
const { createServiceClient } = require("../server/supabase");
const { methodNotAllowed, readJson, sendFailure, sendJson } = require("../server/http");

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(5000),
  company: z.string().max(0).optional()
}).strict();

function requestIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) return forwarded.split(",")[0].trim();
  return req.socket && req.socket.remoteAddress ? req.socket.remoteAddress : "unknown";
}

function verifySameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin || typeof req.headers.host !== "string") return false;
  try {
    const originUrl = new URL(origin);
    const forwardedProto = req.headers["x-forwarded-proto"];
    const expectedProtocol = typeof forwardedProto === "string"
      ? forwardedProto.split(",")[0].trim()
      : req.socket && req.socket.encrypted ? "https" : "http";
    return originUrl.host === req.headers.host && originUrl.protocol === `${expectedProtocol}:`;
  } catch {
    return false;
  }
}

function plainText(value) {
  return value.replace(/\r/g, "").trim();
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!verifySameOrigin(req)) {
    return sendJson(res, 403, { error: "Submit this form from the portfolio website." });
  }

  try {
    const body = readJson(req, 12 * 1024);
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) return sendJson(res, 400, { error: "Check the form fields and try again." });
    if (parsed.data.company) return sendJson(res, 400, { error: "The form could not be accepted." });
    if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO_EMAIL || !process.env.CONTACT_FROM_EMAIL) {
      const error = new Error("Contact delivery is not configured.");
      error.status = 503;
      throw error;
    }

    const client = createServiceClient();
    const keyHash = crypto
      .createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY)
      .update(requestIp(req))
      .digest("hex");
    const { data: allowed, error: limitError } = await client.rpc("consume_contact_rate_limit", {
      p_key_hash: keyHash,
      p_limit: 5,
      p_window_seconds: 3600
    });
    if (limitError) throw limitError;
    if (!allowed) return sendJson(res, 429, { error: "Too many messages were submitted. Please try again later." });

    const { name, email, subject, message } = parsed.data;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: [process.env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `Portfolio inquiry: ${plainText(subject).replace(/\n+/g, " ")}`,
        text: [
          `Name: ${plainText(name)}`,
          `Email: ${plainText(email)}`,
          "",
          plainText(message)
        ].join("\n")
      })
    });
    if (!response.ok) {
      const error = new Error(`Contact provider returned ${response.status}.`);
      error.status = 502;
      throw error;
    }
    return sendJson(res, 200, { sent: true });
  } catch (error) {
    return sendFailure(res, error, "Contact form delivery failed");
  }
};

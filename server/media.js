const imageTypes = {
  "image/jpeg": { extension: "jpg", bucket: "portfolio-media" },
  "image/png": { extension: "png", bucket: "portfolio-media" },
  "image/webp": { extension: "webp", bucket: "portfolio-media" },
  "image/avif": { extension: "avif", bucket: "portfolio-media" }
};

const certificateTypes = {
  ...imageTypes,
  "application/pdf": { extension: "pdf", bucket: "portfolio-certificates" }
};

function detectFileType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (bytes.length >= 12 && bytes.toString("ascii", 4, 12).includes("ftyp")) {
    const brands = bytes.toString("ascii", 4, Math.min(bytes.length, 32));
    if (brands.includes("avif") || brands.includes("avis")) return "image/avif";
  }
  if (bytes.length >= 5 && bytes.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  return "";
}

module.exports = { certificateTypes, detectFileType, imageTypes };

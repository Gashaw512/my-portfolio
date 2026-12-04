const test = require("node:test");
const assert = require("node:assert/strict");
const { detectFileType } = require("./media");

test("detects supported uploads from their contents", () => {
  const examples = [
    [Buffer.from([0xff, 0xd8, 0xff, 0x00]), "image/jpeg"],
    [Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), "image/png"],
    [Buffer.from("RIFF0000WEBP"), "image/webp"],
    [Buffer.from("0000ftypavif"), "image/avif"],
    [Buffer.from("%PDF-1.7"), "application/pdf"]
  ];

  for (const [bytes, expected] of examples) {
    assert.equal(detectFileType(bytes), expected);
  }
});

test("rejects unknown and mislabeled file contents", () => {
  assert.equal(detectFileType(Buffer.from("<svg></svg>")), "");
  assert.equal(detectFileType(Buffer.from("not a PDF")), "");
});

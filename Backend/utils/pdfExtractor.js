const pdfParseModule = require("pdf-parse");

/**
 * Extract plain text from a PDF file buffer across supported pdf-parse versions.
 *
 * @param {Buffer} buffer - Raw PDF file bytes
 * @returns {Promise<string>} Extracted text content
 */
async function extractPdfText(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error("PDF buffer must be a non-empty Buffer");
  }

  if (typeof pdfParseModule === "function") {
    const res = await pdfParseModule(buffer);
    return res?.text || "";
  }

  if (pdfParseModule && typeof pdfParseModule.PDFParse === "function") {
    const parser = new pdfParseModule.PDFParse({ data: buffer });
    try {
      const res = await parser.getText();
      return typeof res === "string" ? res : (res && res.text ? res.text : "");
    } finally {
      if (typeof parser.destroy === "function") {
        await parser.destroy();
      }
    }
  }

  throw new Error("Unsupported pdf-parse version");
}

module.exports = { extractPdfText };

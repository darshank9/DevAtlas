/**
 * scripts/train_from_pdf.js
 *
 * Direct CLI tool to train the DevBot chatbot directly from local PDF files.
 *
 * Usage:
 *   node scripts/train_from_pdf.js "path/to/document.pdf"
 * Or put multiple PDFs inside a folder and pass the folder path:
 *   node scripts/train_from_pdf.js "./my_pdfs"
 */

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const PdfDocument = require("../models/PdfDocument");
const { fetchAllChunks } = require("../rag/fetchDocs");
const { buildIndex } = require("../rag/vectorizer");
const { extractPdfText } = require("../utils/pdfExtractor");

async function processFile(filePath) {
  console.log(`📄 Reading PDF: ${filePath}...`);
  const dataBuffer = fs.readFileSync(filePath);
  const textContent = await extractPdfText(dataBuffer);

  if (!textContent || !textContent.trim()) {
    console.warn(`⚠️  Skipping ${path.basename(filePath)} — could not extract text.`);
    return null;
  }

  const filename = path.basename(filePath);
  // Check if existing doc with same name exists and update it, or create new
  let doc = await PdfDocument.findOne({ filename });
  if (doc) {
    doc.content = textContent.trim();
    doc.uploadDate = new Date();
    await doc.save();
    console.log(`✅ Updated existing PDF record in DB: ${filename}`);
  } else {
    doc = await PdfDocument.create({
      filename,
      content: textContent.trim(),
    });
    console.log(`✅ Saved new PDF record to DB: ${filename}`);
  }
  return doc;
}

async function main() {
  const targetPath = process.argv[2];
  if (!targetPath) {
    console.error("❌ Please provide a path to a PDF file or folder of PDFs.");
    console.error("Example: node scripts/train_from_pdf.js ./docs/guide.pdf");
    process.exit(1);
  }

  if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI missing from .env");
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected!");

  const absolutePath = path.resolve(targetPath);
  if (!fs.existsSync(absolutePath)) {
    console.error(`❌ Path not found: ${absolutePath}`);
    process.exit(1);
  }

  const stats = fs.statSync(absolutePath);
  const filesToProcess = [];

  if (stats.isDirectory()) {
    const files = fs.readdirSync(absolutePath);
    for (const file of files) {
      if (file.toLowerCase().endsWith(".pdf")) {
        filesToProcess.push(path.join(absolutePath, file));
      }
    }
    console.log(`Found ${filesToProcess.length} PDF(s) in folder.`);
  } else if (absolutePath.toLowerCase().endsWith(".pdf")) {
    filesToProcess.push(absolutePath);
  } else {
    console.error("❌ File provided must be a .pdf");
    process.exit(1);
  }

  if (filesToProcess.length === 0) {
    console.log("⚠️  No PDF files found to process.");
    process.exit(0);
  }

  for (const file of filesToProcess) {
    await processFile(file);
  }

  console.log("\n🔄 Fetching all documents and re-building AI vector index...");
  const chunks = await fetchAllChunks();
  buildIndex(chunks);
  console.log(`\n🎉 Training Complete! DevBot is now trained on ${chunks.length} total sections.`);

  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});

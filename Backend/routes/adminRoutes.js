const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const { fetchAllChunks } = require("../rag/fetchDocs");
const { buildIndex } = require("../rag/vectorizer");
const { extractPdfText } = require("../utils/pdfExtractor");
const { requireAdminAuth } = require("../middleware/security");

const router = express.Router();
router.use(requireAdminAuth);

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_BYTES },
  fileFilter: (req, file, cb) => {
    const isPdfMime = file.mimetype === "application/pdf";
    const isPdfExt = (file.originalname || "").toLowerCase().endsWith(".pdf");
    if (isPdfMime || isPdfExt) {
      return cb(null, true);
    }
    return cb(new Error("Only PDF files are allowed"));
  },
});

const HtmlTag = require("../models/HtmlTag");
const CssBasics = require("../models/cssbasics");
const CssFlexbox = require("../models/cssflexbox");
const WebApi = require("../models/webapis");
const PdfDocument = require("../models/PdfDocument");
const {
  JsFundamentalsModel, JsFlowControlModel, JsFunctionsModel,
  JsObjectsModel, JsArraysModel, JsUtilitiesModel,
  JsES6Model, JsDOMModel, JsAsyncModel,
  JsStorageModel, JsModulesModel, JsErrorsModel,
  HttpIntroModel, HttpMethodsModel, HttpStatusModel, HttpHeadersModel,
} = require("../models");

const JS_MODEL_MAP = {
  "fundamentals": JsFundamentalsModel,
  "control-flow": JsFlowControlModel,
  "functions":    JsFunctionsModel,
  "objects":      JsObjectsModel,
  "arrays":       JsArraysModel,
  "utilities":    JsUtilitiesModel,
  "es6":          JsES6Model,
  "dom":          JsDOMModel,
  "async":        JsAsyncModel,
  "storage":      JsStorageModel,
  "modules":      JsModulesModel,
  "errors":       JsErrorsModel,
};

const HTTP_MODEL_MAP = {
  "intro":        HttpIntroModel,
  "methods":      HttpMethodsModel,
  "status-codes": HttpStatusModel,
  "headers":      HttpHeadersModel,
};

/**
 * Rebuild the in-memory TF-IDF index in the background after content changes.
 */
function refreshIndexAsync(sourceLabel = "Admin") {
  if (mongoose.connection.readyState !== 1) return;
  fetchAllChunks()
    .then((chunks) => {
      buildIndex(chunks);
      console.log(`[${sourceLabel}] Re-indexed chatbot model (${chunks.length} total chunks)`);
    })
    .catch((err) => console.error(`[${sourceLabel}] Index refresh error:`, err.message));
}

/**
 * Shared handler for creating or updating flat reference documents (HTML/CSS).
 */
async function handleReferenceUpsert(Model, res, body, entityName, responseKey) {
  const { _id, ...fields } = body || {};
  if (Object.keys(fields).length === 0) {
    return res.status(400).json({ error: `${entityName} payload cannot be empty` });
  }

  if (_id) {
    if (!mongoose.isValidObjectId(_id)) {
      return res.status(400).json({ error: `Invalid ${entityName} id` });
    }
    const updated = await Model.findByIdAndUpdate(
      _id,
      { $set: fields },
      { new: true, runValidators: false, strict: false }
    );
    if (!updated) return res.status(404).json({ error: `${entityName} not found` });
    refreshIndexAsync("Admin");
    return res.status(200).json({ message: `${entityName} updated`, [responseKey]: updated });
  }

  const created = new Model(fields);
  const saved = await created.save();
  refreshIndexAsync("Admin");
  return res.status(201).json({ message: `${entityName} added`, [responseKey]: saved });
}

/**
 * Shared handler for deleting a document by ObjectId.
 */
async function handleReferenceDelete(Model, req, res, entityName) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: `Invalid ${entityName} id` });
  }
  const deleted = await Model.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ error: `${entityName} not found` });
  }
  refreshIndexAsync("Admin");
  return res.json({ message: `${entityName} deleted` });
}

/**
 * Shared handler for upserting sections on JS or HTTP topic documents.
 */
async function handleTopicSectionSave(Model, req, res, label) {
  const { category_meta, section } = req.body || {};
  if (!section && !category_meta) {
    return res.status(400).json({ error: "category_meta or section is required" });
  }

  let doc = await Model.findOne();
  if (!doc) {
    doc = new Model({ category_meta: category_meta || {}, sections: [] });
  } else if (category_meta && category_meta.title) {
    doc.category_meta = { ...doc.category_meta, ...category_meta };
  }

  if (section) {
    const idx = doc.sections.findIndex((s) => s.section_title === section.section_title);
    if (idx !== -1) {
      doc.sections[idx] = section;
    } else {
      doc.sections.push(section);
    }
  }

  await doc.save();
  refreshIndexAsync(label);
  return res.status(201).json({ message: "Section saved successfully", doc });
}

// =============================================
// GET /api/admin/stats — dashboard counts
// =============================================
router.get("/stats", async (req, res) => {
  try {
    const [htmlCount, cssBasicsCount, cssFlexboxCount, webApiDoc, pdfCount] = await Promise.all([
      HtmlTag.countDocuments(),
      CssBasics.countDocuments(),
      CssFlexbox.countDocuments(),
      WebApi.findOne().lean(),
      PdfDocument.countDocuments(),
    ]);
    const webApiCount = Array.isArray(webApiDoc?.content) ? webApiDoc.content.length : 0;
    res.json({ htmlCount, cssBasicsCount, cssFlexboxCount, webApiCount, pdfCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =============================================
// JS TOPICS — add/update section
// =============================================
router.post("/js-topics/:slug", async (req, res) => {
  const Model = JS_MODEL_MAP[req.params.slug];
  if (!Model) return res.status(404).json({ message: "Unknown JS slug" });
  try {
    await handleTopicSectionSave(Model, req, res, "Admin JS");
  } catch (err) {
    console.error("Admin JS error:", err);
    res.status(500).json({ error: err.message });
  }
});

// =============================================
// HTTP TOPICS — add/update section
// =============================================
router.post("/http-topics/:slug", async (req, res) => {
  const Model = HTTP_MODEL_MAP[req.params.slug];
  if (!Model) return res.status(404).json({ message: "Unknown HTTP slug" });
  try {
    await handleTopicSectionSave(Model, req, res, "Admin HTTP");
  } catch (err) {
    console.error("Admin HTTP error:", err);
    res.status(500).json({ error: err.message });
  }
});

// =============================================
// HTML TAGS — add/update/delete
// =============================================
router.post("/html-tags", async (req, res) => {
  try {
    await handleReferenceUpsert(HtmlTag, res, req.body, "HTML tag", "tag");
  } catch (err) {
    console.error("HTML tags POST error:", err);
    res.status(500).json({ error: err.message });
  }
});

router.delete("/html-tags/:id", async (req, res) => {
  try {
    await handleReferenceDelete(HtmlTag, req, res, "HTML tag");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =============================================
// CSS BASICS — add/update/delete
// =============================================
router.post("/css-basics", async (req, res) => {
  try {
    await handleReferenceUpsert(CssBasics, res, req.body, "CSS Basics entry", "entry");
  } catch (err) {
    console.error("CSS Basics POST error:", err);
    res.status(500).json({ error: err.message });
  }
});

router.delete("/css-basics/:id", async (req, res) => {
  try {
    await handleReferenceDelete(CssBasics, req, res, "CSS Basics entry");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =============================================
// CSS FLEXBOX — add/update/delete
// =============================================
router.post("/css-flexbox", async (req, res) => {
  try {
    await handleReferenceUpsert(CssFlexbox, res, req.body, "CSS Flexbox entry", "entry");
  } catch (err) {
    console.error("CSS Flexbox POST error:", err);
    res.status(500).json({ error: err.message });
  }
});

router.delete("/css-flexbox/:id", async (req, res) => {
  try {
    await handleReferenceDelete(CssFlexbox, req, res, "CSS Flexbox entry");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =============================================
// WEB APIs — add, update/replace, delete section
// =============================================
router.post("/webapis", async (req, res) => {
  try {
    const section = req.body;
    if (!section || typeof section !== "object" || !section.title) {
      return res.status(400).json({ error: "Section title is required" });
    }

    let doc = await WebApi.findOne();
    if (!doc) {
      doc = new WebApi({
        id: "web-apis",
        title: "Web APIs",
        summary: "",
        lastUpdated: new Date().toISOString(),
        content: [],
      });
    }
    doc.content.push(section);
    doc.lastUpdated = new Date().toISOString();
    await doc.save();
    refreshIndexAsync("Admin WebAPI");
    res.status(201).json({ message: "Web API section added", doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/webapis", async (req, res) => {
  try {
    const { content } = req.body || {};
    if (!Array.isArray(content)) {
      return res.status(400).json({ error: "content must be an array of sections" });
    }

    let doc = await WebApi.findOne();
    if (!doc) {
      return res.status(404).json({ error: "Web APIs document not found" });
    }

    doc.content = content;
    doc.lastUpdated = new Date().toISOString();
    await doc.save();
    refreshIndexAsync("Admin WebAPI");
    res.json({ message: "Web APIs updated", doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/webapis/:id", async (req, res) => {
  try {
    const sectionId = req.params.id;
    const doc = await WebApi.findOne();
    if (!doc || !Array.isArray(doc.content)) {
      return res.status(404).json({ error: "Web APIs document not found" });
    }

    const beforeCount = doc.content.length;
    doc.content = doc.content.filter(
      (sec) => sec.id !== sectionId && String(sec._id) !== sectionId
    );
    if (doc.content.length === beforeCount) {
      return res.status(404).json({ error: "Web API section not found" });
    }

    doc.lastUpdated = new Date().toISOString();
    await doc.save();
    refreshIndexAsync("Admin WebAPI");
    res.json({ message: "Web API section deleted", doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =============================================
// PDF UPLOAD — parse PDF and save to PdfDocument
// =============================================
router.post("/upload-pdf", upload.single("pdf"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No PDF file uploaded" });
  }

  try {
    const textContent = await extractPdfText(req.file.buffer);

    if (!textContent || textContent.trim() === "") {
      return res.status(400).json({ message: "Could not extract text from the PDF" });
    }

    const newPdfDoc = new PdfDocument({
      filename: req.file.originalname,
      content: textContent.trim(),
    });

    const saved = await newPdfDoc.save();
    refreshIndexAsync("Admin PDF");

    res.status(201).json({ message: "PDF uploaded and added to AI model successfully!", doc: saved });
  } catch (err) {
    console.error("PDF upload error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

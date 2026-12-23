/**
 * rag/fetchDocs.js
 *
 * Reads every documentation collection from MongoDB and converts the raw
 * Mongoose documents into a flat array of plain-text "chunks", each with:
 *   { title, text, source, link }
 *
 * This is the only place that knows about the DB schema — the vectorizer
 * and responder work purely with these flat chunk objects.
 */

const HtmlTag    = require("../models/HtmlTag");
const CssBasics  = require("../models/cssbasics");
const CssFlexbox = require("../models/cssflexbox");
const WebApi     = require("../models/webapis");
const PdfDocument = require("../models/PdfDocument");
const {
  JsFundamentalsModel, JsFlowControlModel, JsFunctionsModel,
  JsObjectsModel,      JsArraysModel,      JsUtilitiesModel,
  JsES6Model,          JsDOMModel,          JsAsyncModel,
  JsStorageModel,      JsModulesModel,      JsErrorsModel,
  HttpIntroModel,      HttpMethodsModel,    HttpStatusModel, HttpHeadersModel,
} = require("../models");

// ── Source → frontend URL mapping ─────────────────────────────────────────
const SOURCE_LINKS = {
  "HTML Reference":              "/reference/html",
  "CSS Basics":                  "/reference/css/basics",
  "CSS Flexbox":                 "/reference/css/flexbox",
  "Web APIs":                    "/reference/apis",
  "JavaScript — Fundamentals":   "/javascript/fundamentals",
  "JavaScript — Control Flow":   "/javascript/control-flow",
  "JavaScript — Functions":      "/javascript/functions",
  "JavaScript — Objects & OOP":  "/javascript/objects",
  "JavaScript — Arrays":         "/javascript/arrays",
  "JavaScript — Utilities":      "/javascript/utilities",
  "JavaScript — ES6+":           "/javascript/es6",
  "JavaScript — DOM":            "/javascript/dom",
  "JavaScript — Async":          "/javascript/async",
  "JavaScript — Storage & JSON": "/javascript/storage",
  "JavaScript — Modules":        "/javascript/modules",
  "JavaScript — Error Handling": "/javascript/errors",
  "HTTP — Introduction":         "/http/intro",
  "HTTP — Methods":              "/http/methods",
  "HTTP — Status Codes":         "/http/status-codes",
  "HTTP — Headers":              "/http/headers",
};

// ── Helper: HTML tags ──────────────────────────────────────────────────────
function flattenHtmlTags(tags) {
  return tags.map((t) => ({
    title:  t.tag || "HTML Tag",
    source: "HTML Reference",
    link:   SOURCE_LINKS["HTML Reference"],
    text: [
      `Tag: ${t.tag}`,
      t.category    ? `Category: ${t.category}` : "",
      t.description ? `Description: ${t.description}` : "",
      t.attributes  ? `Attributes: ${t.attributes}` : "",
      t.example     ? `Example: ${t.example}` : "",
    ].filter(Boolean).join("\n"),
  }));
}

// ── Helper: CSS collections (handles nested arrays and flat documents) ────────
function formatCssItem(item, sourceName) {
  const title =
    item.property ||
    item["Property/Feature"] ||
    item["Property Name"] ||
    item.name ||
    item.Name ||
    item.selector ||
    item.title ||
    sourceName;
  const description = item.description || item.Description || item.desc || "";
  const values = item.values || item.Values || "";
  const syntax = item.syntax || item.Syntax || "";
  const example = item.example || item.Example || "";
  const defaultValue = item.defaultValue || item["Default Value"] || item.Default || "";
  const tip = item.tip || item.notes || item.Notes || "";

  const text = [
    title && title !== sourceName ? `Property: ${title}` : "",
    description,
    values ? `Values: ${values}` : "",
    syntax ? `Syntax: ${syntax}` : "",
    defaultValue ? `Default: ${defaultValue}` : "",
    example ? `Example: ${example}` : "",
    tip ? `Notes: ${tip}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  if (!text) return null;

  return {
    title,
    source: sourceName,
    link: SOURCE_LINKS[sourceName],
    text,
  };
}

function flattenCssArray(docs, sourceName) {
  const chunks = [];
  for (const doc of docs || []) {
    if (!doc) continue;
    const nestedItems = doc.properties || doc.rules || doc.items || [];
    if (nestedItems.length > 0) {
      for (const item of nestedItems) {
        const chunk = formatCssItem(item, sourceName);
        if (chunk) chunks.push(chunk);
      }
    } else {
      const chunk = formatCssItem(doc, sourceName);
      if (chunk) chunks.push(chunk);
    }
  }
  return chunks;
}

// ── Helper: JS / HTTP nested section→items structure ──────────────────────
function flattenSectionDoc(doc, sourceName) {
  if (!doc) return [];
  const chunks = [];
  const sections = doc.sections || [];
  for (const section of sections) {
    for (const item of section.items || []) {
      chunks.push({
        title:  item.name || item.keyword || section.section_title || sourceName,
        source: sourceName,
        link:   SOURCE_LINKS[sourceName],
        text: [
          item.keyword                ? `Keyword: ${item.keyword}` : "",
          item.name                   ? `Name: ${item.name}` : "",
          item.human_readable_summary ? item.human_readable_summary : "",
          item.technical_desc         ? `Technical: ${item.technical_desc}` : "",
          item.syntax                 ? `Syntax: ${item.syntax}` : "",
          item.code_example           ? `Example:\n${item.code_example}` : "",
          item.pro_tip                ? `Tip: ${item.pro_tip}` : "",
        ].filter(Boolean).join("\n"),
      });
    }
  }
  return chunks;
}

// ── Helper: Web APIs nested content structure ──────────────────────────────
function flattenWebApis(doc) {
  if (!doc) return [];
  const chunks = [];
  for (const section of doc.content || []) {
    const sectionText = [
      section.title   ? section.title : "",
      section.summary ? section.summary : "",
    ].filter(Boolean).join("\n");

    const subItems = Array.isArray(section.content) ? section.content : [];
    if (subItems.length === 0) {
      if (sectionText) {
        chunks.push({
          title:  section.title || "Web API",
          source: "Web APIs",
          link:   SOURCE_LINKS["Web APIs"],
          text:   sectionText,
        });
      }
    } else {
      for (const sub of subItems) {
        const subText = typeof sub === "string"
          ? sub
          : [sub.title, sub.summary, sub.description].filter(Boolean).join("\n");
        chunks.push({
          title:  sub.title || section.title || "Web API",
          source: "Web APIs",
          link:   SOURCE_LINKS["Web APIs"],
          text:   [sectionText, subText].filter(Boolean).join("\n"),
        });
      }
    }
  }
  return chunks;
}

// ── Flatten PDF documents ──────────────────────────────────────────────────
function flattenPdfDocs(pdfDocs) {
  const chunks = [];
  for (const doc of pdfDocs || []) {
    const text = doc.content || "";
    const filename = doc.filename || "Uploaded PDF";
    // Split on double newlines into paragraphs or logical sections
    const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p.length > 20);
    if (paragraphs.length === 0 && text.trim().length > 10) {
      chunks.push({
        title:  filename,
        source: `PDF: ${filename}`,
        link:   null,
        text:   text.trim().slice(0, 1500),
      });
    } else {
      for (let i = 0; i < paragraphs.length; i++) {
        chunks.push({
          title:  `${filename} (Part ${i + 1})`,
          source: `PDF: ${filename}`,
          link:   null,
          text:   paragraphs[i],
        });
      }
    }
  }
  return chunks;
}

// ── Main export ────────────────────────────────────────────────────────────
/**
 * Fetch all documentation from MongoDB and return as flat chunk array.
 * @returns {Promise<Array<{title, source, link, text}>>}
 */
async function fetchAllChunks() {
  const [
    htmlTags, cssBasicsDocs, cssFlexboxDocs, webApiDoc,
    jsFundamentals, jsFlowControl, jsFunctions, jsObjects,
    jsArrays, jsUtilities, jsES6, jsDOM, jsAsync,
    jsStorage, jsModules, jsErrors,
    httpIntro, httpMethods, httpStatus, httpHeaders,
    pdfDocs,
  ] = await Promise.all([
    HtmlTag.find({}).lean(),
    CssBasics.find({}).lean(),
    CssFlexbox.find({}).lean(),
    WebApi.findOne({}).lean(),
    JsFundamentalsModel.findOne().lean(),
    JsFlowControlModel.findOne().lean(),
    JsFunctionsModel.findOne().lean(),
    JsObjectsModel.findOne().lean(),
    JsArraysModel.findOne().lean(),
    JsUtilitiesModel.findOne().lean(),
    JsES6Model.findOne().lean(),
    JsDOMModel.findOne().lean(),
    JsAsyncModel.findOne().lean(),
    JsStorageModel.findOne().lean(),
    JsModulesModel.findOne().lean(),
    JsErrorsModel.findOne().lean(),
    HttpIntroModel.findOne().lean(),
    HttpMethodsModel.findOne().lean(),
    HttpStatusModel.findOne().lean(),
    HttpHeadersModel.findOne().lean(),
    PdfDocument.find({}).lean(),
  ]);

  return [
    ...flattenHtmlTags(htmlTags),
    ...flattenCssArray(cssBasicsDocs,  "CSS Basics"),
    ...flattenCssArray(cssFlexboxDocs, "CSS Flexbox"),
    ...flattenWebApis(webApiDoc),
    ...flattenSectionDoc(jsFundamentals, "JavaScript — Fundamentals"),
    ...flattenSectionDoc(jsFlowControl,  "JavaScript — Control Flow"),
    ...flattenSectionDoc(jsFunctions,    "JavaScript — Functions"),
    ...flattenSectionDoc(jsObjects,      "JavaScript — Objects & OOP"),
    ...flattenSectionDoc(jsArrays,       "JavaScript — Arrays"),
    ...flattenSectionDoc(jsUtilities,    "JavaScript — Utilities"),
    ...flattenSectionDoc(jsES6,          "JavaScript — ES6+"),
    ...flattenSectionDoc(jsDOM,          "JavaScript — DOM"),
    ...flattenSectionDoc(jsAsync,        "JavaScript — Async"),
    ...flattenSectionDoc(jsStorage,      "JavaScript — Storage & JSON"),
    ...flattenSectionDoc(jsModules,      "JavaScript — Modules"),
    ...flattenSectionDoc(jsErrors,       "JavaScript — Error Handling"),
    ...flattenSectionDoc(httpIntro,      "HTTP — Introduction"),
    ...flattenSectionDoc(httpMethods,    "HTTP — Methods"),
    ...flattenSectionDoc(httpStatus,     "HTTP — Status Codes"),
    ...flattenSectionDoc(httpHeaders,    "HTTP — Headers"),
    ...flattenPdfDocs(pdfDocs),
  ].filter((c) => c.text && c.text.trim().length > 10);
}

module.exports = {
  fetchAllChunks,
  flattenHtmlTags,
  flattenCssArray,
  flattenSectionDoc,
  flattenWebApis,
  flattenPdfDocs,
  SOURCE_LINKS,
};

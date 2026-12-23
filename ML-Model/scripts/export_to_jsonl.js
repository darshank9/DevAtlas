/**
 * ML-Model/scripts/export_to_jsonl.js
 *
 * Step 1 of ML training pipeline.
 *
 * Connects to your existing MongoDB (same URI as the backend),
 * reads every documentation collection, and exports flat Q-A pairs
 * as JSONL into ML-Model/data/raw/devatlas_docs.jsonl
 *
 * Each line = one training sample:
 * { "question": "...", "answer": "...", "source": "...", "link": "..." }
 *
 * Run from the ML-Model folder:
 *   node scripts/export_to_jsonl.js
 */

require("dotenv").config({ path: "../Backend/.env" });
const mongoose = require("mongoose");
const fs       = require("fs");
const path     = require("path");

// ── Output path ────────────────────────────────────────────────────────────
const OUT_FILE = path.join(__dirname, "../data/raw/devatlas_docs.jsonl");

// ── Minimal schemas (lean reads, no strict) ────────────────────────────────
const AnySchema = new mongoose.Schema({}, { strict: false });

// ── Source link map ────────────────────────────────────────────────────────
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

// ── Collections to export ──────────────────────────────────────────────────
// Each entry: { collectionName, sourceName, dbName }
const COLLECTIONS = [
  { name: "html",               source: "HTML Reference",              db: "DevAtlas"      },
  { name: "css_basics",         source: "CSS Basics",                  db: "DevAtlas"      },
  { name: "css_flexbox",        source: "CSS Flexbox",                 db: "DevAtlas"      },
  { name: "web_apis",           source: "Web APIs",                    db: "DevAtlas"      },
  { name: "js_01_fundamentals", source: "JavaScript — Fundamentals",   db: "DevAtlas"      },
  { name: "js_flow_control",    source: "JavaScript — Control Flow",   db: "DevAtlas"      },
  { name: "js_functions",       source: "JavaScript — Functions",      db: "DevAtlas"      },
  { name: "js_objects_classes", source: "JavaScript — Objects & OOP",  db: "DevAtlas"      },
  { name: "js_arrays",          source: "JavaScript — Arrays",         db: "DevAtlas"      },
  { name: "js_utilities",       source: "JavaScript — Utilities",      db: "DevAtlas"      },
  { name: "js_es6_features",    source: "JavaScript — ES6+",           db: "DevAtlas"      },
  { name: "js_dom",             source: "JavaScript — DOM",            db: "DevAtlas"      },
  { name: "js_03_async",        source: "JavaScript — Async",          db: "DevAtlas"      },
  { name: "js_storage_json",    source: "JavaScript — Storage & JSON", db: "DevAtlas"      },
  { name: "js_modules",         source: "JavaScript — Modules",        db: "DevAtlas"      },
  { name: "js_errors",          source: "JavaScript — Error Handling", db: "DevAtlas"      },
  { name: "http_intro",         source: "HTTP — Introduction",         db: "DevAtlas_HTTP" },
  { name: "http_methods",       source: "HTTP — Methods",              db: "DevAtlas_HTTP" },
  { name: "http_status_codes",  source: "HTTP — Status Codes",         db: "DevAtlas_HTTP" },
  { name: "http_headers",       source: "HTTP — Headers",              db: "DevAtlas_HTTP" },
];

// ── Flatten a raw MongoDB document into Q-A samples ────────────────────────
function flattenDoc(rawDoc, source) {
  const samples = [];
  const link    = SOURCE_LINKS[source] || "";

  // HTML tags: { tag, description, attributes, example }
  if (rawDoc.tag) {
    const answer = [
      rawDoc.description || "",
      rawDoc.attributes  ? `Attributes: ${rawDoc.attributes}` : "",
      rawDoc.example     ? `Example:\n${rawDoc.example}` : "",
    ].filter(Boolean).join("\n");
    if (answer.trim()) {
      samples.push({
        question: `What is the <${rawDoc.tag}> HTML tag?`,
        answer,
        source,
        link,
      });
    }
    return samples;
  }

  // JS / HTTP section→items structure: { sections: [{ section_title, items: [{ keyword, name, ... }] }] }
  if (rawDoc.sections) {
    for (const section of rawDoc.sections) {
      for (const item of section.items || []) {
        const name   = item.name || item.keyword || section.section_title;
        const answer = [
          item.human_readable_summary || "",
          item.technical_desc         ? `Technical: ${item.technical_desc}` : "",
          item.syntax                 ? `Syntax:\n${item.syntax}` : "",
          item.code_example           ? `Example:\n${item.code_example}` : "",
          item.pro_tip                ? `Tip: ${item.pro_tip}` : "",
        ].filter(Boolean).join("\n");
        if (name && answer.trim()) {
          samples.push({ question: `What is ${name}?`, answer, source, link });
          if (item.syntax) {
            samples.push({
              question: `What is the syntax for ${name}?`,
              answer:   `Syntax:\n${item.syntax}`,
              source,
              link,
            });
          }
          if (item.code_example) {
            samples.push({
              question: `Give me a code example of ${name}`,
              answer:   `Example:\n${item.code_example}`,
              source,
              link,
            });
          }
        }
      }
    }
    return samples;
  }

  // CSS / WebAPIs flat or content-array structure
  const items = rawDoc.properties || rawDoc.content || rawDoc.items || [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const name   = item.property || item.title || item.name || item.selector;
    const answer = [
      item.description || item.summary || item.desc || "",
      item.values      ? `Values: ${item.values}` : "",
      item.syntax      ? `Syntax: ${item.syntax}` : "",
      item.example     ? `Example:\n${item.example}` : "",
      item.tip         ? `Tip: ${item.tip}` : "",
    ].filter(Boolean).join("\n");
    if (name && answer.trim()) {
      samples.push({ question: `What is ${name} in ${source}?`, answer, source, link });
    }
  }

  return samples;
}

// ── Main ───────────────────────────────────────────────────────────────────
async function main() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("❌ MONGO_URI not found. Make sure Backend/.env has it.");
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  const conn = await mongoose.connect(uri);
  console.log("✅ Connected");

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  const out   = fs.createWriteStream(OUT_FILE, { flags: "w" });
  let   total = 0;

  for (const col of COLLECTIONS) {
    const db      = conn.connection.useDb(col.db);
    const Model   = db.model(`_export_${col.name}`, AnySchema, col.name);
    const docs    = await Model.find({}).lean();

    let colCount = 0;
    for (const doc of docs) {
      const samples = flattenDoc(doc, col.source);
      for (const s of samples) {
        out.write(JSON.stringify(s) + "\n");
        colCount++;
      }
    }
    console.log(`  ${col.source.padEnd(35)} → ${colCount} samples`);
    total += colCount;
  }

  out.end();
  await mongoose.disconnect();
  console.log(`\n✅ Exported ${total} training samples → ${OUT_FILE}`);
}

main().catch((err) => {
  console.error("❌ Export failed:", err.message);
  process.exit(1);
});

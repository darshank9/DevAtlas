const mongoose = require("mongoose");

// 1. Define the Schema that matches your JSON data structure
const SectionItemSchema = new mongoose.Schema({
  id: String,
  keyword: String,
  name: String,
  human_readable_summary: String,
  technical_desc: String,
  syntax: String,
  code_example: String,
  pro_tip: String
});

const SectionSchema = new mongoose.Schema({
  section_title: String,
  intro: String,
  items: [SectionItemSchema]
});

const JavascriptTopicSchema = new mongoose.Schema({
  category_meta: {
    title: String,
    slug: String, // e.g., "fundamentals", "control-flow"
    description: String
  },
  sections: [SectionSchema]
});

// 2. Export the Schema (NOT the model yet)
// We will create the models dynamically in server.js based on the collection name
module.exports = JavascriptTopicSchema;
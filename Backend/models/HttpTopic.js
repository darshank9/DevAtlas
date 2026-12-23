const mongoose = require("mongoose");

const SectionItemSchema = new mongoose.Schema({
  id: String,
  keyword: String,
  name: String,
  human_readable_summary: String,
  technical_desc: String,
  syntax: String,
  code_example: String,
  pro_tip: String,
  image_url: String // 🆕 NEW: Added this field for diagrams
});

const SectionSchema = new mongoose.Schema({
  section_title: String,
  intro: String,
  items: [SectionItemSchema]
});

const HttpTopicSchema = new mongoose.Schema({
  category_meta: {
    title: String,
    slug: String,
    description: String
  },
  sections: [SectionSchema]
});

module.exports = HttpTopicSchema;
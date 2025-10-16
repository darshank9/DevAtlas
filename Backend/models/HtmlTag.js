const mongoose = require("mongoose");

const HtmlTagSchema = new mongoose.Schema({
  tag: String,
  category: String,
  description: String,
  attributes: String,
  example: String
}, { collection: "html" });  // <-- specify collection name

module.exports = mongoose.model("HtmlTag", HtmlTagSchema);

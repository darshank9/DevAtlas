const mongoose = require("mongoose");

const HtmlTagSchema = new mongoose.Schema({
  tag: String,
  category: String,
  description: String,
  attributes: String,
  example: String
}, { collection: "html", strict: false }); 

module.exports = mongoose.model("HtmlTag", HtmlTagSchema);

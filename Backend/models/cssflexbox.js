const mongoose = require("mongoose");

const CssFlexboxSchema = new mongoose.Schema({
  property: String,
  description: String,
  syntax: String,
  defaultValue: String,
  example: String,
  notes: String
});

module.exports = mongoose.model("CssFlexbox", CssFlexboxSchema, "css_flexbox");

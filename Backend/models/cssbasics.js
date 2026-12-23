const mongoose = require("mongoose");

const CssBasicsSchema = new mongoose.Schema({
  property: String,
  description: String,
  syntax: String,
  example: String,
  defaultValue: String,
  appliesTo: String,
  inherited: String,
  difficulty: String
}, { strict: false });


module.exports = mongoose.model("CssBasics", CssBasicsSchema, "css_basics");

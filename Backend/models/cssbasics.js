const mongoose = require("mongoose");

const CssBasicsSchema = new mongoose.Schema({
  property: String,
  description: String,
  example: String
});


module.exports = mongoose.model("CssBasics", CssBasicsSchema, "css_basics");

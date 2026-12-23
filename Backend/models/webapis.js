const mongoose = require("mongoose");

const WebApiSchema = new mongoose.Schema({
  id: String,
  title: String,
  summary: String,
  lastUpdated: String,
  content: [
    {
      id: String,
      title: String,
      summary: String,

      // Can be string OR nested array
      content: mongoose.Schema.Types.Mixed,

      difficulty: String,
      estimatedReadingTime: Number
    }
  ]
}, { collection: "web_apis", strict: false });

module.exports = mongoose.model("WebApi", WebApiSchema);
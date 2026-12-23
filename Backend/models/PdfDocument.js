const mongoose = require("mongoose");

const PdfDocumentSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  uploadDate: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("PdfDocument", PdfDocumentSchema);

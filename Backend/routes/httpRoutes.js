const express = require("express");
const router = express.Router();
const {
  HttpIntroModel, HttpMethodsModel, HttpStatusModel, HttpHeadersModel
} = require("../models");

// HTTP Sidebar Data
router.get("/", (req, res) => {
  res.json([
    { _id: "h0", title: "Introduction",  slug: "intro",        icon: "📖", description: "What is HTTP? Client vs Server" },
    { _id: "h1", title: "Methods",       slug: "methods",      icon: "📡", description: "GET, POST, PUT, DELETE" },
    { _id: "h2", title: "Status Codes",  slug: "status-codes", icon: "🚦", description: "200, 404, 500 codes" },
    { _id: "h3", title: "Headers",       slug: "headers",      icon: "📨", description: "Auth and Content-Types" }
  ]);
});

// HTTP Content
router.get("/:slug", async (req, res) => {
  try {
    let data;
    switch (req.params.slug) {
      case "intro":        data = await HttpIntroModel.findOne();   break;
      case "methods":      data = await HttpMethodsModel.findOne(); break;
      case "status-codes": data = await HttpStatusModel.findOne();  break;
      case "headers":      data = await HttpHeadersModel.findOne(); break;
      default: return res.status(404).json({ message: "Topic not found" });
    }
    data ? res.json(data) : res.status(404).json({ message: "Data empty or not found in DB" });
  } catch (err) {
    console.error(`HTTP API Error (${req.params.slug}):`, err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

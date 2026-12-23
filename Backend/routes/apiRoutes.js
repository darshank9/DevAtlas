const express = require("express");
const router = express.Router();
const WebApi = require("../models/webapis");

// Get full Web APIs data
router.get("/", async (req, res) => {
  try {
    const data = await WebApi.findOne(); // single structured doc
    if (!data) {
      return res.status(404).json({ message: "Web APIs data not found" });
    }
    res.json(data);
  } catch (err) {
    console.error("Web APIs Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get specific section (for performance scaling)
router.get("/:id", async (req, res) => {
  try {
    const data = await WebApi.findOne();
    if (!data || !Array.isArray(data.content)) {
      return res.status(404).json({ message: "Web APIs data not found" });
    }
    const section = data.content.find(sec => sec.id === req.params.id);

    if (!section) {
      return res.status(404).json({ message: "Section not found" });
    }

    res.json(section);
  } catch (err) {
    console.error("Web APIs Section Error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

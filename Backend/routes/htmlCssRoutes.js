const express = require("express");
const router = express.Router();

const HtmlTag = require("../models/HtmlTag");
const CssBasics = require("../models/cssbasics");
const CssFlexbox = require("../models/cssflexbox");

// HTML Tags
router.get("/html-tags", async (req, res) => {
  try {
    const tags = await HtmlTag.find().sort({ tag: 1 });
    res.json(tags);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CSS Basics
router.get("/css_basics", async (req, res) => {
  try {
    res.json(await CssBasics.find());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CSS Flexbox
router.get("/css_flexbox", async (req, res) => {
  try {
    res.json(await CssFlexbox.find());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const HtmlTag = require("./models/HtmlTag");
const CssBasics = require("./models/cssbasics");
const CssFlexbox = require("./models/cssflexbox"); // 

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const mongoURI =
  "mongodb+srv://darshanatkar97:Darshk%401622@devatlas.7vrgml8.mongodb.net/DevAtlas?retryWrites=true&w=majority";

mongoose
  .connect(mongoURI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ HTML tags route
app.get("/api/html-tags", async (req, res) => {
  try {
    const tags = await HtmlTag.find().sort({ tag: 1 });
    res.json(tags);
  } catch (error) {
    console.error("❌ Error fetching HTML tags:", error);
    res.status(500).json({ message: "Server error fetching HTML tags" });
  }
});

// ✅ CSS Basics route
app.get("/api/css_basics", async (req, res) => {
  try {
    const cssData = await CssBasics.find();
    console.log("✅ CSSBasics route hit");
    res.json(cssData);
  } catch (error) {
    console.error("❌ Error fetching CSS Basics:", error);
    res.status(500).json({ message: "Failed to fetch CSS Basics" });
  }
});

// ✅ CSS Flexbox route
app.get("/api/css_flexbox", async (req, res) => {
  try {
    const FlexData = await CssFlexbox.find();
    console.log("✅ CSSFlexbox route hit");
    res.json(FlexData);
  } catch (error) {
    console.error("❌ Error fetching CSS Flexbox:", error);
    res.status(500).json({ message: "Failed to fetch CSS Flexbox" });
  }
});



app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

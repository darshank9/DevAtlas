const express = require("express");
const router = express.Router();
const {
  JsFundamentalsModel, JsFlowControlModel, JsFunctionsModel,
  JsObjectsModel, JsArraysModel, JsUtilitiesModel,
  JsES6Model, JsDOMModel, JsAsyncModel,
  JsStorageModel, JsModulesModel, JsErrorsModel
} = require("../models");

// JS Sidebar Data
router.get("/", (req, res) => {
  res.json([
    { _id: "1",  title: "Fundamentals",    slug: "fundamentals",   icon: "⚡", description: "Variables, data types, and basic syntax." },
    { _id: "2",  title: "Control Flow",    slug: "control-flow",   icon: "🔀", description: "Loops, conditionals, and logic flow." },
    { _id: "3",  title: "Functions",       slug: "functions",      icon: "🔧", description: "Arrow functions, scopes, and closures." },
    { _id: "4",  title: "Objects & OOP",   slug: "objects",        icon: "📦", description: "Classes, prototypes, and inheritance." },
    { _id: "5",  title: "Arrays",          slug: "arrays",         icon: "📚", description: "Map, filter, reduce, and list manipulation." },
    { _id: "6",  title: "Utilities",       slug: "utilities",      icon: "🛠️", description: "Math, Dates, and String formatting." },
    { _id: "7",  title: "Modern ES6+",     slug: "es6",            icon: "✨", description: "Destructuring, spread, and modern syntax." },
    { _id: "8",  title: "The DOM",         slug: "dom",            icon: "🖥️", description: "Selecting and manipulating HTML elements." },
    { _id: "9",  title: "Async Logic",     slug: "async",          icon: "⏳", description: "Promises, Async/Await, and API calls." },
    { _id: "10", title: "Storage & JSON",  slug: "storage",        icon: "💾", description: "LocalStorage, SessionStorage, and parsing." },
    { _id: "11", title: "Modules",         slug: "modules",        icon: "🧩", description: "Import/Export and code organization." },
    { _id: "12", title: "Error Handling",  slug: "errors",         icon: "🚨", description: "Try/Catch blocks and debugging." }
  ]);
});

// JS Content
router.get("/:slug", async (req, res) => {
  try {
    let data;
    switch (req.params.slug) {
      case "fundamentals": data = await JsFundamentalsModel.findOne(); break;
      case "control-flow": data = await JsFlowControlModel.findOne();  break;
      case "functions":    data = await JsFunctionsModel.findOne();    break;
      case "objects":      data = await JsObjectsModel.findOne();      break;
      case "arrays":       data = await JsArraysModel.findOne();       break;
      case "utilities":    data = await JsUtilitiesModel.findOne();    break;
      case "es6":          data = await JsES6Model.findOne();          break;
      case "dom":          data = await JsDOMModel.findOne();          break;
      case "async":        data = await JsAsyncModel.findOne();        break;
      case "storage":      data = await JsStorageModel.findOne();      break;
      case "modules":      data = await JsModulesModel.findOne();      break;
      case "errors":       data = await JsErrorsModel.findOne();       break;
      default: return res.status(404).json({ message: "Topic not found" });
    }
    data ? res.json(data) : res.status(404).json({ message: "Data empty or not found in DB" });
  } catch (err) {
    console.error(`JS API Error (${req.params.slug}):`, err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const jsRoutes = require("./routes/jsRoutes");
const httpRoutes = require("./routes/httpRoutes");
const htmlCssRoutes = require("./routes/htmlCssRoutes");
const apiRoutes = require("./routes/apiRoutes");
const adminRoutes = require("./routes/adminRoutes");
const chatRoutes = require("./routes/chatRoutes");

const { retrieveTopChunks, isIndexReady, getChunkCount } = require("./rag/vectorizer");
const { securityHeaders, getCorsOptions, createRateLimiter } = require("./middleware/security");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

/**
 * Create and configure the Express application without side effects
 * (no DB connection or port binding), enabling isolated automated testing.
 */
function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use(cors(getCorsOptions()));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  const chatMax = Number(process.env.CHAT_RATE_LIMIT_MAX) || 60;
  const adminMax = Number(process.env.ADMIN_RATE_LIMIT_MAX) || 120;

  const chatLimiter = createRateLimiter({
    windowMs: 60_000,
    max: chatMax,
    message: "Too many chat requests — please wait a moment before trying again.",
  });

  const adminLimiter = createRateLimiter({
    windowMs: 60_000,
    max: adminMax,
    message: "Too many admin requests — please slow down.",
  });

  // Liveness & readiness health endpoint
  app.get("/health", (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.json({
      status: "ok",
      uptimeSeconds: Math.round(process.uptime()),
      database: dbReady ? "connected" : "disconnected",
      indexReady: isIndexReady(),
      indexedChunks: getChunkCount(),
    });
  });

  // Full-text / TF-IDF documentation search for the Frontend Hero search bar
  app.get("/api/search", (req, res) => {
    const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!query) {
      return res.status(400).json({ error: "Query parameter 'q' is required" });
    }
    if (!isIndexReady()) {
      return res.status(503).json({ error: "Search index is warming up", results: [] });
    }

    const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 20);
    const chunks = retrieveTopChunks(query, limit);
    const results = chunks.map((c) => ({
      title: c.title,
      source: c.source,
      link: c.link || null,
      snippet: c.text.slice(0, 180),
    }));

    return res.json({ query, count: results.length, results });
  });

  // Core API routes
  app.use("/api/js-topics", jsRoutes);
  app.use("/api/http-topics", httpRoutes);
  app.use("/api", htmlCssRoutes);
  app.use("/api/webapis", apiRoutes);
  app.use("/api/admin", adminLimiter, adminRoutes);
  app.use("/api/chat", chatLimiter, chatRoutes);

  // 404 & centralized error handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };

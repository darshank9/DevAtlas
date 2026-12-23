/**
 * routes/chatRoutes.js
 *
 * POST /api/chat
 * Body:     { message: string }
 * Response: { answer: string, sources: Array<{ source, title, link }> }
 *
 * Pipeline:
 *   1. Validate input
 *   2. Topic guard — reject questions outside web-dev scope with a friendly message
 *   3. Retrieve top 6 relevant chunks using the pre-built TF-IDF index
 *   4. Generate answer with Groq (auto key rotation, plain-text fallback)
 *
 * GET /api/chat/health
 * Returns key rotation status for debugging.
 */

const express = require("express");
const router  = express.Router();

const { retrieveTopChunks, isIndexReady } = require("../rag/vectorizer");
const { buildAnswer }                     = require("../rag/responder");
const { checkTopic }                      = require("../rag/topicGuard");
const { keyStatus, keyCount }             = require("../rag/keyManager");

// ── Health / debug route ──────────────────────────────────────────────────
router.get("/health", (req, res) => {
  res.json({
    indexReady: isIndexReady(),
    keys:       keyStatus(),
    keyCount:   keyCount(),
  });
});

// ── Main chat route ────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { message } = req.body;

    // ── 1. Validate ──────────────────────────────────────────────────────
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "message is required" });
    }

    // ── 2. Index warm-up guard ────────────────────────────────────────────
    if (!isIndexReady()) {
      return res.status(503).json({
        error: "DevBot is warming up — please try again in a few seconds.",
      });
    }

    const query = message.trim();

    // ── 3. Topic guard ────────────────────────────────────────────────────
    const topicResult = await checkTopic(query);

    // Greeting — skip retrieval, return friendly welcome directly
    if (topicResult.isGreeting) {
      return res.json({
        answer:
          `Hey there! 👋 I\'m **DevBot**, your AI-powered documentation assistant for DevAtlas.\n\n` +
          `I can help you with:\n` +
          `- 🟠 **HTML** — Tags, elements & semantic markup\n` +
          `- 🔵 **CSS** — Styling, Flexbox, Grid & animations\n` +
          `- 🟡 **JavaScript** — Fundamentals, DOM, Async & ES6+\n` +
          `- 🟣 **HTTP** — Methods, status codes & headers\n` +
          `- 🟢 **Web APIs** — Fetch, WebSockets, Service Workers & more\n` +
          `- ♿ **Accessibility** — WCAG, ARIA & inclusive design\n` +
          `- 🔐 **Security** — XSS, CSRF, CSP & HTTPS\n\n` +
          `What would you like to learn today?`,
        sources: [],
      });
    }

    if (!topicResult.allowed) {
      console.log(`[Chat] Off-topic blocked (${topicResult.reason}): "${query}"`);
      return res.json({
        answer:  topicResult.offTopicMessage,
        sources: [],
        blocked: true,
      });
    }

    // ── 4. Retrieve top matching doc chunks ───────────────────────────────
    const topChunks = retrieveTopChunks(query, 6);

    // ── 5. Generate answer ────────────────────────────────────────────────
    const { answer, sources, model } = await buildAnswer(query, topChunks);

    console.log(`[Chat] Answered (${model}) | topic: ${topicResult.reason} | chunks: ${topChunks.length}`);
    return res.json({ answer, sources });

  } catch (err) {
    console.error("[Chat Route Error]", err.message || err);
    return res.status(500).json({
      error: "Something went wrong. Please try again.",
    });
  }
});

module.exports = router;

require("dotenv").config();
const mongoose = require("mongoose");
const { connectDB } = require("./config/db");
const { createApp } = require("./app");
const { fetchAllChunks } = require("./rag/fetchDocs");
const { buildIndex } = require("./rag/vectorizer");

const app = createApp();
const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  try {
    console.log("[Server] Loading docs from MongoDB for TF-IDF index...");
    const chunks = await fetchAllChunks();
    buildIndex(chunks);
    console.log(`[Server] 🤖 Chatbot index ready — ${chunks.length} chunks indexed`);
  } catch (err) {
    console.error("[Server] ⚠️  Failed to build chatbot index:", err.message);
    console.error("           Chatbot will return 503 until fixed.");
  }

  const server = app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

  const shutdown = async (signal) => {
    console.log(`\n[Server] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await mongoose.disconnect().catch(() => {});
      console.log("[Server] Shutdown complete.");
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  return server;
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  });
}

module.exports = { startServer };

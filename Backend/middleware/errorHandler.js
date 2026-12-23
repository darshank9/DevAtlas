/**
 * 404 handler for unmatched API routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized Express error handler.
 * Handles Multer upload errors, invalid JSON bodies, and unexpected failures.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err && err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "Uploaded file exceeds the maximum allowed size (10MB)." });
    }
    return res.status(400).json({ error: err.message || "File upload error." });
  }

  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Malformed JSON payload." });
  }

  if (err && err.message === "Only PDF files are allowed") {
    return res.status(400).json({ error: err.message });
  }

  if (err && err.message === "Origin not allowed by CORS") {
    return res.status(403).json({ error: err.message });
  }

  const status = err?.status || err?.statusCode || 500;
  const isProd = process.env.NODE_ENV === "production";

  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err?.message || err);

  return res.status(status).json({
    error: isProd && status >= 500 ? "Internal server error" : (err?.message || "Internal server error"),
  });
}

module.exports = { notFoundHandler, errorHandler };

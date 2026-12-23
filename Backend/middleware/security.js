const crypto = require("crypto");

/**
 * Attach baseline HTTP security headers without requiring external packages.
 */
function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-XSS-Protection", "0");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
}

/**
 * Build CORS configuration from CORS_ORIGIN env (comma-separated) or local defaults.
 */
function getCorsOptions() {
  const rawOrigins = process.env.CORS_ORIGIN;
  if (!rawOrigins || rawOrigins.trim() === "*") {
    return { origin: true, credentials: true };
  }

  const allowed = rawOrigins
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  return {
    origin(origin, callback) {
      // Allow non-browser / same-origin requests with no Origin header
      if (!origin || allowed.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  };
}

/**
 * Timing-safe string comparison to prevent timing side-channel leaks.
 */
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Protect admin endpoints using ADMIN_API_KEY when configured.
 * In production, refuses requests if ADMIN_API_KEY is missing unless
 * ALLOW_INSECURE_ADMIN=true is explicitly set.
 */
function requireAdminAuth(req, res, next) {
  const configuredKey = process.env.ADMIN_API_KEY;
  const isProd = process.env.NODE_ENV === "production";

  if (!configuredKey) {
    if (isProd && process.env.ALLOW_INSECURE_ADMIN !== "true") {
      return res.status(503).json({
        error: "Admin API authentication is not configured on the server.",
      });
    }
    return next();
  }

  const headerKey = req.get("x-admin-key");
  const authHeader = req.get("authorization") || "";
  const bearerKey = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const provided = headerKey || bearerKey;

  if (!provided || !safeEqual(provided, configuredKey)) {
    return res.status(401).json({ error: "Unauthorized: invalid or missing admin credentials." });
  }

  return next();
}

/**
 * Simple in-memory fixed-window rate limiter middleware.
 *
 * @param {{ windowMs?: number, max?: number, message?: string }} options
 */
function createRateLimiter({
  windowMs = 60_000,
  max = 60,
  message = "Too many requests, please try again later.",
} = {}) {
  const hits = new Map();

  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }, windowMs);

  // Do not keep Node event loop alive for cleanup timer
  if (typeof cleanupInterval.unref === "function") {
    cleanupInterval.unref();
  }

  return function rateLimitMiddleware(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    let entry = hits.get(key);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, max - entry.count)));
    res.setHeader("X-RateLimit-Reset", String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > max) {
      return res.status(429).json({ error: message });
    }

    return next();
  };
}

module.exports = {
  securityHeaders,
  getCorsOptions,
  requireAdminAuth,
  createRateLimiter,
  safeEqual,
};

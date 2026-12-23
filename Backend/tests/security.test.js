const { describe, it, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const {
  securityHeaders,
  getCorsOptions,
  requireAdminAuth,
  createRateLimiter,
  safeEqual,
} = require("../middleware/security");
const { errorHandler } = require("../middleware/errorHandler");

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe("Security Middleware", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("sets standard security headers", () => {
    const res = createMockRes();
    let nextCalled = false;
    securityHeaders({}, res, () => { nextCalled = true; });

    assert.equal(nextCalled, true);
    assert.equal(res.headers["X-Content-Type-Options"], "nosniff");
    assert.equal(res.headers["X-Frame-Options"], "DENY");
  });

  it("builds CORS allowlist correctly from CORS_ORIGIN", () => {
    process.env.CORS_ORIGIN = "http://localhost:5173, https://devatlas.app";
    const opts = getCorsOptions();

    opts.origin("https://devatlas.app", (err, allow) => {
      assert.equal(err, null);
      assert.equal(allow, true);
    });
    opts.origin("https://evil.example", (err) => {
      assert.ok(err instanceof Error);
    });
  });

  it("performs timing-safe string comparison", () => {
    assert.equal(safeEqual("secret123", "secret123"), true);
    assert.equal(safeEqual("secret123", "secret124"), false);
    assert.equal(safeEqual("short", "longer"), false);
  });

  it("enforces ADMIN_API_KEY when configured and in production", () => {
    process.env.ADMIN_API_KEY = "super-secret-key";

    const reqMissing = { get: () => "" };
    const resMissing = createMockRes();
    requireAdminAuth(reqMissing, resMissing, () => assert.fail("Should not call next"));
    assert.equal(resMissing.statusCode, 401);

    const reqBearer = {
      get: (h) => (h.toLowerCase() === "authorization" ? "Bearer super-secret-key" : ""),
    };
    const resBearer = createMockRes();
    let passed = false;
    requireAdminAuth(reqBearer, resBearer, () => { passed = true; });
    assert.equal(passed, true);

    delete process.env.ADMIN_API_KEY;
    process.env.NODE_ENV = "production";
    const resProdNoKey = createMockRes();
    requireAdminAuth(reqMissing, resProdNoKey, () => assert.fail("Should block unconfigured prod admin"));
    assert.equal(resProdNoKey.statusCode, 503);
  });

  it("rate limits requests exceeding max in window", () => {
    const limiter = createRateLimiter({ windowMs: 10_000, max: 2, message: "Slow down" });
    const req = { ip: "127.0.0.1" };

    for (let i = 0; i < 2; i++) {
      const res = createMockRes();
      let passed = false;
      limiter(req, res, () => { passed = true; });
      assert.equal(passed, true);
    }

    const blockedRes = createMockRes();
    limiter(req, blockedRes, () => assert.fail("Should rate limit 3rd request"));
    assert.equal(blockedRes.statusCode, 429);
    assert.equal(blockedRes.body.error, "Slow down");
  });

  it("errorHandler maps Multer and JSON errors cleanly", () => {
    const resSize = createMockRes();
    errorHandler({ name: "MulterError", code: "LIMIT_FILE_SIZE" }, { method: "POST", originalUrl: "/upload" }, resSize, () => {});
    assert.equal(resSize.statusCode, 413);

    const resPdf = createMockRes();
    errorHandler(new Error("Only PDF files are allowed"), { method: "POST", originalUrl: "/upload" }, resPdf, () => {});
    assert.equal(resPdf.statusCode, 400);
  });
});

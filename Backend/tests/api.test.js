const { describe, it, before, after, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const { createApp } = require("../app");
const { buildIndex, resetIndex } = require("../rag/vectorizer");
const HtmlTag = require("../models/HtmlTag");
const WebApi = require("../models/webapis");
const { JsFundamentalsModel, HttpIntroModel } = require("../models");

describe("Backend HTTP API Integration Tests", () => {
  let server;
  let baseUrl;
  const originals = [];

  function stub(obj, method, fn) {
    originals.push({ obj, method, orig: obj[method] });
    obj[method] = fn;
  }

  function restoreStubs() {
    while (originals.length > 0) {
      const { obj, method, orig } = originals.pop();
      obj[method] = orig;
    }
  }

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, "127.0.0.1", () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    resetIndex();
  });

  afterEach(() => {
    restoreStubs();
    delete process.env.ADMIN_API_KEY;
  });

  it("GET /health reports uptime and index status", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, "ok");
    assert.equal(data.indexReady, false);
    assert.equal(data.indexedChunks, 0);
  });

  it("GET /api/search validates query, handles cold index, and searches indexed chunks", async () => {
    const badRes = await fetch(`${baseUrl}/api/search`);
    assert.equal(badRes.status, 400);

    const coldRes = await fetch(`${baseUrl}/api/search?q=flexbox`);
    assert.equal(coldRes.status, 503);

    buildIndex([
      { title: "display", source: "CSS Flexbox", link: "/reference/css/flexbox", text: "Flexbox display flex layout container" },
    ]);

    const okRes = await fetch(`${baseUrl}/api/search?q=flexbox`);
    assert.equal(okRes.status, 200);
    const data = await okRes.json();
    assert.equal(data.count, 1);
    assert.equal(data.results[0].title, "display");
    assert.equal(data.results[0].link, "/reference/css/flexbox");
  });

  it("POST /api/chat validates input, handles warm-up, greetings, off-topic blocks, and RAG queries", async () => {
    const emptyRes = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "   " }),
    });
    assert.equal(emptyRes.status, 400);

    const coldRes = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "hello" }),
    });
    assert.equal(coldRes.status, 503);

    buildIndex([
      { title: "Promise", source: "JavaScript — Async", link: "/javascript/async", text: "JavaScript Promise handles async results." },
    ]);

    const greetRes = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "hello" }),
    });
    assert.equal(greetRes.status, 200);
    const greetData = await greetRes.json();
    assert.ok(greetData.answer.includes("DevBot"));

    const blockRes = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "How to bake a pizza recipe" }),
    });
    assert.equal(blockRes.status, 200);
    const blockData = await blockRes.json();
    assert.equal(blockData.blocked, true);

    const ragRes = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "What is a JavaScript Promise?" }),
    });
    assert.equal(ragRes.status, 200);
    const ragData = await ragRes.json();
    assert.ok(ragData.answer.length > 0);
    assert.ok(Array.isArray(ragData.sources));
  });

  it("GET /api/js-topics and /api/http-topics handle valid and unknown slugs", async () => {
    const jsList = await fetch(`${baseUrl}/api/js-topics`);
    assert.equal(jsList.status, 200);
    const topics = await jsList.json();
    assert.ok(topics.some((t) => t.slug === "fundamentals"));

    stub(JsFundamentalsModel, "findOne", async () => ({ category_meta: { title: "JS Fundamentals" }, sections: [] }));
    const jsItem = await fetch(`${baseUrl}/api/js-topics/fundamentals`);
    assert.equal(jsItem.status, 200);

    const jsUnknown = await fetch(`${baseUrl}/api/js-topics/does-not-exist`);
    assert.equal(jsUnknown.status, 404);

    stub(HttpIntroModel, "findOne", async () => null);
    const httpEmpty = await fetch(`${baseUrl}/api/http-topics/intro`);
    assert.equal(httpEmpty.status, 404);
  });

  it("GET /api/webapis/:id safely returns 404 when DB document is missing", async () => {
    stub(WebApi, "findOne", async () => null);
    const res = await fetch(`${baseUrl}/api/webapis/fetch-api`);
    assert.equal(res.status, 404);
  });

  it("Admin WebAPIs PUT and DELETE update and remove sections cleanly", async () => {
    const mockDoc = {
      id: "web-apis",
      content: [
        { id: "fetch-api", title: "Fetch API" },
        { id: "ws-api", title: "WebSockets" },
      ],
      async save() {
        return this;
      },
      lean: async () => mockDoc,
    };
    stub(WebApi, "findOne", () => {
      const p = Promise.resolve(mockDoc);
      p.lean = async () => mockDoc;
      return p;
    });

    const putRes = await fetch(`${baseUrl}/api/admin/webapis`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: [{ id: "fetch-api", title: "Fetch API v2" }] }),
    });
    assert.equal(putRes.status, 200);
    assert.equal(mockDoc.content.length, 1);
    assert.equal(mockDoc.content[0].title, "Fetch API v2");

    const delMissing = await fetch(`${baseUrl}/api/admin/webapis/nonexistent`, { method: "DELETE" });
    assert.equal(delMissing.status, 404);

    const delOk = await fetch(`${baseUrl}/api/admin/webapis/fetch-api`, { method: "DELETE" });
    assert.equal(delOk.status, 200);
    assert.equal(mockDoc.content.length, 0);
  });

  it("Admin routes enforce ADMIN_API_KEY and validate ObjectIds & PDF uploads", async () => {
    process.env.ADMIN_API_KEY = "test-admin-secret";

    const unauth = await fetch(`${baseUrl}/api/admin/html-tags`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tag: "<div>" }),
    });
    assert.equal(unauth.status, 401);

    const invalidId = await fetch(`${baseUrl}/api/admin/html-tags/not-an-object-id`, {
      method: "DELETE",
      headers: { "x-admin-key": "test-admin-secret" },
    });
    assert.equal(invalidId.status, 400);

    stub(HtmlTag, "findByIdAndDelete", async () => null);
    const missingId = await fetch(`${baseUrl}/api/admin/html-tags/507f1f77bcf86cd799439011`, {
      method: "DELETE",
      headers: { "x-admin-key": "test-admin-secret" },
    });
    assert.equal(missingId.status, 404);

    // Non-PDF upload should be rejected with 400
    const form = new FormData();
    form.append("pdf", new Blob(["hello"], { type: "text/plain" }), "notes.txt");
    const badUpload = await fetch(`${baseUrl}/api/admin/upload-pdf`, {
      method: "POST",
      headers: { "x-admin-key": "test-admin-secret" },
      body: form,
    });
    assert.equal(badUpload.status, 400);
  });

  it("returns 404 JSON on unknown routes", async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const data = await res.json();
    assert.ok(data.error.includes("Route not found"));
  });
});

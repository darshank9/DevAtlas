const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const {
  buildIndex,
  retrieveTopChunks,
  isIndexReady,
  getChunkCount,
  resetIndex,
} = require("../rag/vectorizer");
const { fastClassify, checkTopic } = require("../rag/topicGuard");
const {
  flattenHtmlTags,
  flattenCssArray,
  flattenSectionDoc,
  flattenWebApis,
  flattenPdfDocs,
} = require("../rag/fetchDocs");
const { buildAnswer, buildContext, buildFallbackAnswer } = require("../rag/responder");

describe("RAG Vectorizer", () => {
  beforeEach(() => resetIndex());
  afterEach(() => resetIndex());

  it("throws when querying before index is built", () => {
    assert.equal(isIndexReady(), false);
    assert.throws(() => retrieveTopChunks("promise"), /Index not built yet/);
  });

  it("indexes chunks and retrieves relevant matches by TF-IDF + affinity", () => {
    const chunks = [
      {
        title: "Promises",
        source: "JavaScript — Async",
        link: "/javascript/async",
        text: "A Promise represents the eventual completion or failure of an asynchronous operation using then and async await.",
      },
      {
        title: "justify-content",
        source: "CSS Flexbox",
        link: "/reference/css/flexbox",
        text: "The CSS justify-content property defines how flex items are aligned along the main axis.",
      },
      {
        title: "<a>",
        source: "HTML Reference",
        link: "/reference/html",
        text: "Tag: <a> creates a hyperlink to web pages or files.",
      },
    ];

    buildIndex(chunks);
    assert.equal(isIndexReady(), true);
    assert.equal(getChunkCount(), 3);

    const jsResults = retrieveTopChunks("How do JavaScript promises and async await work?", 2);
    assert.ok(jsResults.length >= 1);
    assert.equal(jsResults[0].title, "Promises");

    const cssResults = retrieveTopChunks("css flexbox justify-content alignment", 2);
    assert.ok(cssResults.length >= 1);
    assert.equal(cssResults[0].title, "justify-content");
  });

  it("returns empty array for stop-word-only queries", () => {
    buildIndex([{ title: "div", source: "HTML Reference", link: "/reference/html", text: "HTML container element" }]);
    assert.deepEqual(retrieveTopChunks("what is the"), []);
  });
});

describe("RAG Topic Guard", () => {
  it("classifies greetings, allow keywords, and off-topic queries accurately", () => {
    assert.equal(fastClassify("hello"), "greeting");
    assert.equal(fastClassify("What can you do?"), "greeting");
    assert.equal(fastClassify("How does CSS grid work?"), "allow");
    assert.equal(fastClassify("Explain HTTP status code 404"), "allow");
    assert.equal(fastClassify("Give me a chocolate cake recipe"), "deny");
    assert.equal(fastClassify("How to bake a pizza recipe"), "deny");
    assert.equal(fastClassify("What is the weather forecast today?"), "deny");
  });

  it("allows mixed queries that contain web-dev keywords", () => {
    assert.equal(fastClassify("How to build a health check endpoint in HTTP"), "allow");
  });

  it("checkTopic returns greeting and blocked metadata properly", async () => {
    const greet = await checkTopic("hi");
    assert.equal(greet.allowed, true);
    assert.equal(greet.isGreeting, true);

    const denied = await checkTopic("Best football training workout");
    assert.equal(denied.allowed, false);
    assert.equal(denied.isGreeting, false);
    assert.equal(denied.reason, "keyword_deny");
    assert.ok(denied.offTopicMessage.includes("DevAtlas"));
  });
});

describe("RAG Document Flatteners (fetchDocs)", () => {
  it("flattens HTML tags into structured chunks", () => {
    const chunks = flattenHtmlTags([
      { tag: "<section>", category: "Semantic", description: "Defines a section", attributes: "id, class", example: "<section></section>" },
    ]);
    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].title, "<section>");
    assert.equal(chunks[0].link, "/reference/html");
    assert.ok(chunks[0].text.includes("Defines a section"));
  });

  it("flattens both nested and flat CSS documents (including capitalized fields)", () => {
    const flatDocs = [
      {
        "Property/Feature": "display",
        Description: "Sets display behavior",
        Syntax: "display: flex;",
        Default: "inline",
        Example: "div { display: flex; }",
      },
      {
        property: "justify-content",
        description: "Aligns flex items",
        notes: "Works on main axis",
      },
    ];
    const chunks = flattenCssArray(flatDocs, "CSS Flexbox");
    assert.equal(chunks.length, 2);
    assert.equal(chunks[0].title, "display");
    assert.ok(chunks[0].text.includes("Sets display behavior"));
    assert.ok(chunks[0].text.includes("Syntax: display: flex;"));
    assert.equal(chunks[1].title, "justify-content");
    assert.ok(chunks[1].text.includes("Works on main axis"));
  });

  it("flattens JS/HTTP section docs, Web APIs, and PDFs", () => {
    const jsChunks = flattenSectionDoc(
      {
        sections: [
          {
            section_title: "Variables",
            items: [{ keyword: "const", name: "const declaration", human_readable_summary: "Block-scoped constant." }],
          },
        ],
      },
      "JavaScript — Fundamentals"
    );
    assert.equal(jsChunks.length, 1);
    assert.equal(jsChunks[0].link, "/javascript/fundamentals");

    const apiChunks = flattenWebApis({
      content: [
        { title: "Fetch API", summary: "Make network requests", content: [{ title: "fetch()", summary: "Starts fetching a resource" }] },
      ],
    });
    assert.equal(apiChunks.length, 1);
    assert.equal(apiChunks[0].title, "fetch()");

    const pdfChunks = flattenPdfDocs([
      { filename: "guide.pdf", content: "First paragraph with enough characters to be indexed.\n\nSecond paragraph also long enough to index." },
    ]);
    assert.equal(pdfChunks.length, 2);
    assert.equal(pdfChunks[0].source, "PDF: guide.pdf");
  });
});

describe("RAG Responder Fallback & Context", () => {
  it("formats context blocks and falls back cleanly when Groq keys are absent", async () => {
    const chunks = [
      { title: "Promise", source: "JavaScript — Async", link: "/javascript/async", text: "Represents an async operation." },
    ];
    const ctx = buildContext(chunks);
    assert.ok(ctx.includes('JavaScript — Async › "Promise"'));

    const fb = buildFallbackAnswer("What is JavaScript?", chunks);
    assert.ok(fb.includes("JavaScript"));
    assert.ok(fb.includes("Promise"));

    // Save and clear env keys temporarily for deterministic fallback test
    const prevKey = process.env.GROQ_API_KEY;
    delete process.env.GROQ_API_KEY;
    const res = await buildAnswer("What is CSS?", []);
    if (prevKey !== undefined) process.env.GROQ_API_KEY = prevKey;

    assert.equal(res.model, "fallback");
    assert.ok(res.answer.includes("CSS"));
  });
});

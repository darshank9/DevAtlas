/**
 * rag/responder.js
 *
 * Generates natural-language answers using Groq API with automatic
 * key rotation across 2–3 backup keys.
 *
 * Flow:
 *   1. Build a structured prompt with the retrieved doc chunks as context
 *   2. Call Groq (llama-3.3-70b-versatile — fast + high quality)
 *   3. On 429 / rate-limit: markKeyFailed() → retry with next key automatically
 *   4. If all keys exhausted: fall back to plain-text formatted answer
 *
 * Keys are managed by keyManager.js (round-robin with per-key cooldown).
 */

const Groq = require("groq-sdk");
const { getKey, markKeyFailed } = require("./keyManager");

// ── Model config ───────────────────────────────────────────────────────────
const GROQ_MODEL    = "llama-3.3-70b-versatile"; // best quality on free tier
const GROQ_MODEL_FB = "llama-3.1-8b-instant";    // fallback if 70b quota hit
const MAX_TOKENS    = 1024;
const TEMPERATURE   = 0.2; // low = more factual

// ── System prompt ──────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are DevBot, an expert AI developer assistant for DevAtlas. Answer web development questions clearly, naturally, and authoritatively.

CRITICAL FORMATTING & TONE RULES:
1. **NATURAL TONE (NO META-COMMENTARY):** Never say phrases like "in the provided documentation context", "not explicitly defined in the context", or "according to the text". Just give the direct, accurate answer seamlessly.
2. **CLEAN MARKDOWN STRUCTURE:**
   - Start immediately with a natural intro paragraph explaining the topic clearly. Do NOT write literal labels like "Direct Answer" or "Key Concepts".
   - Use clean, descriptive headings (like \`### Core Concepts\` or \`### How It Works\`) when breaking down topics.
   - Use concise bullet points with **bold lead-ins** (e.g., "- **Pending:** Initial state, neither fulfilled nor rejected.").
   - When showing code, provide clean, practical examples inside fenced code blocks with the correct language tag (\`js\`, \`html\`, \`css\`).
3. **CITATIONS:** Do NOT write any footer references or citations (like "Reference: ...") at the bottom of your answer; source links are rendered automatically by the UI.
4. **SAFETY:** Only answer questions related to web development, programming, or uploaded documentation.`;

// ── Format doc chunks into LLM context ────────────────────────────────────
function buildContext(chunks) {
  return chunks
    .map((c, i) => `--- [${i + 1}] ${c.source} › "${c.title}" ---\n${c.text}`)
    .join("\n\n");
}

// ── Plain-text fallback + topic intro knowledge (no Groq key) ───────────
// When Groq is unavailable, we still give a useful answer for broad "What is X?"
// type questions using hardcoded intro paragraphs.
const TOPIC_INTROS = {
  html: `**HTML** (HyperText Markup Language) is the standard language for creating web pages. It describes the structure of a web page using **elements** represented by tags like \`<div>\`, \`<p>\`, \`<a>\`, \`<img>\`, etc. HTML tells the browser what content to display — CSS styles it and JavaScript makes it interactive.`,
  css: `**CSS** (Cascading Style Sheets) is the language used to style and layout HTML elements. It controls colors, fonts, spacing, positioning, animations, and responsive design. Key layout systems include **Flexbox** and **Grid**.`,
  javascript: `**JavaScript** is the programming language of the web. It runs in the browser and enables dynamic, interactive behavior on web pages — from handling user events to fetching data from servers using the Fetch API, managing the DOM, and running async code with Promises and async/await.`,
  http: `**HTTP** (HyperText Transfer Protocol) is the foundation of data communication on the web. It defines how clients (browsers) send requests to servers and how servers respond. Key concepts include **methods** (GET, POST, PUT, DELETE), **status codes** (200, 404, 500), and **headers**.`,
  api: `**Web APIs** are browser-built-in interfaces that let JavaScript interact with the browser and device: Fetch API for network requests, LocalStorage/IndexedDB for client-side storage, WebSockets for real-time communication, Geolocation, Canvas, WebRTC, and more.`,
  accessibility: `**Web Accessibility** (a11y) means designing websites usable by everyone, including people with disabilities. Key standards include **WCAG** (Web Content Accessibility Guidelines) and **ARIA** (Accessible Rich Internet Applications) attributes that help screen readers understand your UI.`,
  security: `**Web Security** protects web applications from attacks. Common threats include **XSS** (Cross-Site Scripting), **CSRF** (Cross-Site Request Forgery), and **SQL Injection**. Defenses include CSP headers, input sanitization, HTTPS/TLS, and secure cookie flags.`,
};

function detectTopicIntro(query) {
  const lower = query.toLowerCase();
  // Match "what is HTML", "explain CSS", "tell me about javascript" etc.
  if (/\b(html|hypertext markup)\b/.test(lower)) return TOPIC_INTROS.html;
  if (/\b(css|cascading style|stylesheet)\b/.test(lower)) return TOPIC_INTROS.css;
  if (/\b(javascript|js\b|ecmascript)\b/.test(lower)) return TOPIC_INTROS.javascript;
  if (/\b(http|hypertext transfer)\b/.test(lower)) return TOPIC_INTROS.http;
  if (/\b(web api|browser api|fetch api)\b/.test(lower)) return TOPIC_INTROS.api;
  if (/\b(accessibility|a11y|aria|wcag)\b/.test(lower)) return TOPIC_INTROS.accessibility;
  if (/\b(web security|xss|csrf|csp)\b/.test(lower)) return TOPIC_INTROS.security;
  return null;
}

// ── Plain-text fallback (when Groq is unavailable) ────────────────────────
function buildFallbackAnswer(query, chunks) {
  const intro = detectTopicIntro(query);

  if (!chunks || chunks.length === 0) {
    if (intro) return `${intro}\n\n💡 *Tip: Ask specific questions or check our reference documentation.*`;
    return (
      `I couldn't find exact documentation for **"${query}"**.\n\n` +
      `### 🔍 Explore DevAtlas Topics:\n` +
      `- 🟠 **HTML** — Tags, attributes & semantic structure\n` +
      `- 🔵 **CSS** — Flexbox, Grid, animations & styling\n` +
      `- 🟡 **JavaScript** — Fundamentals, DOM, ES6+ & Async\n` +
      `- 🟣 **HTTP & APIs** — Methods, status codes & browser APIs\n` +
      `- 📄 **Uploaded PDFs** — Custom AI training docs\n\n` +
      `Try rephrasing your question or check the topic cards on the home page!`
    );
  }

  const lines = [];
  if (intro) {
    lines.push(intro);
    lines.push("\n### 📚 Relevant Documentation & PDF Sections:\n");
  } else {
    lines.push(`### 📋 Top Results for: "${query}"\n`);
  }

  for (const chunk of chunks) {
    lines.push(`#### 🔹 ${chunk.title}`);
    
    // Format chunk text cleanly
    const formattedText = chunk.text.trim().split("\n").map(line => line.trim() ? `  ${line}` : "").join("\n");
    lines.push(`${formattedText}\n`);
  }

  lines.push("---");
  lines.push("💡 *Add Groq API keys in `.env` for AI-synthesized conversational answers.*");
  return lines.join("\n");
}

// ── Call Groq with automatic key rotation ─────────────────────────────────
/**
 * Try to get a Groq completion, rotating keys on rate-limit errors.
 * Returns the answer string, or null if all keys failed.
 */
async function callGroq(messages, model = GROQ_MODEL) {
  const MAX_ATTEMPTS = 3; // try up to 3 different keys

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const key = getKey();
    if (!key) break;

    try {
      const groq = new Groq({ apiKey: key });
      const completion = await groq.chat.completions.create({
        model,
        messages,
        max_tokens: MAX_TOKENS,
        temperature: TEMPERATURE,
      });

      const answer = completion.choices[0]?.message?.content?.trim();
      if (answer) return answer;

    } catch (err) {
      const status  = err?.status || err?.statusCode;
      const isRate  = status === 429 || (err?.message || "").toLowerCase().includes("rate limit");
      const isQuota = status === 402 || (err?.message || "").toLowerCase().includes("quota");

      if (isRate || isQuota) {
        markKeyFailed(key, isRate ? "rate_limit" : "quota");
        console.warn(`[Responder] Key failed (${isRate ? "rate_limit" : "quota"}) — trying next key`);

        // If rate-limited on primary model, fall back to smaller model
        if (model === GROQ_MODEL && attempt === 1) {
          model = GROQ_MODEL_FB;
          console.warn(`[Responder] Switching to fallback model: ${GROQ_MODEL_FB}`);
        }
        continue; // retry with next key
      }

      // Non-rate-limit error — log and give up
      console.error("[Responder] Groq error:", err.message);
      break;
    }
  }

  return null; // all attempts failed
}

// ── Main export ────────────────────────────────────────────────────────────
/**
 * Generate a Groq-powered answer from retrieved doc chunks.
 *
 * @param {string} query   - user question
 * @param {Array}  chunks  - top-K chunks from vectorizer
 * @returns {Promise<{ answer: string, sources: Array, model: string }>}
 */
async function buildAnswer(query, chunks) {
  // Build deduplicated source chips for the frontend
  const seen = new Set();
  const sources = chunks
    .filter((c) => { if (seen.has(c.source)) return false; seen.add(c.source); return true; })
    .map((c) => ({ source: c.source, title: c.title, link: c.link || null }));

  // ── Groq path ────────────────────────────────────────────────────────────
  if (chunks.length > 0 && getKey()) {
    const context = buildContext(chunks);

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content:
          `## Documentation Context:\n${context}\n\n` +
          `## Question:\n${query}\n\n` +
          `## Answer (use markdown):`,
      },
    ];

    const groqAnswer = await callGroq(messages);

    if (groqAnswer) {
      return { answer: groqAnswer, sources, model: "groq" };
    }

    console.warn("[Responder] All Groq keys failed — using plain-text fallback");
  }

  // ── Plain-text fallback ───────────────────────────────────────────────────
  const answer = buildFallbackAnswer(query, chunks);
  return { answer, sources, model: "fallback" };
}

module.exports = { buildAnswer, buildContext, buildFallbackAnswer };

/**
 * rag/topicGuard.js
 *
 * Two-layer filter that decides if a user question is within DevAtlas scope.
 *
 * ┌─────────────────────────────────────────────────────────────────────┐
 * │  Layer 1 — Fast keyword classifier (zero cost, <1ms)               │
 * │   • Immediate ALLOW for strong web-dev signals                      │
 * │   • Immediate DENY  for clear off-topic signals                     │
 * │   • UNCERTAIN → pass to Layer 2                                     │
 * │                                                                     │
 * │  Layer 2 — Groq LLM classifier (llama-3.1-8b-instant, cheapest)    │
 * │   • Single yes/no prompt: "Is this a web-dev question?"             │
 * │   • Definitive ALLOW or DENY                                        │
 * └─────────────────────────────────────────────────────────────────────┘
 *
 * Topics ALLOWED by DevAtlas:
 *   HTML · CSS · JavaScript · HTTP · Web APIs · Browser Extensions
 *   Accessibility · Web Security · DevAtlas website itself
 *
 * Topics NOT ALLOWED:
 *   General chat · Food · Weather · Sports · Music · Movies · Politics
 *   Backend frameworks (Django, Rails) · Databases (SQL, MongoDB queries)
 *   Mobile apps (Swift, Kotlin) · Desktop apps · Data science / ML theory
 *   Other languages (Python, Java, C++) unless in web context
 */

const Groq = require("groq-sdk");
const { getKey, markKeyFailed } = require("./keyManager");

// ── DevAtlas-allowed topic keywords (broad web-dev vocabulary) ─────────────
const ALLOW_KEYWORDS = new Set([
  // Core technologies
  "html","css","javascript","js","http","https","api","web",
  // HTML
  "tag","element","attribute","semantic","markup","dom","head","body",
  "div","span","form","input","button","table","img","link","script","meta",
  "header","footer","main","nav","section","article","aside","figure",
  // CSS
  "style","selector","property","flexbox","flex","grid","animation","transition",
  "responsive","media","query","bootstrap","margin","padding","border","color",
  "font","display","position","z-index","overflow","transform","pseudo",
  // JavaScript
  "function","variable","const","let","var","class","object","array","promise",
  "async","await","callback","closure","scope","prototype","event","listener",
  "fetch","ajax","json","map","filter","reduce","foreach","spread","destructure",
  "module","import","export","arrow","generator","iterator","symbol","proxy",
  "regex","regexp","error","try","catch","finally","throw","typeof","instanceof",
  "template","literal","optional","chaining","nullish","coalescing","bigint",
  // HTTP & Networking
  "request","response","header","status","method","get","post","put","patch","delete",
  "rest","restful","cors","cookie","session","token","jwt","oauth","tls","ssl",
  "url","uri","endpoint","websocket","sse","long-polling","http2","http3",
  // Browser APIs & Web APIs
  "localstorage","sessionstorage","indexeddb","serviceworker","cachestorage",
  "geolocation","notification","clipboard","file","fileapi","blob","canvas",
  "webgl","webrtc","webassembly","webworker","broadcast","intersection","observer",
  "mutation","resize","performance","navigation","history","pushstate","fetch",
  // Browser Extensions
  "extension","manifest","background","content-script","popup","webextension",
  "chrome-extension","firefox-addon","browser-action",
  // Accessibility
  "accessibility","a11y","aria","wcag","screen-reader","alt","role","tabindex",
  "keyboard","focus","landmark","semantic","inclusive","assistive",
  // Web Security
  "xss","csrf","csp","cors","content-security","sql-injection","clickjacking",
  "https","certificate","hsts","sanitize","escape","security","vulnerability",
  // DevAtlas itself
  "devatlas","devbot","documentation","docs","reference","tutorial","example",
  "syntax","code","learn","guide","explain",
]);

// ── Signals that strongly indicate OFF-TOPIC content ──────────────────────
// These are checked in FULL TOKEN LIST — if the query has ONLY these and
// no allow keywords, it's rejected.
const DENY_PATTERNS = [
  // Food & cooking
  /\b(recipe|cook(ing)?|bake|baking|ingredient|cuisine|meal|food|restaurant|chef|kitchen)\b/i,
  // Weather & environment
  /\b(weather|forecast|temperature|rain|snow|humid|climate|season)\b/i,
  // Sports & fitness
  /\b(sport|football|cricket|soccer|tennis|basketball|gym|workout|exercise|yoga|fitness)\b/i,
  // Entertainment & media
  /\b(movie|film|series|netflix|spotify|music|song|artist|album|concert|celebrity|actor)\b/i,
  // Personal & social
  /\b(relationship|dating|love|marriage|girlfriend|boyfriend|divorce|family|parenting)\b/i,
  // Politics, news, religion
  /\b(politics|election|vote|government|religion|prayer|god|church|mosque|bible|quran)\b/i,
  // Finance & economy
  /\b(stock|crypto|bitcoin|invest|forex|trading|market|economy|bank|loan|mortgage)\b/i,
  // Health & medicine
  /\b(doctor|medicine|symptom|disease|hospital|surgery|therapy|diagnose|health(?!\s*check))\b/i,
  // Travel & geography
  /\b(travel|hotel|flight|visa|passport|country|city|tourist|vacation|holiday)\b/i,
  // Non-web programming contexts
  /\b(machine\s*learning|deep\s*learning|neural\s*network|tensorflow|pytorch|pandas|numpy|sklearn|data\s*science|computer\s*vision|nlp\b|artificial\s*intelligence(?!\s*in\s*web))\b/i,
  // Mobile / desktop apps (non-web)
  /\b(swift|kotlin|android|ios|react\s*native|flutter|xamarin|wpf|winform|desktop\s*app)\b/i,
  // Backend / databases (non-web)
  /\b(django|rails|laravel|spring\s*boot|hibernate|mysql\s*query|postgresql\s*query|mongodb\s*query|redis\s*command|docker|kubernetes|devops|ci[\s/-]cd)\b/i,
  // Other languages out of web context
  /\b(java\b(?!\s*script)|python\s+script|c\+\+|c#|ruby\s+on|php\s+framework|rust\b|golang|assembly|fortran|cobol)\b/i,
];

// ── Greeting / conversational patterns ──────────────────────────────────
// These always pass through and get a friendly bot response instead of docs
const GREETING_PATTERNS = [
  /^(hi|hello|hey|hiya|howdy|greetings|yo|sup)([\s!?.]*|\s+there[\s!?.]*)$/i,
  /^(good\s*(morning|afternoon|evening|day|night))[\s!?.]*$/i,
  /^(what'?s\s+up|how\s+are\s+you|how\s+r\s+u)[\s!?.]*$/i,
  /^(thanks|thank\s+you|ty|thx)[\s!?.]*$/i,
  /^(bye|goodbye|see\s+you|cya|later)[\s!?.]*$/i,
  /^(who\s+are\s+you|what\s+are\s+you|what\s+can\s+you\s+do)[\s!?.]*$/i,
  /^(help|start|begin)[\s!?.]*$/i,
];

// ── Layer 1: Fast keyword classifier ───────────────────────────────
/**
 * @returns {"greeting" | "allow" | "deny" | "uncertain"}
 */
function fastClassify(query) {
  const lower = query.toLowerCase().trim();
  const tokens = lower.replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(Boolean);

  // Greetings bypass everything — always allowed
  for (const pattern of GREETING_PATTERNS) {
    if (pattern.test(lower)) return "greeting";
  }

  // Check deny patterns first — explicit off-topic signals
  for (const pattern of DENY_PATTERNS) {
    if (pattern.test(lower)) {
      // But don't deny if there's also a strong web-dev keyword present
      // (e.g., "health check endpoint in HTTP" — health is in deny but HTTP is allow)
      const hasAllowKw = tokens.some((t) => ALLOW_KEYWORDS.has(t));
      if (!hasAllowKw) return "deny";
    }
  }

  // Check allow keywords
  const hasAllowKw = tokens.some((t) => ALLOW_KEYWORDS.has(t));
  if (hasAllowKw) return "allow";

  // Very short / generic queries → uncertain, let LLM decide
  return "uncertain";
}

// ── Layer 2: LLM classifier (Groq, cheapest model) ────────────────────────
const LLM_CLASSIFY_PROMPT = `You are a strict content classifier for DevAtlas, a web development documentation platform.

DevAtlas covers ONLY these topics:
- HTML (tags, elements, attributes, DOM, semantic markup)
- CSS (selectors, properties, flexbox, grid, animations, responsive design)
- JavaScript (language features, functions, arrays, async, DOM manipulation, modules, ES6+)
- HTTP (methods, status codes, headers, REST, CORS, WebSockets)
- Web APIs (Fetch, LocalStorage, Service Workers, Geolocation, Canvas, WebRTC, IndexedDB, etc.)
- Browser Extensions (manifest, content scripts, background scripts)
- Web Accessibility (ARIA, WCAG, screen readers)
- Web Security (XSS, CSRF, CSP, HTTPS, sanitization)
- DevAtlas platform itself (how to use the site, documentation questions)

Answer with ONLY the single word "YES" if the question is about any of the above topics.
Answer with ONLY the single word "NO" if the question is about anything else.

Do not explain. Do not add punctuation. Just "YES" or "NO".

Question: `;

async function llmClassify(query) {
  const key = getKey();
  if (!key) return "uncertain"; // no keys — be permissive

  try {
    const groq = new Groq({ apiKey: key });
    const chat  = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant", // fastest + cheapest Groq model
      messages: [{ role: "user", content: LLM_CLASSIFY_PROMPT + query }],
      max_tokens: 3,
      temperature: 0,
    });

    const reply = (chat.choices[0]?.message?.content || "").trim().toUpperCase();
    if (reply.startsWith("YES")) return "allow";
    if (reply.startsWith("NO"))  return "deny";
    return "uncertain"; // unexpected reply → be permissive
  } catch (err) {
    const isRateLimit = err?.status === 429 || err?.message?.includes("rate limit");
    if (isRateLimit && key) markKeyFailed(key, "rate_limit");
    console.warn("[TopicGuard] LLM classify failed:", err.message);
    return "uncertain"; // on error → be permissive
  }
}

// ── Off-topic response messages ────────────────────────────────────────────
const OFF_TOPIC_RESPONSES = {
  default:
    `Sorry, I can only answer questions about **web development** topics covered by DevAtlas.\n\n` +
    `I specialize in:\n` +
    `- 🟠 **HTML** — Tags, elements & semantic markup\n` +
    `- 🔵 **CSS** — Styling, Flexbox, Grid & animations\n` +
    `- 🟡 **JavaScript** — Language fundamentals, DOM, Async & ES6+\n` +
    `- 🟣 **HTTP** — Methods, status codes & headers\n` +
    `- 🟢 **Web APIs** — Fetch, WebSockets, Service Workers & more\n` +
    `- ♿ **Accessibility** — WCAG, ARIA & inclusive design\n` +
    `- 🔐 **Security** — XSS, CSRF, CSP & HTTPS\n\n` +
    `Try one of the quick prompts below, or ask me about any of these topics!`,
};

// ── Main export ───────────────────────────────────────────────────────────────
/**
 * Check if a query is within DevAtlas scope.
 *
 * @param {string} query
 * @returns {Promise<{ allowed: boolean, isGreeting: boolean, reason: string, offTopicMessage?: string }>}
 */
async function checkTopic(query) {
  // Layer 1: fast check
  const fast = fastClassify(query);

  // Greetings always pass
  if (fast === "greeting") {
    return { allowed: true, isGreeting: true, reason: "greeting" };
  }

  if (fast === "allow") {
    return { allowed: true, isGreeting: false, reason: "keyword_match" };
  }

  if (fast === "deny") {
    return {
      allowed: false,
      isGreeting: false,
      reason: "keyword_deny",
      offTopicMessage: OFF_TOPIC_RESPONSES.default,
    };
  }

  // Layer 2: LLM check for uncertain cases
  const key = getKey();
  if (!key) {
    // No Groq keys — fall back to strict keyword mode:
    // if no allow keyword was found, deny to avoid hallucination
    return {
      allowed: false,
      isGreeting: false,
      reason: "no_key_keyword_deny",
      offTopicMessage: OFF_TOPIC_RESPONSES.default,
    };
  }

  const llm = await llmClassify(query);

  if (llm === "allow" || llm === "uncertain") {
    return { allowed: true, isGreeting: false, reason: llm === "allow" ? "llm_allow" : "llm_uncertain_permissive" };
  }

  return {
    allowed: false,
    isGreeting: false,
    reason: "llm_deny",
    offTopicMessage: OFF_TOPIC_RESPONSES.default,
  };
}

module.exports = { checkTopic, fastClassify };

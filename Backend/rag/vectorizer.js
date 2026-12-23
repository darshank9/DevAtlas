/**
 * rag/vectorizer.js
 *
 * TF-IDF based semantic retrieval engine.
 *
 * How it works:
 *   1. On server start, `buildIndex(chunks)` is called once with all DB chunks.
 *   2. Each chunk is converted to a TF-IDF vector.
 *   3. At query time, `retrieveTopChunks(query, k)` vectorizes the query and
 *      ranks all chunks by cosine similarity → returns the top K.
 *
 * This is the "ML model" layer — pure JavaScript, no GPU, no Python.
 * To "retrain": restart the server (it re-reads DB and rebuilds the index).
 */

// ── Stop words ────────────────────────────────────────────────────────────
const STOP_WORDS = new Set([
  "a","an","the","is","are","was","were","be","been","being",
  "have","has","had","do","does","did","will","would","could",
  "should","may","might","shall","can","to","of","in","on",
  "at","by","for","with","about","as","into","through","how",
  "what","when","where","why","which","who","and","or","not",
  "that","this","it","i","me","my","tell","give","explain",
  "show","define","does","use","used","using","make","makes",
]);

// ── Tokenizer ─────────────────────────────────────────────────────────────
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

// ── TF-IDF implementation ─────────────────────────────────────────────────

/** Term Frequency: count of token t in document d, normalized by doc length */
function tf(tokens, token) {
  const count = tokens.filter((t) => t === token).length;
  return count / (tokens.length || 1);
}

/** Build IDF table across all documents */
function buildIDF(tokenizedDocs) {
  const N = tokenizedDocs.length;
  const docFreq = new Map();
  for (const tokens of tokenizedDocs) {
    const unique = new Set(tokens);
    for (const t of unique) {
      docFreq.set(t, (docFreq.get(t) || 0) + 1);
    }
  }
  const idf = new Map();
  for (const [term, df] of docFreq) {
    idf.set(term, Math.log((N + 1) / (df + 1)) + 1); // smoothed IDF
  }
  return idf;
}

/** Compute TF-IDF sparse vector for a token list */
function tfidfVector(tokens, idf) {
  const vec = new Map();
  const uniqueTokens = new Set(tokens);
  for (const token of uniqueTokens) {
    const tfScore  = tf(tokens, token);
    const idfScore = idf.get(token) || Math.log((idf.size + 1) / 1) + 1;
    vec.set(token, tfScore * idfScore);
  }
  return vec;
}

/** Cosine similarity between two sparse vectors (Maps) */
function cosineSimilarity(vecA, vecB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [term, valA] of vecA) {
    dot   += valA * (vecB.get(term) || 0);
    normA += valA * valA;
  }
  for (const [, valB] of vecB) {
    normB += valB * valB;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

// ── Source affinity boosts ────────────────────────────────────────────────
// When the query clearly signals a topic, boost matching source chunks.
const SOURCE_AFFINITY = [
  {
    triggers: ["html","tag","element","markup"],
    sources:  ["HTML Reference"],
    boost: 0.25,
  },
  {
    triggers: ["css","style","flexbox","flex","grid","animation","responsive","selector"],
    sources:  ["CSS Basics","CSS Flexbox"],
    boost: 0.25,
  },
  {
    triggers: ["javascript","js","function","variable","array","object","class","promise",
               "async","await","closure","scope","loop","es6","arrow","module","error","event"],
    sources:  [
      "JavaScript — Fundamentals","JavaScript — Control Flow","JavaScript — Functions",
      "JavaScript — Objects & OOP","JavaScript — Arrays","JavaScript — Utilities",
      "JavaScript — ES6+","JavaScript — DOM","JavaScript — Async",
      "JavaScript — Storage & JSON","JavaScript — Modules","JavaScript — Error Handling",
    ],
    boost: 0.25,
  },
  {
    triggers: ["http","request","response","status","header","get","post","put","delete","rest","method"],
    sources:  ["HTTP — Introduction","HTTP — Methods","HTTP — Status Codes","HTTP — Headers"],
    boost: 0.25,
  },
  {
    triggers: ["api","fetch","websocket","worker","service","geolocation","notification","clipboard"],
    sources:  ["Web APIs"],
    boost: 0.20,
  },
];

function sourceAffinityBoost(chunk, queryTokens) {
  let boost = 0;
  for (const rule of SOURCE_AFFINITY) {
    const queryHit  = rule.triggers.some((t) => queryTokens.includes(t));
    const sourceHit = rule.sources.some((s) => chunk.source.startsWith(s));
    if (queryHit && sourceHit) boost += rule.boost;
  }
  return boost;
}

// ── In-memory index ───────────────────────────────────────────────────────
let _chunks      = [];   // original chunk objects
let _vectors     = [];   // parallel TF-IDF vectors
let _idf         = new Map();
let _indexReady  = false;

/**
 * Build the TF-IDF index from a flat chunk array.
 * Call once at server startup (or after DB seed).
 *
 * @param {Array<{title, text, source, link}>} chunks
 */
function buildIndex(chunks) {
  console.log(`[Vectorizer] Building TF-IDF index for ${chunks.length} chunks...`);
  _chunks = chunks;

  // Tokenize every chunk (title + text combined for better signal)
  const tokenizedDocs = chunks.map((c) => tokenize(`${c.title} ${c.text}`));

  _idf     = buildIDF(tokenizedDocs);
  _vectors = tokenizedDocs.map((tokens) => tfidfVector(tokens, _idf));
  _indexReady = true;

  console.log(`[Vectorizer] ✅ Index ready — ${chunks.length} chunks, ${_idf.size} unique terms`);
}

/**
 * Retrieve the top K most relevant chunks for a query.
 *
 * @param {string} query  - user question
 * @param {number} topK   - number of results (default 5)
 * @returns {Array<{title, text, source, link}>}
 */
function retrieveTopChunks(query, topK = 5) {
  if (!_indexReady || _chunks.length === 0) {
    throw new Error("Index not built yet — call buildIndex() first");
  }

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  const queryVec = tfidfVector(queryTokens, _idf);

  const scored = _chunks.map((chunk, i) => {
    const sim   = cosineSimilarity(queryVec, _vectors[i]);
    const boost = sourceAffinityBoost(chunk, queryTokens);
    return { chunk, score: sim + boost };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.chunk);
}

/** Returns true if the index has been built */
function isIndexReady() {
  return _indexReady;
}

/** Returns total number of indexed documentation chunks */
function getChunkCount() {
  return _chunks.length;
}

/** Reset in-memory index (useful for tests) */
function resetIndex() {
  _chunks = [];
  _vectors = [];
  _idf = new Map();
  _indexReady = false;
}

module.exports = { buildIndex, retrieveTopChunks, isIndexReady, getChunkCount, resetIndex };

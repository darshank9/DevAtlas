/**
 * rag/keyManager.js
 *
 * Groq API key rotation manager.
 *
 * Supports 2–5 keys. On every request it picks the next available key
 * in round-robin order. If a key gets rate-limited (429) or errors out,
 * it is paused for COOLDOWN_MS and the next key is tried automatically.
 *
 * Usage:
 *   const { getKey, markKeyFailed } = require("./keyManager");
 *   const key = getKey();                    // get next usable key
 *   markKeyFailed(key, "rate_limit");        // called on 429 / quota error
 *
 * Keys are loaded from .env — add as many as you have:
 *   GROQ_API_KEY_1=gsk_...
 *   GROQ_API_KEY_2=gsk_...
 *   GROQ_API_KEY_3=gsk_...
 */

const COOLDOWN_MS = 60_000; // 60 s cooldown per key after failure

// ── Validate a key looks real (not a placeholder) ────────────────────────
function isValidKey(k) {
  if (!k || typeof k !== "string") return false;
  const lower = k.trim().toLowerCase();
  // Filter out obvious placeholder values
  if (lower.startsWith("your_")) return false;
  if (lower.includes("placeholder")) return false;
  if (lower.includes("_here")) return false;
  if (lower === "" || lower === "undefined" || lower === "null") return false;
  // Groq keys start with "gsk_" and are at least 40 chars
  return k.trim().length >= 20;
}

// ── Load keys from env ──────────────────────────────────────────────────────
function loadKeys() {
  const keys = [];
  // Support GROQ_API_KEY (single) or GROQ_API_KEY_1, _2, _3 … _9
  if (isValidKey(process.env.GROQ_API_KEY)) {
    keys.push(process.env.GROQ_API_KEY.trim());
  }
  for (let i = 1; i <= 9; i++) {
    const k = process.env[`GROQ_API_KEY_${i}`];
    if (isValidKey(k)) keys.push(k.trim());
  }
  if (keys.length === 0) {
    console.warn("[KeyManager] ⚠️  No valid Groq API keys found. Add GROQ_API_KEY_1 to .env");
  } else {
    console.log(`[KeyManager] ✅ Loaded ${keys.length} Groq key(s)`);
  }
  // Deduplicate
  return [...new Set(keys)];
}

// ── Internal state ──────────────────────────────────────────────────────────
const _keys = loadKeys();
let   _idx  = 0; // round-robin pointer

// key → timestamp when it became unavailable (0 = available)
const _pausedUntil = new Map();

// ── Helpers ─────────────────────────────────────────────────────────────────
function isAvailable(key) {
  const until = _pausedUntil.get(key) || 0;
  return Date.now() >= until;
}

/**
 * Get the next available Groq API key.
 * Cycles through all keys; skips ones still in cooldown.
 *
 * @returns {string|null} API key string, or null if none available
 */
function getKey() {
  if (_keys.length === 0) return null;

  for (let attempt = 0; attempt < _keys.length; attempt++) {
    const key = _keys[_idx % _keys.length];
    _idx = (_idx + 1) % _keys.length;
    if (isAvailable(key)) {
      return key;
    }
  }

  // All keys in cooldown — return the one that recovers soonest
  const soonest = _keys.reduce((best, k) => {
    const until = _pausedUntil.get(k) || 0;
    return until < (_pausedUntil.get(best) || 0) ? k : best;
  }, _keys[0]);

  console.warn("[KeyManager] ⚠️  All keys in cooldown — using soonest recovery key");
  return soonest;
}

/**
 * Mark a key as failed. It will be skipped for COOLDOWN_MS.
 *
 * @param {string} key      - the API key that failed
 * @param {string} reason   - for logging ("rate_limit" | "quota" | "error")
 */
function markKeyFailed(key, reason = "error") {
  const until = Date.now() + COOLDOWN_MS;
  _pausedUntil.set(key, until);
  const idx = _keys.indexOf(key) + 1;
  console.warn(
    `[KeyManager] Key #${idx} paused (${reason}) — ` +
    `resumes in ${COOLDOWN_MS / 1000}s. Active keys: ${_keys.filter(isAvailable).length}/${_keys.length}`
  );
}

/**
 * Summary of all key statuses (for health/debug route).
 */
function keyStatus() {
  return _keys.map((k, i) => ({
    key:       `key_${i + 1}`,
    available: isAvailable(k),
    resumesIn: Math.max(0, Math.ceil((_pausedUntil.get(k) || 0) - Date.now()) / 1000),
  }));
}

function keyCount() {
  return _keys.length;
}

module.exports = { getKey, markKeyFailed, keyStatus, keyCount };

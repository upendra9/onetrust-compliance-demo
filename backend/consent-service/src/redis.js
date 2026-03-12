const { createClient } = require('redis');

let client;

// ── Cache TTLs (seconds) ──────────────────────────────────────────────────────
const TTL = {
  LIST: 60,   // consent list per domain — 60 seconds
  COUNT: 30,  // active/total counts — 30 seconds (dashboard polls more frequently)
};

// ── Key Helpers ───────────────────────────────────────────────────────────────
// Centralising key patterns prevents typos when invalidating
const keys = {
  list: (domain) => `consent:${domain}:all`,
  count: (domain) => `consent:${domain}:count:active`,
};

// ── Connection ────────────────────────────────────────────────────────────────
async function connectRedis(url) {
  client = createClient({ url });
  client.on('error', (err) => console.error('[Redis] Client error:', err));
  await client.connect();
  console.log('[Redis] Connected');
}

// ── Cache Helpers ─────────────────────────────────────────────────────────────
// get() — returns parsed JSON or null on cache miss
async function get(key) {
  const val = await client.get(key);
  return val ? JSON.parse(val) : null;
}

// set() — stores value as JSON with a TTL
async function set(key, value, ttl) {
  await client.setEx(key, ttl, JSON.stringify(value));
}

// invalidate() — delete one or more keys (called on write operations)
async function invalidate(...cacheKeys) {
  if (cacheKeys.length > 0) {
    await client.del(cacheKeys);
  }
}

module.exports = { connectRedis, get, set, invalidate, keys, TTL };

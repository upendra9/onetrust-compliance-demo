const { createClient } = require('redis');

let client;

// ── Cache TTLs (seconds) ──────────────────────────────────────────────────────
const TTL = {
  LIST:   30,   // DSR list per status filter — 30 seconds
  COUNTS: 15,   // open/overdue/total counts — 15 seconds (dashboard polls often)
};

// ── Key Helpers ───────────────────────────────────────────────────────────────
const keys = {
  list:   (status) => `dsr:list:${status || 'all'}`,
  counts: ()       => 'dsr:counts',
};

// ── Connection ────────────────────────────────────────────────────────────────
async function connectRedis(url) {
  client = createClient({ url });
  client.on('error', (err) => console.error('[Redis][dsr] Client error:', err));
  await client.connect();
  console.log('[Redis][dsr] Connected');
}

// ── Cache Helpers ─────────────────────────────────────────────────────────────
async function get(key) {
  const val = await client.get(key);
  return val ? JSON.parse(val) : null;
}

async function set(key, value, ttl) {
  await client.setEx(key, ttl, JSON.stringify(value));
}

async function invalidate(...cacheKeys) {
  if (cacheKeys.length > 0) {
    await client.del(cacheKeys);
  }
}

module.exports = { connectRedis, get, set, invalidate, keys, TTL };

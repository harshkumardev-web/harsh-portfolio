import { logEvent } from './logger.js';

const TTL_SECONDS = 24 * 60 * 60; // 24 hours
const memoryCache = new Map();

function pruneMemoryCache() {
  const now = Date.now();
  for (const [key, entry] of memoryCache.entries()) {
    if (now >= entry.expiresAt) {
      memoryCache.delete(key);
    }
  }
}

export async function getStoredSubmission(submissionId, config, fetchImpl = fetch) {
  if (!submissionId) return null;
  const key = `portfolio:idempotency:${submissionId}`;

  if (config.upstash.enabled) {
    try {
      const response = await fetchImpl(`${config.upstash.url}/get/${encodeURIComponent(key)}`, {
        headers: { Authorization: `Bearer ${config.upstash.token}` },
      });
      if (response.ok) {
        const json = await response.json();
        if (typeof json?.result === 'string') {
          return JSON.parse(json.result);
        }
      }
    } catch (error) {
      logEvent('warn', 'idempotency_get_failed', { reason: error.message });
    }
  }

  pruneMemoryCache();
  return memoryCache.get(key)?.value || null;
}

export async function storeSubmissionResult(submissionId, value, config, fetchImpl = fetch) {
  if (!submissionId) return;
  const key = `portfolio:idempotency:${submissionId}`;
  const serialized = JSON.stringify(value);

  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + TTL_SECONDS * 1000,
  });

  if (config.upstash.enabled) {
    try {
      await fetchImpl(`${config.upstash.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.upstash.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([['SET', key, serialized, 'EX', String(TTL_SECONDS)]]),
      });
    } catch (error) {
      logEvent('warn', 'idempotency_set_failed', { reason: error.message });
    }
  }
}

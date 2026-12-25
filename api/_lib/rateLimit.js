import crypto from 'node:crypto';
import { logEvent } from './logger.js';

const WINDOW_SECONDS = 10 * 60; // 10 minutes
const MAX_REQUESTS = 10;

const memoryBuckets = new Map();

function hashIdentifier(rawIp) {
  return crypto.createHash('sha256').update(String(rawIp || 'unknown')).digest('hex').slice(0, 24);
}

export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkMemoryRateLimit(key) {
  const now = Date.now();
  const windowMs = WINDOW_SECONDS * 1000;
  const existing = memoryBuckets.get(key);

  if (!existing || now >= existing.resetAt) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: MAX_REQUESTS - 1,
      resetSeconds: WINDOW_SECONDS,
      persistent: false,
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, MAX_REQUESTS - existing.count);
  const resetSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  return {
    allowed: existing.count <= MAX_REQUESTS,
    remaining,
    resetSeconds,
    persistent: false,
  };
}

export async function checkRateLimit(req, config, fetchImpl = fetch) {
  const ipHash = hashIdentifier(getClientIp(req));
  const key = `portfolio:ratelimit:contact:${ipHash}`;

  if (!config.upstash.enabled) {
    return checkMemoryRateLimit(key);
  }

  try {
    const response = await fetchImpl(`${config.upstash.url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.upstash.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', key],
        ['EXPIRE', key, String(WINDOW_SECONDS), 'NX'],
        ['TTL', key],
      ]),
    });

    if (!response.ok) {
      throw new Error(`Upstash HTTP ${response.status}`);
    }

    const results = await response.json();
    const count = Number(results?.[0]?.result ?? 1);
    const ttl = Number(results?.[2]?.result ?? WINDOW_SECONDS);

    return {
      allowed: count <= MAX_REQUESTS,
      remaining: Math.max(0, MAX_REQUESTS - count),
      resetSeconds: ttl > 0 ? ttl : WINDOW_SECONDS,
      persistent: true,
    };
  } catch (error) {
    logEvent('warn', 'rate_limit_fallback_memory', { reason: error.message });
    return checkMemoryRateLimit(key);
  }
}

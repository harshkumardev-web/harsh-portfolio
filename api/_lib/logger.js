const REDACT_PATTERN = /key|token|secret|password|authorization|private|credential|cookie/i;

function sanitizeValue(value) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return value.slice(0, 400);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.slice(0, 20).map(sanitizeValue);
  if (typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      clean[k] = REDACT_PATTERN.test(k) ? '[REDACTED]' : sanitizeValue(v);
    }
    return clean;
  }
  return String(value).slice(0, 200);
}

export function logEvent(level, event, meta = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    ...sanitizeValue(meta),
  };

  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.info(line);
  }
}

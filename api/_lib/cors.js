function parseAllowedOrigins(rawOrigins) {
  if (!rawOrigins) return [];
  return rawOrigins
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      try {
        return new URL(entry).origin;
      } catch {
        return '';
      }
    })
    .filter(Boolean);
}

function isLocalOrigin(origin) {
  try {
    const { hostname } = new URL(origin);
    return hostname === 'localhost' || hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

export function applyCors(req, res, config) {
  const originHeader = req.headers?.origin || '';
  const allowedOrigins = parseAllowedOrigins(config.portfolioOrigin);

  res.setHeader('Vary', 'Origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (!originHeader) {
    // Same-origin or non-browser server-to-server request
    return { allowed: true };
  }

  let normalizedOrigin = '';
  try {
    normalizedOrigin = new URL(originHeader).origin;
  } catch {
    return { allowed: false };
  }

  const host = req.headers?.host || '';
  const originHost = new URL(normalizedOrigin).host;
  const isSameHost = Boolean(host && originHost === host);
  const isExplicitlyAllowed = allowedOrigins.includes(normalizedOrigin);
  const isDevLocal = !config.isProduction && isLocalOrigin(normalizedOrigin);

  if (isSameHost || isExplicitlyAllowed || isDevLocal) {
    res.setHeader('Access-Control-Allow-Origin', normalizedOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Submission-Id');
    res.setHeader('Access-Control-Max-Age', '600');
    return { allowed: true };
  }

  return { allowed: false };
}

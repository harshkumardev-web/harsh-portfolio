import { getConfig } from './_lib/config.js';

export default function healthHandler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const config = getConfig();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  return res.status(200).json({
    ok: true,
    service: 'portfolio-contact-api',
    integrations: {
      googleSheets: config.sheets.enabled,
      resendEmail: config.resend.enabled,
      persistentRateLimit: config.upstash.enabled,
      whatsappConfigured: Boolean(config.whatsappNumber.replace(/\D/g, '').length >= 10),
    },
  });
}

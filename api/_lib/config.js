function readEnv(name) {
  const value = process.env[name];
  return typeof value === 'string' ? value.trim() : '';
}

function normalizePrivateKey(rawKey) {
  if (!rawKey) return '';
  return rawKey.replace(/\\n/g, '\n');
}

export function getConfig() {
  const resendApiKey = readEnv('RESEND_API_KEY');
  const ownerEmail = readEnv('OWNER_EMAIL');
  const fromEmail = readEnv('FROM_EMAIL');

  const googleServiceAccountEmail = readEnv('GOOGLE_SERVICE_ACCOUNT_EMAIL');
  const googlePrivateKey = normalizePrivateKey(readEnv('GOOGLE_PRIVATE_KEY'));
  const googleSheetId = readEnv('GOOGLE_SHEET_ID');
  const googleSheetTab = readEnv('GOOGLE_SHEET_TAB') || 'Portfolio Client Enquiries';

  const whatsappNumber = readEnv('WHATSAPP_NUMBER');
  const portfolioOrigin = readEnv('PORTFOLIO_ORIGIN');

  const upstashRedisUrl = readEnv('UPSTASH_REDIS_REST_URL').replace(/\/+$/, '');
  const upstashRedisToken = readEnv('UPSTASH_REDIS_REST_TOKEN');

  const isProduction =
    readEnv('VERCEL_ENV') === 'production' || readEnv('NODE_ENV') === 'production';

  return {
    isProduction,
    portfolioOrigin,
    whatsappNumber,
    resend: {
      apiKey: resendApiKey,
      ownerEmail,
      fromEmail,
      enabled: Boolean(resendApiKey && ownerEmail && fromEmail),
    },
    sheets: {
      serviceAccountEmail: googleServiceAccountEmail,
      privateKey: googlePrivateKey,
      sheetId: googleSheetId,
      tabName: googleSheetTab,
      enabled: Boolean(googleServiceAccountEmail && googlePrivateKey && googleSheetId),
    },
    upstash: {
      url: upstashRedisUrl,
      token: upstashRedisToken,
      enabled: Boolean(upstashRedisUrl && upstashRedisToken),
    },
  };
}

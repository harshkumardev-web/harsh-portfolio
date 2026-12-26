function readEnv(name) {
  const value = process.env[name];
  return typeof value === 'string' ? value.trim() : '';
}

export function getConfig() {
  const resendApiKey = readEnv('RESEND_API_KEY');
  const ownerEmail = readEnv('OWNER_EMAIL');
  const fromEmail = readEnv('FROM_EMAIL');

  // Visitor Click-to-Chat number (digits only, e.g., 919410687559)
  const whatsappNumber = readEnv('WHATSAPP_NUMBER');

  // Official Meta WhatsApp Cloud API (automatic owner notification)
  const whatsappAccessToken = readEnv('WHATSAPP_ACCESS_TOKEN');
  const whatsappPhoneNumberId = readEnv('WHATSAPP_PHONE_NUMBER_ID');
  const whatsappRecipientNumber = readEnv('WHATSAPP_RECIPIENT_NUMBER') || whatsappNumber;
  const whatsappTemplateName = readEnv('WHATSAPP_TEMPLATE_NAME');
  const whatsappTemplateLang = readEnv('WHATSAPP_TEMPLATE_LANG') || 'en_US';
  const whatsappApiVersion = readEnv('WHATSAPP_API_VERSION') || 'v21.0';

  // WireWeb WhatsApp Web API (optional automatic owner notification)
  const wirewebApiKey = readEnv('WIREWEB_API_KEY');
  const wirewebDeviceId = readEnv('WIREWEB_DEVICE_ID');
  const wirewebApiUrl = readEnv('WIREWEB_API_URL') || 'https://app.wireweb.co.in/api/v1/messages/send';
  const wirewebRecipient = readEnv('WHATSAPP_RECIPIENT_NUMBER') || whatsappNumber;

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
    whatsappCloud: {
      accessToken: whatsappAccessToken,
      phoneNumberId: whatsappPhoneNumberId,
      recipientNumber: whatsappRecipientNumber.replace(/\D/g, ''),
      templateName: whatsappTemplateName,
      templateLang: whatsappTemplateLang,
      apiVersion: whatsappApiVersion,
      enabled: Boolean(
        whatsappAccessToken &&
          whatsappPhoneNumberId &&
          whatsappRecipientNumber.replace(/\D/g, '').length >= 10
      ),
    },
    wireweb: {
      apiKey: wirewebApiKey,
      deviceId: wirewebDeviceId,
      apiUrl: wirewebApiUrl,
      recipientNumber: wirewebRecipient.replace(/\D/g, ''),
      enabled: Boolean(
        wirewebApiKey &&
          wirewebDeviceId &&
          wirewebRecipient.replace(/\D/g, '').length >= 10
      ),
    },
    upstash: {
      url: upstashRedisUrl,
      token: upstashRedisToken,
      enabled: Boolean(upstashRedisUrl && upstashRedisToken),
    },
  };
}

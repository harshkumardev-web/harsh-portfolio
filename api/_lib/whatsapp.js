import { stripHeaderNewlines } from './validation.js';

export function buildWhatsAppUrl(
  whatsappNumber,
  {
    fullName = '',
    leadId = '',
    service = '',
    phone = '',
    email = '',
    company = '',
    budget = '',
    timeline = '',
    subject = '',
    message = '',
  } = {}
) {
  const digits = String(whatsappNumber || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return null;
  }

  const clean = (val, maxLen = 140) => String(val ?? '').trim().slice(0, maxLen);

  const fields = [
    clean(fullName, 100) ? `Name: ${clean(fullName, 100)}` : '',
    clean(phone, 30) ? `Phone: ${clean(phone, 30)}` : '',
    clean(email, 120) ? `Email: ${clean(email, 120)}` : '',
    clean(company, 100) ? `Company: ${clean(company, 100)}` : '',
    clean(service, 80) ? `Service: ${clean(service, 80)}` : '',
    clean(budget, 80) ? `Budget: ${clean(budget, 80)}` : '',
    clean(timeline, 80) ? `Timeline: ${clean(timeline, 80)}` : '',
    clean(subject, 120) ? `Subject: ${clean(subject, 120)}` : '',
    clean(message, 700) ? `Message: ${clean(message, 700)}` : '',
  ].filter(Boolean);

  const lines = [
    'Hi Harsh,',
    leadId
      ? `I just submitted an enquiry on your portfolio (Ref: ${clean(leadId, 40)}).`
      : 'I would like to discuss a project with you.',
    ...(fields.length > 0 ? ['', ...fields] : []),
    '',
    'Looking forward to discussing this with you.',
  ];

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function buildOwnerWhatsAppText(lead) {
  const lines = [
    `New Portfolio Enquiry (${lead.leadId})`,
    `Name: ${lead.fullName}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email}`,
    lead.company ? `Company: ${lead.company}` : '',
    `Service: ${lead.service}`,
    lead.budget ? `Budget: ${lead.budget}` : '',
    lead.timeline ? `Timeline: ${lead.timeline}` : '',
    `Time: ${lead.submissionDate} ${lead.submissionTime}`,
    '',
    `Message: ${lead.message.slice(0, 800)}`,
  ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));

  return lines.join('\n');
}

function sanitizeTemplateParam(value, maxLen = 120) {
  const clean = stripHeaderNewlines(String(value ?? '')).replace(/\s+/g, ' ').trim();
  return (clean || 'Not specified').slice(0, maxLen);
}

// Sends an automatic notification to the owner's WhatsApp via the official Meta Cloud API.
// Uses an approved template when WHATSAPP_TEMPLATE_NAME is configured (works outside the 24h window);
// falls back to a free-form text message otherwise (works only inside an active 24h session).
export async function sendOwnerWhatsAppNotification(lead, config, fetchImpl = fetch) {
  const wa = config.whatsappCloud;
  if (!wa?.enabled) {
    return { sent: false, skipped: true, error: null };
  }

  const endpoint = `https://graph.facebook.com/${encodeURIComponent(wa.apiVersion)}/${encodeURIComponent(wa.phoneNumberId)}/messages`;

  let body;
  if (wa.templateName) {
    if (wa.templateName === 'hello_world') {
      body = {
        messaging_product: 'whatsapp',
        to: wa.recipientNumber,
        type: 'template',
        template: {
          name: wa.templateName,
          language: { code: wa.templateLang || 'en_US' },
        },
      };
    } else {
      body = {
        messaging_product: 'whatsapp',
        to: wa.recipientNumber,
        type: 'template',
        template: {
          name: wa.templateName,
          language: { code: wa.templateLang || 'en_US' },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: sanitizeTemplateParam(lead.leadId, 40) },
                { type: 'text', text: sanitizeTemplateParam(lead.fullName, 80) },
                { type: 'text', text: sanitizeTemplateParam(lead.service, 80) },
                { type: 'text', text: sanitizeTemplateParam(lead.phone, 30) },
                { type: 'text', text: sanitizeTemplateParam(lead.email, 100) },
                { type: 'text', text: sanitizeTemplateParam(lead.message, 400) },
              ],
            },
          ],
        },
      };
    }
  } else {
    body = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: wa.recipientNumber,
      type: 'text',
      text: {
        preview_url: false,
        body: buildOwnerWhatsAppText(lead),
      },
    };
  }

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${wa.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const json = await response.json().catch(() => null);
    if (!response.ok || json?.error) {
      const errMsg = json?.error?.message || `Meta WhatsApp HTTP ${response.status}`;
      return { sent: false, skipped: false, error: errMsg };
    }

    return {
      sent: true,
      skipped: false,
      messageId: json?.messages?.[0]?.id || null,
      error: null,
    };
  } catch (error) {
    return {
      sent: false,
      skipped: false,
      error: error.message || 'Meta WhatsApp network error',
    };
  }
}

// Sends an automatic notification to the owner's WhatsApp via WireWeb's REST API
// (matches the WireWeb dashboard format: Authorization: Bearer, device_id, to, type, text).
export async function sendOwnerWireWebNotification(lead, config, fetchImpl = fetch) {
  const ww = config.wireweb;
  if (!ww?.enabled) {
    return { sent: false, skipped: true, error: null };
  }

  let endpoint;
  try {
    const parsed = new URL(ww.apiUrl);
    if (parsed.protocol !== 'https:') {
      return { sent: false, skipped: false, error: 'WIREWEB_API_URL must use https://' };
    }
    endpoint = parsed.toString();
  } catch {
    return { sent: false, skipped: false, error: 'Invalid WIREWEB_API_URL' };
  }

  const body = {
    device_id: ww.deviceId,
    to: `+${ww.recipientNumber}`,
    type: 'text',
    text: buildOwnerWhatsAppText(lead),
  };

  try {
    const signal =
      typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(10000)
        : undefined;

    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${ww.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      ...(signal ? { signal } : {}),
    });

    const json = await response.json().catch(() => null);
    if (!response.ok || json?.ok === false || json?.success === false || json?.error) {
      const errMsg =
        (typeof json?.error === 'string' ? json.error : json?.error?.message) ||
        json?.message ||
        `WireWeb HTTP ${response.status}`;
      return { sent: false, skipped: false, error: errMsg };
    }

    return {
      sent: true,
      skipped: false,
      messageId: json?.message_id || json?.id || json?.data?.id || null,
      error: null,
    };
  } catch (error) {
    return {
      sent: false,
      skipped: false,
      error: error.cause?.code
        ? `${error.message || 'WireWeb network error'} (${error.cause.code})`
        : error.message || 'WireWeb network error',
    };
  }
}

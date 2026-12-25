import { stripHeaderNewlines } from './validation.js';

export function buildWhatsAppUrl(whatsappNumber, { fullName, leadId, service }) {
  const digits = String(whatsappNumber || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return null;
  }

  const message = [
    'Hi Harsh,',
    `I just submitted an enquiry on your portfolio (Ref: ${leadId}).`,
    `Name: ${fullName}`,
    service ? `Service: ${service}` : '',
    'Looking forward to discussing this with you.',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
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

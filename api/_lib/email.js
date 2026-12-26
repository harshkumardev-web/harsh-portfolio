import { Resend } from 'resend';
import { escapeHtml, stripHeaderNewlines } from './validation.js';

const DEFAULT_SITE_URL = 'https://harsh-portfolio-rho.vercel.app';
const LOGO_PATH = '/images/company/portfolio-logo.webp';

function resolveLogoUrl(options = {}) {
  const rawOrigin = String(options.siteUrl || DEFAULT_SITE_URL).split(',')[0].trim();
  try {
    const parsed = new URL(rawOrigin);
    if (parsed.protocol === 'https:') {
      return `${parsed.origin}${LOGO_PATH}`;
    }
  } catch {
    // Fall through to canonical HTTPS production URL
  }
  return `${DEFAULT_SITE_URL}${LOGO_PATH}`;
}

function cleanValue(value) {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  if (!text) return '';
  if (text.toLowerCase() === 'null' || text.toLowerCase() === 'undefined') return '';
  if (text.toLowerCase() === 'not specified') return '';
  return text;
}

function renderStackedRow(label, rawValue, { isLast = false, href = '', wrapAnywhere = false } = {}) {
  const value = cleanValue(rawValue);
  if (!value) return '';

  const borderStyle = isLast ? 'none' : '1px solid #ede9fe';
  const wrapStyle = wrapAnywhere
    ? 'word-break:normal;overflow-wrap:anywhere;'
    : 'word-break:normal;overflow-wrap:break-word;';
  const safeValue = escapeHtml(value);
  const renderedValue = href
    ? `<a href="${escapeHtml(href)}" style="color:#5b21b6;text-decoration:none;font-weight:500;${wrapStyle}">${safeValue}</a>`
    : `<span style="color:#140e29;font-weight:500;${wrapStyle}">${safeValue}</span>`;

  return `
    <tr>
      <td style="padding:11px 16px;border-bottom:${borderStyle};vertical-align:top;">
        <div style="margin:0 0 3px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:10px;font-weight:700;line-height:1.3;letter-spacing:0.08em;text-transform:uppercase;color:#6d28d9;">
          ${escapeHtml(label)}
        </div>
        <div style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;line-height:1.45;${wrapStyle}">
          ${renderedValue}
        </div>
      </td>
    </tr>
  `;
}

function buildSectionBlock(title, rows) {
  const validRows = rows.filter(Boolean);
  if (validRows.length === 0) return '';

  // Remove bottom divider from the final visible row inside the card
  const lastIndex = validRows.length - 1;
  validRows[lastIndex] = validRows[lastIndex].replace(
    'border-bottom:1px solid #ede9fe;',
    'border-bottom:none;'
  );

  return `
    <tr>
      <td style="padding:16px 20px 0;">
        <div style="margin:0 0 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:#4a4068;">
          ${escapeHtml(title)}
        </div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:separate;border-spacing:0;border:1px solid #e6defb;border-radius:10px;background-color:#ffffff;">
          ${validRows.join('')}
        </table>
      </td>
    </tr>
  `;
}

function buildBrandHeader({ logoUrl, eyebrow, heading, metaLine }) {
  return `
    <tr>
      <td style="padding:20px 22px;background-color:#5b21b6;background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 58%,#7c3aed 100%);border-radius:14px 14px 0 0;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse;">
          <tr>
            <td width="48" valign="middle" style="width:48px;padding-right:12px;vertical-align:middle;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
                <tr>
                  <td style="width:40px;height:40px;background-color:#ffffff;border-radius:10px;padding:4px;text-align:center;vertical-align:middle;">
                    <img src="${escapeHtml(logoUrl)}" alt="Harsh Kumar Logo" width="32" height="32" style="display:block;width:32px;height:32px;border:0;outline:none;text-decoration:none;margin:0 auto;" />
                  </td>
                </tr>
              </table>
            </td>
            <td valign="middle" style="vertical-align:middle;">
              <div style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#ffffff;line-height:1.2;">
                Harsh Kumar
              </div>
              <div style="margin:2px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:10px;font-weight:500;letter-spacing:0.05em;text-transform:uppercase;color:#e9d5ff;line-height:1.2;">
                ${escapeHtml(eyebrow)}
              </div>
            </td>
          </tr>
        </table>
        <h1 style="margin:16px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:20px;font-weight:700;line-height:1.3;color:#ffffff;word-break:normal;overflow-wrap:break-word;">
          ${escapeHtml(heading)}
        </h1>
        ${
          metaLine
            ? `<p style="margin:8px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;line-height:1.45;color:#ede9fe;word-break:normal;overflow-wrap:break-word;">${metaLine}</p>`
            : ''
        }
      </td>
    </tr>
  `;
}

export function buildOwnerEmailHtml(lead = {}, options = {}) {
  const logoUrl = resolveLogoUrl(options);
  const fullName = cleanValue(lead.fullName) || 'Website Visitor';
  const email = cleanValue(lead.email);
  const phone = cleanValue(lead.phone);
  const company = cleanValue(lead.company);
  const service = cleanValue(lead.service);
  const budget = cleanValue(lead.budget);
  const timeline = cleanValue(lead.timeline);
  const subject = cleanValue(lead.subject);
  const message = cleanValue(lead.message);
  const leadId = cleanValue(lead.leadId);
  const submissionDate = cleanValue(lead.submissionDate);
  const submissionTime = cleanValue(lead.submissionTime);

  const metaParts = [];
  if (leadId) metaParts.push(`Ref: <strong style="color:#ffffff;">${escapeHtml(leadId)}</strong>`);
  if (submissionDate && submissionTime) {
    metaParts.push(`${escapeHtml(submissionDate)} at ${escapeHtml(submissionTime)}`);
  } else if (submissionDate || submissionTime) {
    metaParts.push(escapeHtml(submissionDate || submissionTime));
  }

  const clientRows = [
    renderStackedRow('Client Name', fullName),
    email
      ? renderStackedRow('Email Address', email, {
          href: `mailto:${stripHeaderNewlines(email)}`,
          wrapAnywhere: true,
        })
      : '',
    phone
      ? renderStackedRow('Phone Number', phone, {
          href: `tel:${phone.replace(/[^\d+]/g, '')}`,
        })
      : '',
    renderStackedRow('Company Name', company),
  ];

  const projectRows = [
    renderStackedRow('Interested Service', service),
    renderStackedRow('Project Budget', budget),
    renderStackedRow('Project Timeline', timeline),
    renderStackedRow('Subject', subject),
  ];

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1.0" />
    <title>New Client Enquiry Received</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f1fc;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse;background-color:#f4f1fc;">
      <tr>
        <td align="center" style="padding:20px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:560px;border-collapse:separate;border-spacing:0;background-color:#ffffff;border:1px solid #e2d9f8;border-radius:14px;">
            ${buildBrandHeader({
              logoUrl,
              eyebrow: 'Portfolio Enquiry',
              heading: 'New Client Enquiry Received',
              metaLine: metaParts.join(' &nbsp;&bull;&nbsp; '),
            })}
            ${buildSectionBlock('Client Information', clientRows)}
            ${buildSectionBlock('Project Requirements', projectRows)}
            ${
              message
                ? `<tr>
                    <td style="padding:16px 20px 20px;">
                      <div style="margin:0 0 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:#4a4068;">
                        Message
                      </div>
                      <div style="margin:0;padding:14px 16px;background-color:#faf9fe;border:1px solid #e6defb;border-left:3px solid #7c3aed;border-radius:10px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;line-height:1.6;color:#140e29;white-space:pre-wrap;word-break:normal;overflow-wrap:break-word;">${escapeHtml(message)}</div>
                    </td>
                  </tr>`
                : ''
            }
            <tr>
              <td style="padding:14px 20px 16px;background-color:#faf9fe;border-top:1px solid #ede9fe;border-radius:0 0 14px 14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;line-height:1.5;color:#6b6188;">
                <strong style="color:#140e29;">Harsh Kumar</strong> &nbsp;&bull;&nbsp; Frontend / React Developer<br />
                Reply directly to this email to respond to ${escapeHtml(fullName)}.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildClientAckHtml(lead = {}, options = {}) {
  const logoUrl = resolveLogoUrl(options);
  const fullName = cleanValue(lead.fullName) || 'there';
  const service = cleanValue(lead.service) || 'your project';
  const leadId = cleanValue(lead.leadId);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1.0" />
    <title>Thank You for Reaching Out</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f1fc;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse;background-color:#f4f1fc;">
      <tr>
        <td align="center" style="padding:20px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:560px;border-collapse:separate;border-spacing:0;background-color:#ffffff;border:1px solid #e2d9f8;border-radius:14px;">
            ${buildBrandHeader({
              logoUrl,
              eyebrow: 'Enquiry Confirmation',
              heading: `Thank you for reaching out, ${fullName}!`,
              metaLine: leadId ? `Enquiry Reference: <strong style="color:#ffffff;">${escapeHtml(leadId)}</strong>` : '',
            })}
            <tr>
              <td style="padding:20px 22px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;line-height:1.65;color:#4a4068;word-break:normal;overflow-wrap:break-word;">
                <p style="margin:0 0 12px;">I have received your enquiry regarding <strong style="color:#140e29;">${escapeHtml(service)}</strong> and will review the details shortly.</p>
                <p style="margin:0 0 16px;">If you want to share anything urgent or additional references, reply directly to this email${leadId ? ` and quote reference <strong style="color:#6d28d9;">${escapeHtml(leadId)}</strong>` : ''}.</p>
                <p style="margin:0;color:#140e29;line-height:1.5;">
                  <strong>Harsh Kumar</strong><br />
                  <span style="font-size:12px;color:#6b6188;">Frontend / React Developer</span>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 22px;background-color:#faf9fe;border-top:1px solid #ede9fe;border-radius:0 0 14px 14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:11px;line-height:1.4;color:#6b6188;">
                Let&apos;s Connect &amp; Build Something Great!
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendEnquiryEmails(lead, config, resendClient) {
  const client = resendClient || new Resend(config.resend.apiKey);
  const safeName = stripHeaderNewlines(lead.fullName);
  const safeReplyTo = stripHeaderNewlines(lead.email);
  const emailOptions = { siteUrl: config.portfolioOrigin || DEFAULT_SITE_URL };

  const ownerResult = { sent: false, error: null };
  const clientAckResult = { sent: false, error: null };

  const ownerText = [
    `New Client Enquiry Received - ${safeName}`,
    cleanValue(lead.leadId) ? `Ref: ${cleanValue(lead.leadId)}` : '',
    cleanValue(lead.submissionDate)
      ? `Date: ${cleanValue(lead.submissionDate)}${cleanValue(lead.submissionTime) ? ` at ${cleanValue(lead.submissionTime)}` : ''}`
      : '',
    '',
    cleanValue(lead.fullName) ? `Client Name: ${cleanValue(lead.fullName)}` : '',
    cleanValue(lead.email) ? `Email Address: ${cleanValue(lead.email)}` : '',
    cleanValue(lead.phone) ? `Phone Number: ${cleanValue(lead.phone)}` : '',
    cleanValue(lead.company) ? `Company Name: ${cleanValue(lead.company)}` : '',
    cleanValue(lead.service) ? `Interested Service: ${cleanValue(lead.service)}` : '',
    cleanValue(lead.budget) ? `Project Budget: ${cleanValue(lead.budget)}` : '',
    cleanValue(lead.timeline) ? `Project Timeline: ${cleanValue(lead.timeline)}` : '',
    cleanValue(lead.subject) ? `Subject: ${cleanValue(lead.subject)}` : '',
    '',
    'Message:',
    cleanValue(lead.message),
  ]
    .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
    .join('\n');

  try {
    const response = await client.emails.send({
      from: config.resend.fromEmail,
      to: [config.resend.ownerEmail],
      replyTo: safeReplyTo,
      subject: `New Portfolio Enquiry – ${safeName}`,
      html: buildOwnerEmailHtml(lead, emailOptions),
      text: ownerText,
    });

    if (response?.error) {
      throw new Error(response.error.message || 'Resend owner email error');
    }
    ownerResult.sent = true;
  } catch (error) {
    ownerResult.error = error.message || 'Owner email failed';
  }

  // Send client acknowledgement only when owner service succeeded and FROM_EMAIL is configured
  if (ownerResult.sent) {
    try {
      const ackResponse = await client.emails.send({
        from: config.resend.fromEmail,
        to: [safeReplyTo],
        replyTo: config.resend.ownerEmail,
        subject: `Enquiry Received – ${lead.leadId} | Harsh Kumar`,
        html: buildClientAckHtml(lead, emailOptions),
        text: `Thank you for reaching out, ${safeName}. I received your enquiry regarding ${lead.service} (Ref: ${lead.leadId}) and will get back to you soon.\n\nLet's Connect & Build Something Great!\n— Harsh Kumar\nFrontend / React Developer`,
      });

      if (ackResponse?.error) {
        throw new Error(ackResponse.error.message || 'Resend client ack error');
      }
      clientAckResult.sent = true;
    } catch (error) {
      clientAckResult.error = error.message || 'Client acknowledgement failed';
    }
  }

  return { ownerResult, clientAckResult };
}

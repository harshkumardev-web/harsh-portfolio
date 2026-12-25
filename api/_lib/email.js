import { Resend } from 'resend';
import { escapeHtml, stripHeaderNewlines } from './validation.js';

function renderFieldRow(label, value) {
  return `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #ede9fe;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#6d28d9;width:36%;vertical-align:top;">
        ${escapeHtml(label)}
      </td>
      <td style="padding:10px 14px;border-bottom:1px solid #ede9fe;font-size:14px;color:#1a1033;word-break:break-word;">
        ${escapeHtml(value)}
      </td>
    </tr>
  `;
}

export function buildOwnerEmailHtml(lead) {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f5f3ff;font-family:Inter,Segoe UI,Arial,sans-serif;color:#1a1033;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #ddd6fe;">
      <tr>
        <td style="padding:24px 28px;background:linear-gradient(135deg,#6d28d9 0%,#9333ea 100%);color:#ffffff;">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.9;">Portfolio Enquiry</p>
          <h1 style="margin:0;font-size:22px;line-height:1.3;">New Client Enquiry Received</h1>
          <p style="margin:8px 0 0;font-size:13px;opacity:0.92;">Ref: ${escapeHtml(lead.leadId)} &bull; ${escapeHtml(lead.submissionDate)} at ${escapeHtml(lead.submissionTime)}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:22px 24px 10px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:1px solid #ede9fe;border-radius:10px;overflow:hidden;">
            ${renderFieldRow('Client Name', lead.fullName)}
            ${renderFieldRow('Email', lead.email)}
            ${renderFieldRow('Phone', lead.phone)}
            ${renderFieldRow('Company', lead.company || 'Not specified')}
            ${renderFieldRow('Interested Service', lead.service)}
            ${renderFieldRow('Project Budget', lead.budget || 'Not specified')}
            ${renderFieldRow('Project Timeline', lead.timeline || 'Not specified')}
            ${lead.subject ? renderFieldRow('Subject', lead.subject) : ''}
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 24px 24px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#6d28d9;">Message</p>
          <div style="padding:14px 16px;background:#faf8ff;border:1px solid #ddd6fe;border-radius:10px;font-size:14px;line-height:1.65;color:#1a1033;white-space:pre-wrap;">${escapeHtml(lead.message)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background:#faf8ff;border-top:1px solid #ede9fe;font-size:12px;color:#6c5f8c;">
          Reply directly to this email to respond to ${escapeHtml(lead.fullName)}.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildClientAckHtml(lead) {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f5f3ff;font-family:Inter,Segoe UI,Arial,sans-serif;color:#1a1033;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #ddd6fe;">
      <tr>
        <td style="padding:24px 28px;background:linear-gradient(135deg,#6d28d9 0%,#9333ea 100%);color:#ffffff;">
          <h1 style="margin:0;font-size:21px;">Thank you for reaching out, ${escapeHtml(lead.fullName)}!</h1>
          <p style="margin:8px 0 0;font-size:13px;opacity:0.92;">Enquiry Reference: ${escapeHtml(lead.leadId)}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;font-size:14px;line-height:1.7;color:#4a3d6b;">
          <p style="margin:0 0 12px;">I have received your enquiry regarding <strong style="color:#1a1033;">${escapeHtml(lead.service)}</strong> and will review the details shortly.</p>
          <p style="margin:0 0 16px;">If you need to share anything urgent or additional references, you can reply directly to this email and quote reference <strong style="color:#6d28d9;">${escapeHtml(lead.leadId)}</strong>.</p>
          <p style="margin:0;color:#1a1033;"><strong>Harsh Kumar</strong><br />Frontend / React Developer</p>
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

  const ownerResult = { sent: false, error: null };
  const clientAckResult = { sent: false, error: null };

  const ownerText = [
    `New Portfolio Enquiry - ${safeName}`,
    `Ref: ${lead.leadId}`,
    `Date: ${lead.submissionDate} at ${lead.submissionTime}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone}`,
    `Company: ${lead.company || 'Not specified'}`,
    `Service: ${lead.service}`,
    `Budget: ${lead.budget || 'Not specified'}`,
    `Timeline: ${lead.timeline || 'Not specified'}`,
    lead.subject ? `Subject: ${lead.subject}` : '',
    '',
    'Message:',
    lead.message,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const response = await client.emails.send({
      from: config.resend.fromEmail,
      to: [config.resend.ownerEmail],
      replyTo: safeReplyTo,
      subject: `New Portfolio Enquiry – ${safeName}`,
      html: buildOwnerEmailHtml(lead),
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
        html: buildClientAckHtml(lead),
        text: `Thank you for reaching out, ${safeName}. I received your enquiry regarding ${lead.service} (Ref: ${lead.leadId}) and will get back to you soon.\n\nHarsh Kumar\nFrontend / React Developer`,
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

import crypto from 'node:crypto';
import { getConfig } from './_lib/config.js';
import { applyCors } from './_lib/cors.js';
import { sendEnquiryEmails } from './_lib/email.js';
import { saveLeadToSheet, updateEmailStatusInSheet } from './_lib/googleSheets.js';
import { getStoredSubmission, storeSubmissionResult } from './_lib/idempotency.js';
import { logEvent } from './_lib/logger.js';
import { checkRateLimit } from './_lib/rateLimit.js';
import { validateContactPayload } from './_lib/validation.js';
import { buildWhatsAppUrl } from './_lib/whatsapp.js';

const MAX_BODY_BYTES = 24 * 1024;

function formatIstTimestamp(date = new Date()) {
  const submissionDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

  const submissionTime =
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date) + ' IST';

  return { submissionDate, submissionTime };
}

function generateLeadId(submissionId, date = new Date()) {
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, '');
  const hashSource = submissionId || crypto.randomUUID();
  const suffix = crypto
    .createHash('sha256')
    .update(hashSource)
    .digest('hex')
    .slice(0, 6)
    .toUpperCase();
  return `HK-${ymd}-${suffix}`;
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    const approxSize = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
    if (approxSize > MAX_BODY_BYTES) {
      return { tooLarge: true };
    }
    return { body: req.body };
  }

  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      return { tooLarge: true };
    }
    try {
      return { body: JSON.parse(req.body) };
    } catch {
      return { invalidJson: true };
    }
  }

  const chunks = [];
  let total = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      return { tooLarge: true };
    }
    chunks.push(buf);
  }

  if (total === 0) return { invalidJson: true };

  try {
    return { body: JSON.parse(Buffer.concat(chunks).toString('utf8')) };
  } catch {
    return { invalidJson: true };
  }
}

export function createContactHandler(deps = {}) {
  const loadConfig = deps.getConfig || getConfig;
  const runRateLimit = deps.checkRateLimit || checkRateLimit;
  const getCached = deps.getStoredSubmission || getStoredSubmission;
  const setCached = deps.storeSubmissionResult || storeSubmissionResult;
  const saveSheet = deps.saveLeadToSheet || saveLeadToSheet;
  const updateSheetEmail = deps.updateEmailStatusInSheet || updateEmailStatusInSheet;
  const sendEmails = deps.sendEnquiryEmails || sendEnquiryEmails;

  return async function contactHandler(req, res) {
    const config = loadConfig();
    const cors = applyCors(req, res, config);

    if (!cors.allowed) {
      return res.status(403).json({
        ok: false,
        code: 'ORIGIN_NOT_ALLOWED',
        error: 'Requests from this origin are not permitted.',
      });
    }

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST, OPTIONS');
      return res.status(405).json({
        ok: false,
        code: 'METHOD_NOT_ALLOWED',
        error: 'Only POST requests are allowed on this endpoint.',
      });
    }

    const rate = await runRateLimit(req, config);
    res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.resetSeconds));
      return res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Too many requests. Please wait a few minutes before submitting again.',
      });
    }

    const parsed = await readJsonBody(req);
    if (parsed.tooLarge) {
      return res.status(413).json({
        ok: false,
        code: 'PAYLOAD_TOO_LARGE',
        error: 'Request payload is too large.',
      });
    }
    if (parsed.invalidJson) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_JSON',
        error: 'Please send a valid JSON request body.',
      });
    }

    const validation = validateContactPayload(parsed.body);
    if (!validation.ok) {
      if (validation.isBot) {
        logEvent('warn', 'contact_honeypot_triggered', {});
      }
      return res.status(400).json({
        ok: false,
        code: validation.isBot ? 'BOT_REJECTED' : 'VALIDATION_ERROR',
        error: validation.isBot
          ? 'Submission could not be accepted.'
          : 'Please correct the highlighted fields and try again.',
        errors: validation.errors,
      });
    }

    const data = validation.data;
    const headerSubId =
      typeof req.headers?.['x-submission-id'] === 'string'
        ? req.headers['x-submission-id'].trim()
        : '';
    const submissionId = data.submissionId || headerSubId;

    // Duplicate submission protection
    if (submissionId) {
      const cached = await getCached(submissionId, config);
      if (cached) {
        return res.status(cached.httpStatus || 200).json({
          ...cached.payload,
          duplicate: true,
        });
      }
    }

    // Fail honestly if neither Google Sheets nor Resend is configured
    if (!config.sheets.enabled && !config.resend.enabled) {
      logEvent('warn', 'contact_backend_unconfigured', {
        sheetsEnabled: false,
        emailEnabled: false,
      });
      return res.status(503).json({
        ok: false,
        code: 'BACKEND_NOT_CONFIGURED',
        error:
          'The enquiry backend is deployed, but Google Sheets and Resend environment variables are not configured yet. Please complete setup in BACKEND_SETUP.md.',
        integrations: {
          sheets: 'not_configured',
          ownerEmail: 'not_configured',
          clientEmail: 'not_configured',
        },
      });
    }

    const now = new Date();
    const { submissionDate, submissionTime } = formatIstTimestamp(now);
    const leadId = generateLeadId(submissionId, now);

    const lead = {
      ...data,
      leadId,
      submissionDate,
      submissionTime,
      emailStatus: config.resend.enabled ? 'Pending' : 'Skipped - Not Configured',
      source: 'Portfolio Website – Contact Form',
    };

    const integrations = {
      sheets: config.sheets.enabled ? 'pending' : 'not_configured',
      ownerEmail: config.resend.enabled ? 'pending' : 'not_configured',
      clientEmail: config.resend.enabled ? 'pending' : 'not_configured',
    };

    let sheetMeta = null;

    // Step 1: Save lead in Google Sheets first so valid enquiries are never lost
    if (config.sheets.enabled) {
      try {
        sheetMeta = await saveSheet(lead, config);
        integrations.sheets = sheetMeta.duplicate ? 'duplicate_skipped' : 'saved';
      } catch (error) {
        integrations.sheets = 'failed';
        logEvent('error', 'google_sheets_save_failed', {
          leadId,
          reason: error.message,
        });
      }
    }

    // Step 2: Send email notifications via Resend
    if (config.resend.enabled) {
      try {
        const { ownerResult, clientAckResult } = await sendEmails(lead, config);
        integrations.ownerEmail = ownerResult.sent ? 'sent' : 'failed';
        integrations.clientEmail = ownerResult.sent
          ? clientAckResult.sent
            ? 'sent'
            : 'failed'
          : 'skipped';

        if (!ownerResult.sent) {
          logEvent('error', 'resend_owner_email_failed', {
            leadId,
            reason: ownerResult.error,
          });
        } else if (!clientAckResult.sent) {
          logEvent('warn', 'resend_client_ack_failed', {
            leadId,
            reason: clientAckResult.error,
          });
        }
      } catch (error) {
        integrations.ownerEmail = 'failed';
        integrations.clientEmail = 'skipped';
        logEvent('error', 'resend_unexpected_failure', {
          leadId,
          reason: error.message,
        });
      }
    }

    // Step 3: Update Email Notification Status cell in Google Sheets
    if (sheetMeta?.rowNumber && config.sheets.enabled) {
      let emailStatusLabel = 'Skipped - Not Configured';
      if (integrations.ownerEmail === 'sent' && integrations.clientEmail === 'sent') {
        emailStatusLabel = 'Sent (Owner + Client)';
      } else if (integrations.ownerEmail === 'sent') {
        emailStatusLabel = 'Owner Sent (Client Ack Failed)';
      } else if (integrations.ownerEmail === 'failed') {
        emailStatusLabel = 'Failed - Retry Pending';
      }

      try {
        await updateSheetEmail(sheetMeta.rowNumber, emailStatusLabel, config, sheetMeta.token);
      } catch (error) {
        logEvent('warn', 'google_sheets_status_update_failed', {
          leadId,
          reason: error.message,
        });
      }
    }

    const sheetsOk =
      integrations.sheets === 'saved' || integrations.sheets === 'duplicate_skipped';
    const ownerEmailOk = integrations.ownerEmail === 'sent';
    const sheetsFailed = integrations.sheets === 'failed';
    const emailFailed = integrations.ownerEmail === 'failed';

    const whatsappUrl = buildWhatsAppUrl(config.whatsappNumber, {
      fullName: lead.fullName,
      leadId,
      service: lead.service,
    });

    if (!sheetsOk && !ownerEmailOk) {
      return res.status(502).json({
        ok: false,
        code: 'DELIVERY_FAILED',
        error:
          'We could not save or deliver your enquiry right now due to a temporary service issue. Please try again shortly or reach out directly.',
        leadId,
        integrations,
      });
    }

    const isPartial = sheetsFailed || emailFailed || integrations.clientEmail === 'failed';
    const httpStatus = isPartial ? 207 : 201;

    let message = `Thank you, ${lead.fullName}! Your enquiry (${leadId}) has been received.`;
    if (sheetsFailed && ownerEmailOk) {
      message = `Your enquiry (${leadId}) was emailed to Harsh, though saving to the spreadsheet backup encountered an issue (logged for follow-up).`;
    } else if (sheetsOk && emailFailed) {
      message = `Your enquiry (${leadId}) was safely recorded in the lead tracker. Email notification is temporarily pending retry — no need to resubmit.`;
    } else if (sheetsOk && ownerEmailOk && integrations.clientEmail === 'failed') {
      message = `Your enquiry (${leadId}) was saved and sent to Harsh. The acknowledgement copy to your email could not be delivered.`;
    }

    const payload = {
      ok: true,
      partial: isPartial,
      status: isPartial ? 'partial' : 'accepted',
      leadId,
      message,
      integrations,
      whatsappUrl,
    };

    if (submissionId) {
      await setCached(submissionId, { httpStatus, payload }, config);
    }

    logEvent('info', 'contact_enquiry_processed', {
      leadId,
      status: payload.status,
      sheets: integrations.sheets,
      ownerEmail: integrations.ownerEmail,
      clientEmail: integrations.clientEmail,
      rateLimitPersistent: rate.persistent,
    });

    return res.status(httpStatus).json(payload);
  };
}

export default createContactHandler();

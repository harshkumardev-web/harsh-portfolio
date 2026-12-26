import crypto from 'node:crypto';
import { getConfig } from './_lib/config.js';
import { applyCors } from './_lib/cors.js';
import { sendEnquiryEmails } from './_lib/email.js';
import { getStoredSubmission, storeSubmissionResult } from './_lib/idempotency.js';
import { logEvent } from './_lib/logger.js';
import { checkRateLimit } from './_lib/rateLimit.js';
import { validateContactPayload } from './_lib/validation.js';
import {
  buildWhatsAppUrl,
  sendOwnerWhatsAppNotification,
  sendOwnerWireWebNotification,
} from './_lib/whatsapp.js';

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
    if (approxSize > MAX_BODY_BYTES) return { tooLarge: true };
    return { body: req.body };
  }

  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) return { tooLarge: true };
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
    if (total > MAX_BODY_BYTES) return { tooLarge: true };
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
  const sendEmails = deps.sendEnquiryEmails || sendEnquiryEmails;
  const sendWhatsApp = deps.sendOwnerWhatsAppNotification || sendOwnerWhatsAppNotification;
  const sendWireWeb = deps.sendOwnerWireWebNotification || sendOwnerWireWebNotification;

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

    // Fail fast (without burning rate limit) if no notification channel is configured yet
    const waCloudEnabled = Boolean(config.whatsappCloud?.enabled);
    const wirewebEnabled = Boolean(config.wireweb?.enabled);
    const waEnabled = waCloudEnabled || wirewebEnabled;

    if (!config.resend.enabled && !waEnabled) {
      logEvent('warn', 'contact_backend_unconfigured', {
        emailEnabled: false,
        whatsappCloudEnabled: false,
        wirewebEnabled: false,
      });
      return res.status(503).json({
        ok: false,
        code: 'BACKEND_NOT_CONFIGURED',
        error:
          'Notifications are not configured yet. Please add Resend Email and/or WhatsApp (Meta Cloud API or WireWeb) environment variables in Vercel (see BACKEND_SETUP.md).',
        integrations: {
          ownerEmail: 'not_configured',
          clientEmail: 'not_configured',
          ownerWhatsApp: 'not_configured',
        },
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

    if (submissionId) {
      const cached = await getCached(submissionId, config);
      if (cached) {
        return res.status(cached.httpStatus || 200).json({
          ...cached.payload,
          duplicate: true,
        });
      }
    }

    const now = new Date();
    const { submissionDate, submissionTime } = formatIstTimestamp(now);
    const leadId = generateLeadId(submissionId, now);

    const lead = {
      ...data,
      leadId,
      submissionDate,
      submissionTime,
      source: 'Portfolio Website – Contact Form',
    };

    const integrations = {
      ownerEmail: config.resend.enabled ? 'pending' : 'not_configured',
      clientEmail: config.resend.enabled ? 'pending' : 'not_configured',
      ownerWhatsApp: waEnabled ? 'pending' : 'not_configured',
    };

    // Dispatch Email and WhatsApp (Meta Cloud API or WireWeb) independently in parallel
    const tasks = [];

    if (config.resend.enabled) {
      tasks.push(
        sendEmails(lead, config)
          .then(({ ownerResult, clientAckResult }) => {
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
          })
          .catch((error) => {
            integrations.ownerEmail = 'failed';
            integrations.clientEmail = 'skipped';
            logEvent('error', 'resend_unexpected_failure', {
              leadId,
              reason: error.message,
            });
          })
      );
    }

    if (waCloudEnabled) {
      tasks.push(
        sendWhatsApp(lead, config)
          .then((waResult) => {
            integrations.ownerWhatsApp = waResult.sent ? 'sent' : 'failed';
            if (!waResult.sent && !waResult.skipped) {
              logEvent('error', 'whatsapp_cloud_send_failed', {
                leadId,
                reason: waResult.error,
              });
            }
          })
          .catch((error) => {
            integrations.ownerWhatsApp = 'failed';
            logEvent('error', 'whatsapp_cloud_unexpected_failure', {
              leadId,
              reason: error.message,
            });
          })
      );
    } else if (wirewebEnabled) {
      tasks.push(
        sendWireWeb(lead, config)
          .then((waResult) => {
            integrations.ownerWhatsApp = waResult.sent ? 'sent' : 'failed';
            if (!waResult.sent && !waResult.skipped) {
              logEvent('error', 'wireweb_whatsapp_send_failed', {
                leadId,
                reason: waResult.error,
              });
            }
          })
          .catch((error) => {
            integrations.ownerWhatsApp = 'failed';
            logEvent('error', 'wireweb_whatsapp_unexpected_failure', {
              leadId,
              reason: error.message,
            });
          })
      );
    }

    await Promise.allSettled(tasks);

    const emailOk = integrations.ownerEmail === 'sent';
    const waOk = integrations.ownerWhatsApp === 'sent';
    const emailFailed = integrations.ownerEmail === 'failed';
    const waFailed = integrations.ownerWhatsApp === 'failed';
    const clientAckFailed = integrations.clientEmail === 'failed';

    const whatsappUrl = buildWhatsAppUrl(config.whatsappNumber, lead);

    if (!emailOk && !waOk) {
      return res.status(502).json({
        ok: false,
        code: 'DELIVERY_FAILED',
        error:
          'We could not deliver your enquiry right now due to a notification service error. Please try again shortly or reach out directly via Phone / Email.',
        leadId,
        integrations,
        whatsappUrl,
      });
    }

    const isPartial = emailFailed || waFailed || clientAckFailed;
    const httpStatus = isPartial ? 207 : 201;

    let message = `Thank you, ${lead.fullName}! Your enquiry (${leadId}) has been delivered.`;
    if (emailOk && waFailed) {
      message = `Your enquiry (${leadId}) was emailed to Harsh, though the automatic WhatsApp alert could not be delivered right now.`;
    } else if (waOk && emailFailed) {
      message = `Your enquiry (${leadId}) triggered a WhatsApp alert to Harsh, though the email notification failed.`;
    } else if (emailOk && clientAckFailed) {
      message = `Your enquiry (${leadId}) was sent to Harsh, though the confirmation copy to your email could not be delivered.`;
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
      ownerEmail: integrations.ownerEmail,
      clientEmail: integrations.clientEmail,
      ownerWhatsApp: integrations.ownerWhatsApp,
      rateLimitPersistent: rate.persistent,
    });

    return res.status(httpStatus).json(payload);
  };
}

export default createContactHandler();

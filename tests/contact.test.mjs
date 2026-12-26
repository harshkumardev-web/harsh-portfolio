import assert from 'node:assert/strict';
import test from 'node:test';
import { createContactHandler } from '../api/contact.js';
import { getConfig } from '../api/_lib/config.js';
import { buildClientAckHtml, buildOwnerEmailHtml } from '../api/_lib/email.js';
import {
  escapeHtml,
  stripHeaderNewlines,
  validateContactPayload,
} from '../api/_lib/validation.js';
import {
  buildWhatsAppUrl,
  sendOwnerWhatsAppNotification,
  sendOwnerWireWebNotification,
} from '../api/_lib/whatsapp.js';

function createMockRes() {
  const headers = {};
  return {
    statusCode: 200,
    headers,
    body: undefined,
    setHeader(name, value) {
      headers[name.toLowerCase()] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    end() {
      return this;
    },
  };
}

function createMockReq({ method = 'POST', headers = {}, body = {} } = {}) {
  return {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body,
    socket: { remoteAddress: '127.0.0.1' },
  };
}

const VALID_PAYLOAD = {
  fullName: 'Riya Sharma',
  email: 'riya@example.com',
  phone: '+91 98765 43210',
  company: 'Studio Glow',
  service: 'E-commerce Website',
  budget: '₹25,000 – ₹50,000',
  timeline: '2–4 weeks',
  subject: 'Candle Store Redesign',
  message: 'Looking to build a fast responsive React e-commerce storefront with custom product filters.',
  website: '',
  submissionId: 'test-sub-12345678',
};

const FULL_CONFIG = {
  isProduction: true,
  portfolioOrigin: 'https://harsh-portfolio-rho.vercel.app',
  whatsappNumber: '919410687559',
  resend: {
    apiKey: 'mock-key',
    ownerEmail: 'owner@example.com',
    fromEmail: 'Portfolio <noreply@example.com>',
    enabled: true,
  },
  whatsappCloud: {
    accessToken: 'mock-meta-token',
    phoneNumberId: '123456789012345',
    recipientNumber: '919410687559',
    templateName: 'portfolio_new_enquiry',
    templateLang: 'en_US',
    apiVersion: 'v21.0',
    enabled: true,
  },
  upstash: { url: '', token: '', enabled: false },
};

test('validation rejects empty required fields', () => {
  const result = validateContactPayload({});
  assert.equal(result.ok, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.service);
  assert.ok(result.errors.message);
});

test('validation rejects invalid email, phone, and unknown service', () => {
  const result = validateContactPayload({
    ...VALID_PAYLOAD,
    email: 'not-an-email',
    phone: 'abc123',
    service: 'Crypto Mining',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.service);
});

test('security helpers neutralize HTML and header newlines', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  assert.equal(stripHeaderNewlines('Name\r\nBcc:evil@x.com'), 'Name  Bcc:evil@x.com');
});

test('email HTML templates safely escape user XSS payloads', () => {
  const lead = {
    ...VALID_PAYLOAD,
    fullName: '<img src=x onerror=alert(1)>',
    message: '<script>steal()</script>',
    leadId: 'HK-20261226-TEST01',
    submissionDate: '2026-12-26',
    submissionTime: '01:25 AM IST',
  };
  const ownerHtml = buildOwnerEmailHtml(lead, { siteUrl: 'https://harsh-portfolio-rho.vercel.app' });
  assert.equal(ownerHtml.includes('<script>'), false);
  assert.equal(ownerHtml.includes('&lt;script&gt;steal()&lt;/script&gt;'), true);
  assert.equal(buildClientAckHtml(lead).includes('<img src=x'), false);
  assert.ok(ownerHtml.includes('https://harsh-portfolio-rho.vercel.app/images/company/portfolio-logo.webp'));
  assert.ok(ownerHtml.includes('New Client Enquiry Received'));
  assert.ok(ownerHtml.includes('word-break:normal;'));
});

test('email HTML template hides empty/null/undefined optional fields and handles long multiline values', () => {
  const minimalLead = {
    fullName: 'Aarav Verma',
    email: 'very.long.email.address.for.testing@subdomain-example.co.in',
    phone: '+91 98765 43210 0099',
    company: '   ',
    service: 'ERP / CRM / IMS Interface Development',
    budget: null,
    timeline: undefined,
    subject: 'Not specified',
    message: 'Line 1 with & special <chars>\nLine 2 with "quotes" and details.',
    leadId: 'HK-20261227-EDGE01',
    submissionDate: '2026-12-27',
    submissionTime: '12:40 AM IST',
  };
  const html = buildOwnerEmailHtml(minimalLead);
  assert.equal(html.includes('Company Name'), false);
  assert.equal(html.includes('Project Budget'), false);
  assert.equal(html.includes('Project Timeline'), false);
  assert.equal(html.includes('>Subject<'), false);
  assert.equal(html.includes('undefined'), false);
  assert.equal(html.includes('null'), false);
  assert.equal(html.includes('Not specified'), false);
  assert.ok(html.includes('very.long.email.address.for.testing@subdomain-example.co.in'));
  assert.ok(html.includes('ERP / CRM / IMS Interface Development'));
  assert.ok(html.includes('&amp; special &lt;chars&gt;'));
  assert.ok(html.includes('&quot;quotes&quot;'));
});

test('WhatsApp Click-to-Chat URL builder uses env number only and includes filled fields', () => {
  assert.equal(buildWhatsAppUrl('', { fullName: 'Riya', leadId: 'HK-1', service: 'Website Development' }), null);
  const url = buildWhatsAppUrl('919876543210', VALID_PAYLOAD);
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(url.startsWith('https://wa.me/919876543210?text='));
  assert.ok(decoded.includes('Name: Riya Sharma'));
  assert.ok(decoded.includes('Phone: +91 98765 43210'));
  assert.ok(decoded.includes('Email: riya@example.com'));
  assert.ok(decoded.includes('Company: Studio Glow'));
  assert.ok(decoded.includes('Service: E-commerce Website'));
  assert.ok(decoded.includes('Budget: ₹25,000 – ₹50,000'));
  assert.ok(decoded.includes('Timeline: 2–4 weeks'));
  assert.ok(decoded.includes('Subject: Candle Store Redesign'));
  assert.ok(decoded.includes('Message: Looking to build a fast responsive React e-commerce storefront'));

  const partialUrl = buildWhatsAppUrl('919876543210', {
    fullName: 'Riya Sharma',
    service: 'Business Website',
    leadId: 'HK-123',
  });
  const partialDecoded = decodeURIComponent(partialUrl.split('?text=')[1]);
  assert.ok(partialDecoded.includes('Name: Riya Sharma\nService: Business Website'));
});

test('Meta WhatsApp Cloud API sends approved template and handles API errors', async () => {
  let capturedUrl = '';
  let capturedBody = null;

  const okResult = await sendOwnerWhatsAppNotification(
    { ...VALID_PAYLOAD, leadId: 'HK-1', submissionDate: '2026-12-26', submissionTime: '01:25 AM IST' },
    FULL_CONFIG,
    async (url, opts) => {
      capturedUrl = url;
      capturedBody = JSON.parse(opts.body);
      return {
        ok: true,
        async json() {
          return { messages: [{ id: 'wamid.test123' }] };
        },
      };
    }
  );

  assert.equal(okResult.sent, true);
  assert.equal(okResult.messageId, 'wamid.test123');
  assert.equal(capturedUrl, 'https://graph.facebook.com/v21.0/123456789012345/messages');
  assert.equal(capturedBody.type, 'template');
  assert.equal(capturedBody.template.name, 'portfolio_new_enquiry');
  assert.equal(capturedBody.template.components[0].parameters.length, 6);

  const errResult = await sendOwnerWhatsAppNotification(
    { ...VALID_PAYLOAD, leadId: 'HK-2', submissionDate: '2026-12-26', submissionTime: '01:25 AM IST' },
    { ...FULL_CONFIG, whatsappCloud: { ...FULL_CONFIG.whatsappCloud, templateName: '' } },
    async () => ({
      ok: false,
      status: 401,
      async json() {
        return { error: { message: 'Invalid OAuth access token' } };
      },
    })
  );

  assert.equal(errResult.sent, false);
  assert.equal(errResult.error, 'Invalid OAuth access token');
});

test('POST /api/contact succeeds with Resend + Meta WhatsApp Cloud API (201)', async () => {
  let emails = 0;
  let waSent = 0;

  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 9, resetSeconds: 600, persistent: false }),
    getStoredSubmission: async () => null,
    storeSubmissionResult: async () => {},
    sendEnquiryEmails: async () => {
      emails += 1;
      return { ownerResult: { sent: true, error: null }, clientAckResult: { sent: true, error: null } };
    },
    sendOwnerWhatsAppNotification: async () => {
      waSent += 1;
      return { sent: true, skipped: false, messageId: 'wamid.1', error: null };
    },
  });

  const res = createMockRes();
  await handler(
    createMockReq({ headers: { origin: 'https://harsh-portfolio-rho.vercel.app' }, body: VALID_PAYLOAD }),
    res
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.partial, false);
  assert.equal(res.body.integrations.ownerEmail, 'sent');
  assert.equal(res.body.integrations.clientEmail, 'sent');
  assert.equal(res.body.integrations.ownerWhatsApp, 'sent');
  assert.equal(emails, 1);
  assert.equal(waSent, 1);
});

test('honeypot spam submission is rejected without calling integrations', async () => {
  let called = false;
  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 9, resetSeconds: 600, persistent: false }),
    sendEnquiryEmails: async () => { called = true; },
    sendOwnerWhatsAppNotification: async () => { called = true; },
  });

  const res = createMockRes();
  await handler(createMockReq({ body: { ...VALID_PAYLOAD, website: 'https://spam.example' } }), res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, 'BOT_REJECTED');
  assert.equal(called, false);
});

test('duplicate submissionId returns cached response without re-sending', async () => {
  const cache = new Map();
  let calls = 0;

  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 9, resetSeconds: 600, persistent: false }),
    getStoredSubmission: async (id) => cache.get(id) || null,
    storeSubmissionResult: async (id, val) => { cache.set(id, val); },
    sendEnquiryEmails: async () => {
      calls += 1;
      return { ownerResult: { sent: true, error: null }, clientAckResult: { sent: true, error: null } };
    },
    sendOwnerWhatsAppNotification: async () => ({ sent: true, skipped: false, error: null }),
  });

  const first = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), first);
  const second = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), second);

  assert.equal(second.statusCode, 201);
  assert.equal(second.body.duplicate, true);
  assert.equal(calls, 1);
});

test('unconfigured backend returns 503 without consuming rate limit', async () => {
  let rateCalled = false;
  const handler = createContactHandler({
    getConfig: () => ({
      ...FULL_CONFIG,
      resend: { apiKey: '', ownerEmail: '', fromEmail: '', enabled: false },
      whatsappCloud: { ...FULL_CONFIG.whatsappCloud, enabled: false },
    }),
    checkRateLimit: async () => {
      rateCalled = true;
      return { allowed: true, remaining: 9, resetSeconds: 600, persistent: false };
    },
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.code, 'BACKEND_NOT_CONFIGURED');
  assert.equal(rateCalled, false);
});

test('rate limiter returns 429 with Retry-After header', async () => {
  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: false, remaining: 0, resetSeconds: 300, persistent: true }),
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.code, 'RATE_LIMITED');
  assert.equal(res.headers['retry-after'], '300');
});

test('disallowed origin returns 403 and GET returns 405', async () => {
  const handler = createContactHandler({ getConfig: () => FULL_CONFIG });

  const corsRes = createMockRes();
  await handler(createMockReq({ headers: { origin: 'https://evil.example' }, body: VALID_PAYLOAD }), corsRes);
  assert.equal(corsRes.statusCode, 403);

  const getRes = createMockRes();
  await handler(createMockReq({ method: 'GET' }), getRes);
  assert.equal(getRes.statusCode, 405);
  assert.equal(getRes.headers.allow, 'POST, OPTIONS');
});

test('partial failure (email ok, WhatsApp failed) returns 207 honestly', async () => {
  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 9, resetSeconds: 600, persistent: false }),
    getStoredSubmission: async () => null,
    storeSubmissionResult: async () => {},
    sendEnquiryEmails: async () => ({
      ownerResult: { sent: true, error: null },
      clientAckResult: { sent: true, error: null },
    }),
    sendOwnerWhatsAppNotification: async () => ({ sent: false, skipped: false, error: 'Token expired' }),
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 207);
  assert.equal(res.body.partial, true);
  assert.equal(res.body.integrations.ownerEmail, 'sent');
  assert.equal(res.body.integrations.ownerWhatsApp, 'failed');
});

test('total failure (email failed + WhatsApp failed) returns 502', async () => {
  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 9, resetSeconds: 600, persistent: false }),
    getStoredSubmission: async () => null,
    sendEnquiryEmails: async () => ({
      ownerResult: { sent: false, error: 'Resend down' },
      clientAckResult: { sent: false, error: null },
    }),
    sendOwnerWhatsAppNotification: async () => ({ sent: false, skipped: false, error: 'Meta down' }),
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 502);
  assert.equal(res.body.code, 'DELIVERY_FAILED');
});

test('config enables Meta WhatsApp Cloud API when required vars are set', () => {
  const prevToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const prevId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const prevRec = process.env.WHATSAPP_RECIPIENT_NUMBER;

  try {
    process.env.WHATSAPP_ACCESS_TOKEN = 'test-token';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '987654321';
    process.env.WHATSAPP_RECIPIENT_NUMBER = '+91 94106 87559';

    const cfg = getConfig();
    assert.equal(cfg.whatsappCloud.enabled, true);
    assert.equal(cfg.whatsappCloud.recipientNumber, '919410687559');
  } finally {
    if (prevToken === undefined) delete process.env.WHATSAPP_ACCESS_TOKEN;
    else process.env.WHATSAPP_ACCESS_TOKEN = prevToken;
    if (prevId === undefined) delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    else process.env.WHATSAPP_PHONE_NUMBER_ID = prevId;
    if (prevRec === undefined) delete process.env.WHATSAPP_RECIPIENT_NUMBER;
    else process.env.WHATSAPP_RECIPIENT_NUMBER = prevRec;
  }
});

test('WireWeb WhatsApp Web API sends Bearer + device_id + text and handles errors', async () => {
  const wwConfig = {
    ...FULL_CONFIG,
    whatsappCloud: { ...FULL_CONFIG.whatsappCloud, enabled: false },
    wireweb: {
      apiKey: 'ww_test_key',
      deviceId: 'dev_bcebd8bdf040',
      apiUrl: 'https://app.wireweb.co.in/api/v1/messages/send',
      recipientNumber: '919410687559',
      enabled: true,
    },
  };

  let capturedUrl = '';
  let capturedHeaders = null;
  let capturedBody = null;

  const okResult = await sendOwnerWireWebNotification(
    { ...VALID_PAYLOAD, leadId: 'HK-WW-1', submissionDate: '2026-12-26', submissionTime: '12:10 PM IST' },
    wwConfig,
    async (url, opts) => {
      capturedUrl = url;
      capturedHeaders = opts.headers;
      capturedBody = JSON.parse(opts.body);
      return {
        ok: true,
        async json() {
          return { ok: true, message_id: 'ww_msg_123' };
        },
      };
    }
  );

  assert.equal(okResult.sent, true);
  assert.equal(okResult.messageId, 'ww_msg_123');
  assert.equal(capturedUrl, 'https://app.wireweb.co.in/api/v1/messages/send');
  assert.equal(capturedHeaders.Authorization, 'Bearer ww_test_key');
  assert.equal(capturedBody.device_id, 'dev_bcebd8bdf040');
  assert.equal(capturedBody.to, '+919410687559');
  assert.equal(capturedBody.type, 'text');
  assert.ok(capturedBody.text.includes('HK-WW-1'));
  assert.ok(capturedBody.text.includes('Riya Sharma'));

  const insecureResult = await sendOwnerWireWebNotification(
    { ...VALID_PAYLOAD, leadId: 'HK-WW-2', submissionDate: '2026-12-26', submissionTime: '12:10 PM IST' },
    { ...wwConfig, wireweb: { ...wwConfig.wireweb, apiUrl: 'http://app.wireweb.co.in/api/v1/messages/send' } },
    async () => { throw new Error('Should not fetch insecure HTTP'); }
  );
  assert.equal(insecureResult.sent, false);
  assert.ok(insecureResult.error.includes('https://'));

  const errResult = await sendOwnerWireWebNotification(
    { ...VALID_PAYLOAD, leadId: 'HK-WW-3', submissionDate: '2026-12-26', submissionTime: '12:10 PM IST' },
    wwConfig,
    async () => ({
      ok: false,
      status: 401,
      async json() {
        return { error: 'Invalid API key' };
      },
    })
  );
  assert.equal(errResult.sent, false);
  assert.equal(errResult.error, 'Invalid API key');
});

test('POST /api/contact uses WireWeb when Meta Cloud API is disabled', async () => {
  let wirewebCalls = 0;
  const handler = createContactHandler({
    getConfig: () => ({
      ...FULL_CONFIG,
      whatsappCloud: { ...FULL_CONFIG.whatsappCloud, enabled: false },
      wireweb: {
        apiKey: 'ww_test_key',
        deviceId: 'dev_bcebd8bdf040',
        apiUrl: 'https://app.wireweb.co.in/api/v1/messages/send',
        recipientNumber: '919410687559',
        enabled: true,
      },
    }),
    checkRateLimit: async () => ({ allowed: true, remaining: 9, resetSeconds: 600, persistent: false }),
    getStoredSubmission: async () => null,
    storeSubmissionResult: async () => {},
    sendEnquiryEmails: async () => ({
      ownerResult: { sent: true, error: null },
      clientAckResult: { sent: true, error: null },
    }),
    sendOwnerWireWebNotification: async () => {
      wirewebCalls += 1;
      return { sent: true, skipped: false, messageId: 'ww_msg_99', error: null };
    },
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.integrations.ownerWhatsApp, 'sent');
  assert.equal(wirewebCalls, 1);
});

test('POST /api/contact returns 207 partial when WireWeb fails', async () => {
  const handler = createContactHandler({
    getConfig: () => ({
      ...FULL_CONFIG,
      whatsappCloud: { ...FULL_CONFIG.whatsappCloud, enabled: false },
      wireweb: {
        apiKey: 'ww_test_key',
        deviceId: 'dev_bcebd8bdf040',
        apiUrl: 'https://app.wireweb.co.in/api/v1/messages/send',
        recipientNumber: '919410687559',
        enabled: true,
      },
    }),
    checkRateLimit: async () => ({ allowed: true, remaining: 9, resetSeconds: 600, persistent: false }),
    getStoredSubmission: async () => null,
    storeSubmissionResult: async () => {},
    sendEnquiryEmails: async () => ({
      ownerResult: { sent: true, error: null },
      clientAckResult: { sent: true, error: null },
    }),
    sendOwnerWireWebNotification: async () => ({
      sent: false,
      skipped: false,
      error: 'Device disconnected',
    }),
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 207);
  assert.equal(res.body.partial, true);
  assert.equal(res.body.integrations.ownerWhatsApp, 'failed');
});

test('config enables WireWeb when required vars are set', () => {
  const prevKey = process.env.WIREWEB_API_KEY;
  const prevDev = process.env.WIREWEB_DEVICE_ID;
  const prevRec = process.env.WHATSAPP_RECIPIENT_NUMBER;
  const prevNum = process.env.WHATSAPP_NUMBER;

  try {
    process.env.WIREWEB_API_KEY = 'ww_test_key';
    process.env.WIREWEB_DEVICE_ID = 'dev_bcebd8bdf040';
    delete process.env.WHATSAPP_RECIPIENT_NUMBER;
    process.env.WHATSAPP_NUMBER = '919410687559';

    const cfg = getConfig();
    assert.equal(cfg.wireweb.enabled, true);
    assert.equal(cfg.wireweb.deviceId, 'dev_bcebd8bdf040');
    assert.equal(cfg.wireweb.recipientNumber, '919410687559');
    assert.equal(cfg.wireweb.apiUrl, 'https://app.wireweb.co.in/api/v1/messages/send');
  } finally {
    if (prevKey === undefined) delete process.env.WIREWEB_API_KEY;
    else process.env.WIREWEB_API_KEY = prevKey;
    if (prevDev === undefined) delete process.env.WIREWEB_DEVICE_ID;
    else process.env.WIREWEB_DEVICE_ID = prevDev;
    if (prevRec === undefined) delete process.env.WHATSAPP_RECIPIENT_NUMBER;
    else process.env.WHATSAPP_RECIPIENT_NUMBER = prevRec;
    if (prevNum === undefined) delete process.env.WHATSAPP_NUMBER;
    else process.env.WHATSAPP_NUMBER = prevNum;
  }
});

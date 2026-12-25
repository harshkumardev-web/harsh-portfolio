import assert from 'node:assert/strict';
import test from 'node:test';
import { createContactHandler } from '../api/contact.js';
import { getConfig } from '../api/_lib/config.js';
import { buildClientAckHtml, buildOwnerEmailHtml } from '../api/_lib/email.js';
import {
  escapeHtml,
  neutralizeFormula,
  stripHeaderNewlines,
  validateContactPayload,
} from '../api/_lib/validation.js';
import { buildWhatsAppUrl } from '../api/_lib/whatsapp.js';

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
  portfolioOrigin: 'https://harshkumar.vercel.app',
  whatsappNumber: '919410687559',
  resend: {
    apiKey: 'mock-key',
    ownerEmail: 'owner@example.com',
    fromEmail: 'Portfolio <noreply@example.com>',
    enabled: true,
  },
  sheets: {
    serviceAccountEmail: 'sa@example.iam.gserviceaccount.com',
    privateKey: 'mock-pem',
    sheetId: 'mock-sheet-id',
    tabName: 'Portfolio Client Enquiries',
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

test('security helpers neutralize HTML, header newlines, and spreadsheet formulas', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  assert.equal(stripHeaderNewlines('Name\r\nBcc:evil@x.com'), 'Name  Bcc:evil@x.com');
  assert.equal(neutralizeFormula('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(neutralizeFormula('+cmd|"/c calc"'), "'+cmd|\"/c calc\"");
  assert.equal(neutralizeFormula('@HYPERLINK("http://x")'), "'@HYPERLINK(\"http://x\")");
  assert.equal(neutralizeFormula('Normal text'), 'Normal text');
});

test('email HTML templates safely escape user XSS payloads', () => {
  const lead = {
    ...VALID_PAYLOAD,
    fullName: '<img src=x onerror=alert(1)>',
    message: '<script>steal()</script>',
    leadId: 'HK-20261225-TEST01',
    submissionDate: '2026-12-25',
    submissionTime: '11:55 PM IST',
  };
  const ownerHtml = buildOwnerEmailHtml(lead);
  const clientHtml = buildClientAckHtml(lead);
  assert.equal(ownerHtml.includes('<script>'), false);
  assert.equal(ownerHtml.includes('<img src=x'), false);
  assert.equal(ownerHtml.includes('&lt;script&gt;steal()&lt;/script&gt;'), true);
  assert.equal(clientHtml.includes('<img src=x'), false);
});

test('WhatsApp URL builder uses env number only and encodes message', () => {
  assert.equal(buildWhatsAppUrl('', { fullName: 'Riya', leadId: 'HK-1', service: 'Website Development' }), null);
  assert.equal(buildWhatsAppUrl('1234', { fullName: 'Riya', leadId: 'HK-1', service: 'Website Development' }), null);
  const url = buildWhatsAppUrl('919876543210', {
    fullName: 'Riya Sharma',
    leadId: 'HK-20261225-ABCDEF',
    service: 'Business Website',
  });
  assert.ok(url.startsWith('https://wa.me/919876543210?text='));
  assert.ok(url.includes('HK-20261225-ABCDEF'));
  assert.ok(url.includes(encodeURIComponent('Riya Sharma')));
});

test('POST /api/contact succeeds with mocked Sheets + Resend + WhatsApp URL', async () => {
  let sheetsSaves = 0;
  let statusUpdates = [];
  let emailsSent = 0;

  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 4, resetSeconds: 900, persistent: false }),
    getStoredSubmission: async () => null,
    storeSubmissionResult: async () => {},
    saveLeadToSheet: async () => {
      sheetsSaves += 1;
      return { saved: true, duplicate: false, rowNumber: 2, token: 'mock' };
    },
    updateEmailStatusInSheet: async (row, status) => {
      statusUpdates.push({ row, status });
      return true;
    },
    sendEnquiryEmails: async () => {
      emailsSent += 1;
      return { ownerResult: { sent: true, error: null }, clientAckResult: { sent: true, error: null } };
    },
  });

  const req = createMockReq({ headers: { origin: 'https://harshkumar.vercel.app' }, body: VALID_PAYLOAD });
  const res = createMockRes();
  await handler(req, res);

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.partial, false);
  assert.equal(res.body.integrations.sheets, 'saved');
  assert.equal(res.body.integrations.ownerEmail, 'sent');
  assert.equal(res.body.integrations.clientEmail, 'sent');
  assert.ok(res.body.leadId.startsWith('HK-'));
  assert.ok(res.body.whatsappUrl.startsWith('https://wa.me/919410687559?text='));
  assert.equal(sheetsSaves, 1);
  assert.equal(emailsSent, 1);
  assert.deepEqual(statusUpdates, [{ row: 2, status: 'Sent (Owner + Client)' }]);
});

test('honeypot spam submission is rejected without calling integrations', async () => {
  let called = false;
  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 4, resetSeconds: 900, persistent: false }),
    saveLeadToSheet: async () => { called = true; },
    sendEnquiryEmails: async () => { called = true; },
  });

  const res = createMockRes();
  await handler(createMockReq({ body: { ...VALID_PAYLOAD, website: 'https://spam.example' } }), res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, 'BOT_REJECTED');
  assert.equal(called, false);
});

test('duplicate submissionId returns cached response without re-saving or re-emailing', async () => {
  const cache = new Map();
  let calls = 0;

  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 4, resetSeconds: 900, persistent: false }),
    getStoredSubmission: async (id) => cache.get(id) || null,
    storeSubmissionResult: async (id, val) => { cache.set(id, val); },
    saveLeadToSheet: async () => {
      calls += 1;
      return { saved: true, duplicate: false, rowNumber: 3, token: 'mock' };
    },
    updateEmailStatusInSheet: async () => true,
    sendEnquiryEmails: async () => ({
      ownerResult: { sent: true, error: null },
      clientAckResult: { sent: true, error: null },
    }),
  });

  const firstRes = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), firstRes);
  assert.equal(firstRes.statusCode, 201);

  const secondRes = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), secondRes);
  assert.equal(secondRes.statusCode, 201);
  assert.equal(secondRes.body.duplicate, true);
  assert.equal(calls, 1);
});

test('rate limiter returns 429 with Retry-After header', async () => {
  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: false, remaining: 0, resetSeconds: 600, persistent: true }),
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.code, 'RATE_LIMITED');
  assert.equal(res.headers['retry-after'], '600');
});

test('disallowed origin is rejected with 403 and GET returns 405', async () => {
  const handler = createContactHandler({ getConfig: () => FULL_CONFIG });

  const corsRes = createMockRes();
  await handler(createMockReq({ headers: { origin: 'https://evil.example' }, body: VALID_PAYLOAD }), corsRes);
  assert.equal(corsRes.statusCode, 403);
  assert.equal(corsRes.body.code, 'ORIGIN_NOT_ALLOWED');

  const getRes = createMockRes();
  await handler(createMockReq({ method: 'GET' }), getRes);
  assert.equal(getRes.statusCode, 405);
  assert.equal(getRes.headers.allow, 'POST, OPTIONS');
});

test('unconfigured backend returns 503 instead of fake success', async () => {
  const handler = createContactHandler({
    getConfig: () => ({
      ...FULL_CONFIG,
      resend: { apiKey: '', ownerEmail: '', fromEmail: '', enabled: false },
      sheets: { serviceAccountEmail: '', privateKey: '', sheetId: '', tabName: 'Portfolio Client Enquiries', enabled: false },
    }),
    checkRateLimit: async () => ({ allowed: true, remaining: 4, resetSeconds: 900, persistent: false }),
    getStoredSubmission: async () => null,
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.code, 'BACKEND_NOT_CONFIGURED');
});

test('partial failure (Sheets ok, email failed) returns 207 and marks sheet row retry pending', async () => {
  const statusUpdates = [];
  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 4, resetSeconds: 900, persistent: false }),
    getStoredSubmission: async () => null,
    storeSubmissionResult: async () => {},
    saveLeadToSheet: async () => ({ saved: true, duplicate: false, rowNumber: 5, token: 'mock' }),
    updateEmailStatusInSheet: async (row, status) => { statusUpdates.push({ row, status }); },
    sendEnquiryEmails: async () => ({
      ownerResult: { sent: false, error: 'Resend 500' },
      clientAckResult: { sent: false, error: null },
    }),
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 207);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.partial, true);
  assert.equal(res.body.integrations.sheets, 'saved');
  assert.equal(res.body.integrations.ownerEmail, 'failed');
  assert.deepEqual(statusUpdates, [{ row: 5, status: 'Failed - Retry Pending' }]);
});

test('partial failure (Sheets failed, email ok) returns 207 honestly', async () => {
  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 4, resetSeconds: 900, persistent: false }),
    getStoredSubmission: async () => null,
    storeSubmissionResult: async () => {},
    saveLeadToSheet: async () => { throw new Error('Sheets quota exceeded'); },
    sendEnquiryEmails: async () => ({
      ownerResult: { sent: true, error: null },
      clientAckResult: { sent: true, error: null },
    }),
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 207);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.partial, true);
  assert.equal(res.body.integrations.sheets, 'failed');
  assert.equal(res.body.integrations.ownerEmail, 'sent');
});

test('total failure (Sheets failed + email failed) returns 502', async () => {
  const handler = createContactHandler({
    getConfig: () => FULL_CONFIG,
    checkRateLimit: async () => ({ allowed: true, remaining: 4, resetSeconds: 900, persistent: false }),
    getStoredSubmission: async () => null,
    saveLeadToSheet: async () => { throw new Error('Sheets down'); },
    sendEnquiryEmails: async () => ({
      ownerResult: { sent: false, error: 'Resend down' },
      clientAckResult: { sent: false, error: null },
    }),
  });

  const res = createMockRes();
  await handler(createMockReq({ body: VALID_PAYLOAD }), res);
  assert.equal(res.statusCode, 502);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.code, 'DELIVERY_FAILED');
});

test('config normalizes quoted private keys and full Google Sheet URLs', () => {
  const prevKey = process.env.GOOGLE_PRIVATE_KEY;
  const prevId = process.env.GOOGLE_SHEET_ID;
  const prevEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;

  try {
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = 'sa@proj.iam.gserviceaccount.com';
    process.env.GOOGLE_PRIVATE_KEY = '"-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----\\n"';
    process.env.GOOGLE_SHEET_ID = 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=0';

    const cfg = getConfig();
    assert.equal(cfg.sheets.sheetId, '1AbCdEfGhIjKlMnOpQrStUvWxYz');
    assert.equal(cfg.sheets.privateKey, '-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----\n');
    assert.equal(cfg.sheets.enabled, true);
  } finally {
    if (prevKey === undefined) delete process.env.GOOGLE_PRIVATE_KEY;
    else process.env.GOOGLE_PRIVATE_KEY = prevKey;
    if (prevId === undefined) delete process.env.GOOGLE_SHEET_ID;
    else process.env.GOOGLE_SHEET_ID = prevId;
    if (prevEmail === undefined) delete process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    else process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = prevEmail;
  }
});

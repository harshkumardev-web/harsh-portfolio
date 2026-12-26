# Portfolio Backend Setup & Deployment Guide

This backend handles Harsh Kumar's Contact / Enquiry Form via **Vercel Serverless Functions**, delivering notifications through **Resend Email** and the **official Meta WhatsApp Cloud API** (plus an optional visitor WhatsApp Click-to-Chat button)—without altering the existing frontend design.

---

## 1. Architecture Overview

```text
React + Vite Frontend (Contact.jsx)
        │
        ├── GET  /api/health  (checks readiness without triggering 503 console spam)
        └── POST /api/contact (JSON + X-Submission-Id)
                ▼
Vercel Serverless Function (api/contact.js)
  ├── CORS & Security Headers (_lib/cors.js)
  ├── Config Readiness Check (503 fast-fail if neither channel is configured)
  ├── Rate Limiting — 10 req / 10 min per hashed IP (_lib/rateLimit.js)
  ├── Validation, Sanitization & Honeypot (_lib/validation.js)
  ├── Idempotency Cache — prevents duplicate notifications (_lib/idempotency.js)
  ├── Channel 1: Resend API — owner alert + client ack emails (_lib/email.js)
  ├── Channel 2: Meta WhatsApp Cloud API — automatic owner alert (_lib/whatsapp.js)
  └── Optional: Official wa.me Click-to-Chat URL for the visitor
```

- **No Fake Success:**
  - `201 Created` — All configured notification channels succeeded.
  - `207 Multi-Status` — Partial delivery (e.g., email succeeded, WhatsApp alert failed, or client ack failed).
  - `502 Bad Gateway` — All configured delivery channels failed.
  - `503 Service Unavailable` — Neither Resend nor Meta WhatsApp Cloud API is configured yet.

---

## 2. Folder Structure

```text
api/
  contact.js               # POST /api/contact serverless endpoint
  health.js                # GET /api/health readiness endpoint
  _lib/
    config.js              # Environment variable loader
    cors.js                # Strict origin allowlist CORS
    email.js               # Resend SDK HTML + plain-text email templates
    idempotency.js         # 24h submissionId dedup (Upstash + memory fallback)
    logger.js              # Structured JSON logs with secret redaction
    rateLimit.js           # 10 req / 10 min per hashed IP
    validation.js          # Strict server validation, XSS/header escaping
    whatsapp.js            # Meta WhatsApp Cloud API sender + wa.me builder
tests/
  contact.test.mjs         # Automated node:test suite (mocked integrations)
vercel.json                # Vite build, SPA rewrite excluding /api/*, headers
.env.example               # Placeholder variable names only (no secrets)
.gitignore                 # Excludes .env*, credential JSONs, .vercel, dist/
```

---

## 3. Required Packages

Already installed in `package.json`:

- `resend` — Official Resend email SDK.
- Meta WhatsApp Cloud API & Upstash Redis REST API use native Node `fetch` (zero extra dependencies).

---

## 4. Environment Variables

Copy `.env.example` to `.env.local` for local dev, and add the same variables in **Vercel → Project → Settings → Environment Variables**:

```env
RESEND_API_KEY=
OWNER_EMAIL=
FROM_EMAIL=

WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_RECIPIENT_NUMBER=
WHATSAPP_TEMPLATE_NAME=
WHATSAPP_TEMPLATE_LANG=en_US
WHATSAPP_API_VERSION=v21.0

WHATSAPP_NUMBER=
PORTFOLIO_ORIGIN=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Optional alternative: WireWeb WhatsApp Web API
WIREWEB_API_KEY=
WIREWEB_DEVICE_ID=
WIREWEB_API_URL=https://app.wireweb.co.in/api/v1/messages/send
```

> **Never commit `.env`, `.env.local`, API keys, or access tokens to GitHub.**

---

## 5. Resend Email Setup

1. Create an account at [Resend](https://resend.com/).
2. Verify your own domain under **Domains** (required to send client acknowledgement emails to external visitor addresses; `onboarding@resend.dev` only delivers to your own Resend account email).
3. Create an API key (Sending access) → `RESEND_API_KEY`.
4. Set:
   - `OWNER_EMAIL=harshkumaar24@gmail.com`
   - `FROM_EMAIL=Harsh Portfolio <noreply@yourdomain.com>`

---

## 6. Meta WhatsApp Cloud API Setup

1. Sign in to [Meta for Developers](https://developers.facebook.com/) → **My Apps → Create App → Business**.
2. Add the **WhatsApp** product to the app.
3. Open **WhatsApp → API Setup**:
   - Copy **Phone number ID** → `WHATSAPP_PHONE_NUMBER_ID`.
   - Under **To**, add and verify your personal WhatsApp number → `WHATSAPP_RECIPIENT_NUMBER` (digits only with country code, e.g., `919410687559`).
4. Create a **Permanent Access Token** (the temporary token on API Setup expires after 24h):
   - Go to **Meta Business Settings → Users → System Users → Add** (Admin role).
   - Assign your app & WhatsApp Business Account with **`whatsapp_business_messaging`** permission.
   - Generate a permanent token → `WHATSAPP_ACCESS_TOKEN`.
5. **Template vs. Free-form Text:**
   - **Recommended (24/7 delivery):** Create an approved **Utility** template in WhatsApp Manager (e.g., `portfolio_new_enquiry`, language `en_US`) with 6 body variables:
     `{{1}}` Lead ID, `{{2}}` Client Name, `{{3}}` Service, `{{4}}` Phone, `{{5}}` Email, `{{6}}` Message.
     Set `WHATSAPP_TEMPLATE_NAME=portfolio_new_enquiry`.
   - **Quick Sandbox Test:** Set `WHATSAPP_TEMPLATE_NAME=hello_world` (Meta's pre-approved test template).
   - **Text Fallback:** Leave `WHATSAPP_TEMPLATE_NAME` empty only if your personal number has messaged the business number within the last 24 hours.
6. Set `WHATSAPP_NUMBER` to enable the visitor Click-to-Chat button after form submission.

---

## 7. Upstash Redis (Optional — Persistent Rate Limit & Idempotency)

1. Create a free Redis database at [Upstash](https://upstash.com/) (region: Mumbai `ap-south-1`).
2. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
3. Without Upstash, rate limiting and idempotency fall back to per-instance memory (fine for dev, not shared across Vercel cold starts).

---

## 8. Local Dev, Testing & Vercel Deployment

```bash
# Run frontend + local /api/* middleware
npm run dev

# Run automated backend unit tests
npm test

# Production build (output: dist/)
npm run build
```

In Vercel:
1. Add your environment variables under **Settings → Environment Variables**.
2. Set `PORTFOLIO_ORIGIN=https://harsh-portfolio-rho.vercel.app`.
3. Redeploy (or push to `main` for automatic Production deployment).
4. Verify readiness at `https://harsh-portfolio-rho.vercel.app/api/health`.

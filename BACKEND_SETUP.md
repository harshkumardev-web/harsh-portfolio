I have already deployed my portfolio backend on Vercel.

I want to complete my Contact / Enquiry Form integration with three notification channels:

1. Google Sheets – Save every client enquiry.
2. Resend – Send an email notification to my personal email.
3. WhatsApp – Send an automatic WhatsApp notification to my personal WhatsApp number whenever a new enquiry is submitted.

My requirements:

- Keep my existing portfolio UI and design unchanged.
- Keep the existing backend architecture wherever possible.
- Use the official Meta WhatsApp Cloud API for WhatsApp notifications.
- Integrate Google Sheets and Resend properly.
- Configure all required environment variables in Vercel.
- Never expose API keys, access tokens, or secrets in frontend code or GitHub.
- Make sure .env.local is excluded from GitHub.
- Update .env.example with placeholder variable names only.
- Add proper error handling and logging.
- Do not report success if any notification integration fails.
- Ensure the enquiry is saved even if one notification service fails, wherever technically possible.

FIRST:
Inspect BACKEND_SETUP.md, package.json, existing backend API routes and current integrations.

Explain all required credentials and setup steps before changing the code.

Do not invent credentials or replace my existing backend without a valid reason.# Portfolio Backend Setup & Deployment Guide

This backend adds secure lead capture, Google Sheets storage, Resend email notifications, persistent rate limiting, duplicate protection, and WhatsApp Click-to-Chat to Harsh Kumar's React + Vite portfolio—without redesigning or modifying existing UI sections.

---

## 1. Architecture Overview

```text
React + Vite Frontend (Contact.jsx)
        │
        │  POST /api/contact (JSON + X-Submission-Id)
        ▼
Vercel Serverless Function (api/contact.js)
  ├── CORS & Security Headers (_lib/cors.js)
  ├── Rate Limiting — Upstash Redis REST / memory fallback (_lib/rateLimit.js)
  ├── Validation, Sanitization & Honeypot (_lib/validation.js)
  ├── Idempotency Cache — prevents duplicate submissions (_lib/idempotency.js)
  ├── Step 1: Google Sheets API v4 — saves lead row first (_lib/googleSheets.js)
  ├── Step 2: Resend API — owner alert + client ack emails (_lib/email.js)
  ├── Step 3: Updates Email Notification Status cell (M{row}) in Sheets
  └── Step 4: Builds official WhatsApp Click-to-Chat URL (_lib/whatsapp.js)
```

- **Health Check**: `GET /api/health` reports boolean integration flags (`googleSheets`, `resendEmail`, `persistentRateLimit`, `whatsappConfigured`) without exposing secret values.
- **No Fake Success**: If neither Google Sheets nor Resend is configured, `POST /api/contact` returns `503 Service Unavailable`. Partial failures (e.g., Sheets saved, email failed) return `207 Multi-Status` with accurate integration states so valid enquiries are never silently discarded.

---

## 2. Folder Structure

```text
api/
  contact.js               # POST /api/contact serverless endpoint
  health.js                # GET /api/health status endpoint
  _lib/
    config.js              # Env var loader (normalizes GOOGLE_PRIVATE_KEY \n)
    cors.js                # Strict origin allowlist CORS
    email.js               # Resend SDK HTML + plain-text email templates
    googleSheets.js        # Service Account JWT + Sheets API v4 append/dedup
    idempotency.js         # 24h submissionId dedup (Upstash + memory fallback)
    logger.js              # Structured JSON logs with secret redaction
    rateLimit.js           # 5 req / 15 min per hashed IP
    validation.js          # Strict server validation, XSS/formula escaping
    whatsapp.js            # Official wa.me Click-to-Chat URL builder
tests/
  contact.test.mjs         # Automated node:test suite (mocked integrations)
vercel.json                # Vite build, SPA rewrite excluding /api/*, headers
.env.example               # Required environment variable names (no secrets)
.gitignore                 # Blocks .env*, credential JSONs, .vercel/, dist/
```

---

## 3. Required Packages

Already installed in `package.json`:

- `resend` — Official Resend email SDK
- `google-auth-library` — Lightweight Service Account JWT auth for Google Sheets API v4 (uses native Node `fetch`, avoiding the ~60 MB `googleapis` bundle)

No extra Redis package is needed; Upstash Redis runs over its REST API using native `fetch`.

---

## 4. API Endpoint Documentation

### `POST /api/contact`

**Request Body (`application/json`, max 24 KB)**

| Field | Required | Rules |
| --- | --- | --- |
| `fullName` | Yes | 2–100 characters |
| `email` | Yes | Valid email format, max 254 chars |
| `phone` | Yes | 7–15 digits (`+`, spaces, `-`, `()` allowed) |
| `service` | Yes | Must match one of the 9 allowed services |
| `message` | Yes | 10–3000 characters |
| `company` | No | Max 120 characters |
| `budget` | No | Max 80 characters |
| `timeline` | No | Max 80 characters |
| `subject` | No | Max 140 characters |
| `website` | No (honeypot) | Must stay empty; non-empty rejected (`400 BOT_REJECTED`) |
| `submissionId` | No | UUID/key (`8–80` chars) for idempotency |

**Allowed Services**
- `Website Development`
- `Frontend Development`
- `React.js Development`
- `UI/UX Design`
- `Business Website`
- `E-commerce Website`
- `ERP / CRM / IMS Development`
- `Website Redesign`
- `Other Services`

**HTTP Status Codes**
- `201 Created` — Lead accepted and all configured integrations succeeded.
- `207 Multi-Status` — Partial outcome (e.g., saved to Google Sheets, email failed and logged for retry).
- `400 Bad Request` — Invalid JSON, validation failure, or honeypot spam rejection.
- `403 Forbidden` — Origin not permitted by `PORTFOLIO_ORIGIN`.
- `405 Method Not Allowed` — Method other than `POST`/`OPTIONS`.
- `413 Payload Too Large` — Request body exceeds 24 KB.
- `429 Too Many Requests` — Rate limit exceeded (5 per 15 min per IP).
- `502 Bad Gateway` — Both Sheets and Resend failed.
- `503 Service Unavailable` — No backend integration env vars configured yet.

---

## 5. Environment Variables

Copy `.env.example` to `.env.local` for local testing and add the same variables inside **Vercel → Project → Settings → Environment Variables**:

```env
RESEND_API_KEY=
OWNER_EMAIL=
FROM_EMAIL=
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=
GOOGLE_SHEET_ID=
GOOGLE_SHEET_TAB=Portfolio Client Enquiries
WHATSAPP_NUMBER=
PORTFOLIO_ORIGIN=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

> **Never commit `.env`, `.env.local`, or Service Account JSON files to GitHub.**

---

## 6. Google Cloud & Google Sheets Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create a project (e.g., `portfolio-leads`).
2. Navigate to **APIs & Services → Library**, search for **Google Sheets API**, and click **Enable**.
3. Go to **APIs & Services → Credentials → Create Credentials → Service Account**.
   - Name it e.g. `portfolio-sheets-writer`.
   - Click **Done**.
4. Open the created Service Account → **Keys → Add Key → Create new key → JSON** and download the file safely (do **not** place it in the repo).
5. Open the JSON file and copy:
   - `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → `GOOGLE_PRIVATE_KEY` (keep `\n` escaped when pasting on a single line in Vercel or `.env.local`)
6. Create a new Google Sheet named **`Portfolio Client Enquiries`**.
   - The backend automatically creates the tab `Portfolio Client Enquiries` (if missing) and writes these 14 header columns in `A1:N1`:
     `Lead ID`, `Submission Date`, `Submission Time`, `Client Name`, `Email`, `Phone`, `Company Name`, `Interested Service`, `Project Budget`, `Project Timeline`, `Message`, `Lead Status`, `Email Notification Status`, `Source`.
7. Copy the spreadsheet ID from its URL:
   `https://docs.google.com/spreadsheets/d/`**`<GOOGLE_SHEET_ID>`**`/edit`
8. Click **Share** on the Google Sheet and grant **Editor** access to `GOOGLE_SERVICE_ACCOUNT_EMAIL`.

---

## 7. Resend Email Setup

1. Create an account at [Resend](https://resend.com/).
2. Under **Domains**, add and verify your own domain (recommended for deliverability and client acknowledgement emails).
   - For quick testing before verifying a domain, Resend allows `onboarding@resend.dev` as `FROM_EMAIL` **only when sending to your own verified Resend account email**. Client acknowledgement emails to arbitrary visitor addresses require a verified domain.
3. Under **API Keys**, create a sending-access key → `RESEND_API_KEY`.
4. Set:
   - `OWNER_EMAIL=harshkumaar24@gmail.com` (or whichever Gmail inbox should receive leads)
   - `FROM_EMAIL=Harsh Portfolio <noreply@yourdomain.com>` (verified domain sender)

---

## 8. Upstash Redis Setup (Persistent Rate Limiting & Idempotency)

1. Sign up at [Upstash](https://upstash.com/) and create a free **Redis** database (choose a region close to India, e.g., Mumbai `ap-south-1`).
2. Copy from **REST API**:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
3. If omitted, the API falls back to per-instance in-memory rate limiting/idempotency (sufficient for local dev, **not** persistent across Vercel cold starts).

---

## 9. WhatsApp Click-to-Chat Configuration

- Set `WHATSAPP_NUMBER` to your digits-only number with country code (no `+` or spaces), e.g., `91XXXXXXXXXX`.
- After an accepted enquiry (`201` or `207`), the API returns an official `https://wa.me/<digits>?text=...` URL pre-filled with the visitor's name, service, and Lead ID.
- Visitors must manually press **Send** in WhatsApp—no message is falsely claimed as auto-sent.
- Future automatic notifications can plug in a Meta **WhatsApp Business Platform API** helper alongside `api/_lib/whatsapp.js`.

---

## 10. Local Development & Testing

- **Frontend only**: `npm run dev` (note: plain Vite does **not** execute `/api/*` serverless functions).
- **Frontend + Serverless API together**:
  ```bash
  cp .env.example .env.local
  # Fill in your real credentials in .env.local
  npx vercel dev
  ```
- **Automated unit tests (no credentials required)**:
  ```bash
  npm test
  ```
  (Runs `node --test tests/contact.test.mjs` covering validation, honeypot, CORS, rate limit, idempotency, formula injection, HTML escaping, WhatsApp URL building, and partial failures with mocked Sheets/Resend.)
- **Production build**:
  ```bash
  npm run build
  ```

---

## 11. Vercel Deployment

1. Push your project to GitHub (confirm `.gitignore` blocks `.env.local` and any JSON key files).
2. Import the repo into [Vercel](https://vercel.com/).
3. Framework Preset: **Vite** (`vercel.json` already configures `buildCommand`, `outputDirectory: "dist"`, SPA rewrite excluding `/api/*`, and security headers).
4. Add all environment variables in **Settings → Environment Variables**.
   - Set `PORTFOLIO_ORIGIN` to your exact production domain (e.g., `https://harshkumar.vercel.app` or comma-separated `https://domain.com,https://www.domain.com`).
5. Click **Deploy**.
6. Visit `https://<your-domain>/api/health` to confirm every integration flag reads `true`.

---

## 12. Troubleshooting

| Symptom | Cause / Fix |
| --- | --- |
| `503 BACKEND_NOT_CONFIGURED` | Neither Sheets nor Resend env vars are set in `.env.local` or Vercel. |
| `403 ORIGIN_NOT_ALLOWED` | `PORTFOLIO_ORIGIN` does not match the exact scheme + domain (`https://...`). |
| `404` on `/api/contact` locally | You ran `npm run dev` instead of `npx vercel dev`. |
| Google Sheets `403` error | Share the sheet with `GOOGLE_SERVICE_ACCOUNT_EMAIL` as **Editor** and confirm Sheets API is enabled. |
| Invalid `private_key` error | Ensure `GOOGLE_PRIVATE_KEY` includes full `BEGIN/END PRIVATE KEY` lines with `\n` preserved. |
| Client ack email fails | Verify your sending domain in Resend; `onboarding@resend.dev` cannot email external visitors. |
| `Email Notification Status` = `Failed - Retry Pending` | Lead row is safely saved in Google Sheets; check Vercel Function logs (`resend_owner_email_failed`) and follow up or retry manually. |

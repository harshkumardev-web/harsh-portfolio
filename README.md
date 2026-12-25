# Harsh Kumar — Developer Portfolio

Personal portfolio website for **Harsh Kumar** (Frontend / React Developer), built with React.js, Vite, Framer Motion, and Vercel Serverless Functions.

## Features

- **Dark & Light Themes** — Obsidian black / neon violet dark mode and crisp white / soft lavender light mode with `localStorage` persistence.
- **Responsive Design** — Optimized across desktop, laptop, tablet, and mobile devices with smooth navigation, scroll-spy highlighting, and a `Services` dropdown menu.
- **Sections** — Hero (with floating tech cards & CV download), About Me (interactive profile card), Skills (category filter tabs), Projects, Certificates & Achievements (uncropped lightbox viewer), Work Experience (`SMART ITBOX`, `FINTECH WHEELS PRIVATE LIMITED`), Freelance Website Development with **Interactive Client Showcases** (Desktop/Tablet/Mobile viewport switching + 3D preview tilt), Services (8 frontend, React, CRM, and ERP offerings), Contact Form, and 4-column Footer.
- **Backend Enquiry API (`POST /api/contact`)** — Vercel Serverless Function with server-side validation, honeypot spam protection, CORS allowlist, Upstash Redis rate limiting & idempotency (with in-memory fallback), Google Sheets lead storage, Resend HTML email notifications, and WhatsApp Click-to-Chat URL generation.

## Tech Stack

- **Frontend:** React 19, Vite 6, HTML5, CSS3, JavaScript (ES6+), Framer Motion, Lucide React, React Icons
- **Backend:** Node.js, Vercel Serverless Functions, Resend API, Google Sheets API v4 (`google-auth-library`), Upstash Redis REST API

## Project Structure

```text
├── api/                     # Vercel Serverless Functions (contact.js, health.js, _lib/)
├── public/                  # Static images, certificates, company logos, and CV PDF
├── src/
│   ├── components/          # Reusable UI components & InteractiveShowcase
│   ├── data/                # Editable portfolio data files
│   ├── sections/            # Page sections (Hero, About, Skills, Projects, etc.)
│   └── styles/              # theme.css, global.css, responsive.css, showcase.css
├── tests/                   # Automated backend unit tests (node:test)
├── .env.example             # Environment variable template (no secrets)
├── BACKEND_SETUP.md         # Full backend, Google Sheets, Resend & Vercel setup guide
└── vercel.json              # Vercel build, SPA rewrite, and security headers
```

## Local Development

```bash
# Install dependencies
npm install

# Run frontend + local /api/contact middleware (dev only)
npm run dev

# Run backend unit tests
npm test

# Create production build (output: dist/)
npm run build

# Preview production build
npm run preview
```

## Backend Configuration & Deployment

See [BACKEND_SETUP.md](./BACKEND_SETUP.md) for full instructions on configuring:

1. Google Cloud Service Account & Google Sheets (`Portfolio Client Enquiries`)
2. Resend API (`RESEND_API_KEY`, `OWNER_EMAIL`, `FROM_EMAIL`)
3. Upstash Redis REST API (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`)
4. WhatsApp Click-to-Chat (`WHATSAPP_NUMBER`)
5. Allowed CORS origin (`PORTFOLIO_ORIGIN`)

## Environment Variables

Copy `.env.example` to `.env.local` for local testing and add the same variables in **Vercel → Project Settings → Environment Variables**. Never commit `.env` files or credential JSONs.

## License

All rights reserved — © Harsh Kumar.

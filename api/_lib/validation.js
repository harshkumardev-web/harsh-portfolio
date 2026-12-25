export const ALLOWED_SERVICES = [
  'Website Development',
  'Frontend Development',
  'React.js Development',
  'UI/UX Design',
  'Business Website',
  'E-commerce Website',
  'ERP / CRM / IMS Development',
  'Website Redesign',
  'Other Services',
];

const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@<>()[\]\\,;:"]{1,190}\.[A-Za-z]{2,24}$/;
const PHONE_CHAR_PATTERN = /^[+\d\s().-]+$/;
const SUBMISSION_ID_PATTERN = /^[A-Za-z0-9_-]{8,80}$/;

function removeControlChars(input, preserveNewlines = false) {
  if (typeof input !== 'string') return '';
  const cleaned = preserveNewlines
    ? input.replace(/\r\n/g, '\n').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    : input.replace(/[\x00-\x1F\x7F]/g, ' ');
  return cleaned.trim();
}

export function stripHeaderNewlines(value) {
  return removeControlChars(value, false).replace(/[\r\n]+/g, ' ').trim();
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Defensive escaping for CSV/spreadsheet viewers when exporting outside RAW mode
export function neutralizeFormula(value) {
  const str = String(value ?? '');
  if (!str) return '';
  return /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
}

export function validateContactPayload(rawBody) {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      ok: false,
      errors: { _form: 'Invalid JSON request payload.' },
    };
  }

  // Honeypot check: real visitors leave this hidden field empty
  const honeypot = removeControlChars(rawBody.website ?? '', false);
  if (honeypot.length > 0) {
    return {
      ok: false,
      isBot: true,
      errors: { _form: 'Submission rejected.' },
    };
  }

  const fullName = removeControlChars(rawBody.fullName ?? rawBody.name ?? '', false);
  const email = removeControlChars(rawBody.email ?? '', false).toLowerCase();
  const phone = removeControlChars(rawBody.phone ?? '', false);
  const company = removeControlChars(rawBody.company ?? '', false);
  const service = removeControlChars(rawBody.service ?? '', false);
  const budget = removeControlChars(rawBody.budget ?? '', false);
  const timeline = removeControlChars(rawBody.timeline ?? '', false);
  const subject = removeControlChars(rawBody.subject ?? '', false);
  const message = removeControlChars(rawBody.message ?? '', true);
  const rawSubmissionId = removeControlChars(rawBody.submissionId ?? '', false);

  const errors = {};

  if (!fullName) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = 'Full name must be between 2 and 100 characters.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phone = 'Please enter your phone number.';
  } else if (!PHONE_CHAR_PATTERN.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = 'Please enter a valid phone number (7 to 15 digits).';
  }

  if (!service) {
    errors.service = 'Please select an interested service.';
  } else if (!ALLOWED_SERVICES.includes(service)) {
    errors.service = 'Selected service is not recognized.';
  }

  if (company.length > 120) {
    errors.company = 'Company name must be under 120 characters.';
  }

  if (budget.length > 80) {
    errors.budget = 'Budget selection is too long.';
  }

  if (timeline.length > 80) {
    errors.timeline = 'Timeline selection is too long.';
  }

  if (subject.length > 140) {
    errors.subject = 'Subject must be under 140 characters.';
  }

  if (!message) {
    errors.message = 'Please describe your project or enquiry.';
  } else if (message.length < 10 || message.length > 3000) {
    errors.message = 'Message must be between 10 and 3000 characters.';
  }

  const submissionId = SUBMISSION_ID_PATTERN.test(rawSubmissionId) ? rawSubmissionId : '';

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      fullName,
      email,
      phone,
      company,
      service,
      budget,
      timeline,
      subject,
      message,
      submissionId,
    },
  };
}

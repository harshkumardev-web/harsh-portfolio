import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa6';
import Button from '../components/Button';
import EnquirySuccessOverlay from '../components/EnquirySuccessOverlay';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import {
  CONTACT_BUDGETS,
  CONTACT_CONFIG,
  CONTACT_SERVICES,
  CONTACT_TIMELINES,
  PERSONAL_INFO,
} from '../data/personalData';

function IndiaFlagBadge() {
  return (
    <svg
      className="india-flag"
      viewBox="0 0 24 16"
      width="20"
      height="14"
      role="img"
      aria-label="India"
    >
      <rect width="24" height="5.34" y="0" fill="#FF9933" />
      <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
      <rect width="24" height="5.34" y="10.66" fill="#138808" />
      <circle cx="12" cy="8" r="1.85" fill="none" stroke="#000080" strokeWidth="0.6" />
      <circle cx="12" cy="8" r="0.45" fill="#000080" />
    </svg>
  );
}

async function copyTextSafe(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  document.body.removeChild(area);
}

function createSubmissionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sub-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildClientWhatsAppUrl(rawPhoneDigits, formValues, leadId = '') {
  if (!rawPhoneDigits) return '';
  const digits =
    rawPhoneDigits.startsWith('91') && rawPhoneDigits.length === 12
      ? rawPhoneDigits
      : `91${rawPhoneDigits}`;

  const fields = [
    formValues.fullName?.trim() ? `Name: ${formValues.fullName.trim()}` : '',
    formValues.phone?.trim() ? `Phone: ${formValues.phone.trim()}` : '',
    formValues.email?.trim() ? `Email: ${formValues.email.trim()}` : '',
    formValues.company?.trim() ? `Company: ${formValues.company.trim()}` : '',
    formValues.service?.trim() ? `Service: ${formValues.service.trim()}` : '',
    formValues.budget?.trim() ? `Budget: ${formValues.budget.trim()}` : '',
    formValues.timeline?.trim() ? `Timeline: ${formValues.timeline.trim()}` : '',
    formValues.subject?.trim() ? `Subject: ${formValues.subject.trim()}` : '',
    formValues.message?.trim() ? `Message: ${formValues.message.trim().slice(0, 700)}` : '',
  ].filter(Boolean);

  if (fields.length === 0) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(
      "Hi Harsh, I'd like to discuss a project."
    )}`;
  }

  const lines = [
    'Hi Harsh,',
    leadId
      ? `I just submitted an enquiry on your portfolio (Ref: ${leadId}).`
      : 'I would like to discuss a project with you.',
    '',
    ...fields,
    '',
    'Looking forward to discussing this with you.',
  ];

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

const SOCIAL_ICON_MAP = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
};

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  service: '',
  budget: '',
  timeline: '',
  subject: '',
  message: '',
  website: '', // Hidden honeypot field for bot filtering
};

const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@<>()[\]\\,;:"]{1,190}\.[A-Za-z]{2,24}$/;
const PHONE_CHAR_PATTERN = /^[+\d\s().-]+$/;

function Contact({ prefillSubject = '', prefillService = '', onClearPrefill, onNotify }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: 'success' | 'partial' | 'info' | 'error', message, leadId?, whatsappUrl? }
  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [celebrationKey, setCelebrationKey] = useState(0);

  const copyTimerRef = useRef(null);
  const submissionIdRef = useRef(createSubmissionId());
  const inFlightRef = useRef(false);

  const rawPhone = (PERSONAL_INFO.phone || '').replace(/\D/g, '');
  const formattedPhone = rawPhone ? `+91 ${rawPhone}` : '';
  const emailDisplay = PERSONAL_INFO.email || PERSONAL_INFO.emailPlaceholder;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!prefillSubject && !prefillService) return;
    setForm((prev) => ({
      ...prev,
      subject: prefillSubject || prev.subject,
      service: prefillService || prev.service || 'Website Development',
    }));
    setErrors((prev) => ({ ...prev, subject: '', service: '' }));
    if (onClearPrefill) onClearPrefill();
  }, [prefillSubject, prefillService, onClearPrefill]);

  const handleCopy = async (key, value, label) => {
    try {
      await copyTextSafe(value);
      setCopiedKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(''), 2000);
      onNotify?.(`${label} copied to clipboard!`);
    } catch {
      onNotify?.(`Unable to copy ${label.toLowerCase()}. Please copy manually.`);
    }
  };

  const validate = () => {
    const nextErrors = {};
    const nameVal = form.fullName.trim();
    const emailVal = form.email.trim();
    const phoneVal = form.phone.trim();
    const phoneDigits = phoneVal.replace(/\D/g, '');
    const msgVal = form.message.trim();

    if (!nameVal) {
      nextErrors.fullName = 'Please enter your full name.';
    } else if (nameVal.length < 2) {
      nextErrors.fullName = 'Full name should be at least 2 characters.';
    }

    if (!emailVal) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(emailVal)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!phoneVal) {
      nextErrors.phone = 'Please enter your phone number.';
    } else if (!PHONE_CHAR_PATTERN.test(phoneVal) || phoneDigits.length < 7 || phoneDigits.length > 15) {
      nextErrors.phone = 'Please enter a valid phone number (7–15 digits).';
    }

    if (!form.service) {
      nextErrors.service = 'Please select an interested service.';
    }

    if (!msgVal) {
      nextErrors.message = 'Please describe your project or enquiry.';
    } else if (msgVal.length < 10) {
      nextErrors.message = 'Message should be at least 10 characters long.';
    }

    return nextErrors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (status && status.type === 'error') setStatus(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (inFlightRef.current) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus({
        type: 'error',
        message: 'Please correct the highlighted fields before sending.',
      });
      return;
    }

    if (!CONTACT_CONFIG.formEndpoint) {
      setStatus({
        type: 'info',
        message:
          'All fields are valid! Configure CONTACT_CONFIG.formEndpoint in src/data/personalData.js to connect your backend.',
      });
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
    setStatus(null);

    try {
      // Check /api/health (HTTP 200) first so unconfigured deployments show an honest
      // notice + direct contact links without triggering browser 503/429 console errors.
      const healthRes = await fetch('/api/health', { method: 'GET', cache: 'no-store' }).catch(() => null);
      if (healthRes && healthRes.ok) {
        const health = await healthRes.json().catch(() => null);
        if (
          health?.integrations &&
          !health.integrations.resendEmail &&
          !health.integrations.whatsappCloud &&
          !health.integrations.wirewebWhatsApp
        ) {
          setStatus({
            type: 'info',
            message:
              'Automated email & WhatsApp notifications are not configured on the server yet. Please reach out directly using WhatsApp or Email below.',
            whatsappUrl: buildClientWhatsAppUrl(rawPhone, form),
          });
          return;
        }
      }

      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        service: form.service,
        budget: form.budget,
        timeline: form.timeline,
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
        submissionId: submissionIdRef.current,
      };

      const response = await fetch(CONTACT_CONFIG.formEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Submission-Id': submissionIdRef.current,
        },
        body: JSON.stringify(payload),
      });

      let result = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (!response.ok || !result?.ok) {
        if (result?.errors && typeof result.errors === 'object') {
          setErrors(result.errors);
        }

        const errorMessage =
          result?.error ||
          (response.status === 404
            ? 'The /api/contact endpoint is not running on this server yet. Run "npx vercel dev" locally or deploy to Vercel.'
            : 'Unable to submit your enquiry right now. Please try again later or reach out via Phone / Email.');

        setStatus({
          type: response.status === 503 ? 'info' : 'error',
          message: errorMessage,
        });
        return;
      }

      setForm(INITIAL_FORM);
      setErrors({});
      submissionIdRef.current = createSubmissionId();

      setStatus({
        type: result.partial ? 'partial' : 'success',
        message: result.message || 'Your enquiry has been accepted.',
        leadId: result.leadId || '',
        whatsappUrl: result.whatsappUrl || buildClientWhatsAppUrl(rawPhone, payload, result.leadId || ''),
      });
      setCelebrationKey((prev) => prev + 1);
    } catch {
      setStatus({
        type: 'error',
        message:
          'Network error: could not reach the enquiry API. Please check your connection or use Phone / Email directly.',
      });
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const handleDismissCelebration = useCallback(() => {
    setCelebrationKey(0);
  }, []);

  const handleSocialClick = (event, social) => {
    if (!social.url) {
      event.preventDefault();
      onNotify?.(`Add your ${social.label} URL in src/data/personalData.js.`);
    }
  };

  const renderStatusIcon = () => {
    if (status?.type === 'success') return <CheckCircle2 size={17} className="form-status__icon" aria-hidden="true" />;
    if (status?.type === 'partial') return <AlertTriangle size={17} className="form-status__icon" aria-hidden="true" />;
    return <Info size={17} className="form-status__icon" aria-hidden="true" />;
  };

  return (
    <section id="contact" className="section py-10 md:py-14" aria-label="Contact section">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow={CONTACT_CONFIG.eyebrow}
            title={CONTACT_CONFIG.heading}
            subtitle={CONTACT_CONFIG.subtitle}
          />
        </ScrollReveal>

        <div className="contact-grid">
          {/* Left Card: Preserved Exactly */}
          <ScrollReveal>
            <aside className="contact-info-card glass-card">
              <div className="contact-info-card__head">
                <h3 className="contact-info-card__title">Get in Touch</h3>
                <span className="contact-availability">
                  <span className="contact-availability__dot" aria-hidden="true" />
                  <span>Available for immediate work</span>
                </span>
                <p className="contact-info-card__desc">
                  Open to frontend development roles, React projects, and custom freelance websites.
                </p>
              </div>

              <div className="contact-items">
                {/* Email (click-to-copy) */}
                <button
                  type="button"
                  className={`contact-item contact-item--interactive ${
                    copiedKey === 'email' ? 'contact-item--copied' : ''
                  }`}
                  onClick={() =>
                    PERSONAL_INFO.email && handleCopy('email', PERSONAL_INFO.email, 'Email')
                  }
                  aria-label={`Copy email address ${emailDisplay}`}
                >
                  <span className="contact-item__icon" aria-hidden="true">
                    <Mail size={18} />
                  </span>
                  <span className="contact-item__body">
                    <span className="contact-item__label">Email</span>
                    <span className="contact-item__value">{emailDisplay}</span>
                  </span>
                  {PERSONAL_INFO.email && (
                    <span className="contact-item__feedback" aria-hidden="true">
                      {copiedKey === 'email' ? (
                        <span className="contact-copied-pill">
                          <Check size={12} />
                          Copied
                        </span>
                      ) : (
                        <Copy size={14} className="contact-item__copy-icon" />
                      )}
                    </span>
                  )}
                </button>

                {/* Phone / WhatsApp (click-to-copy + Call & WhatsApp chips) */}
                <div
                  className={`contact-item contact-item--interactive contact-item--phone ${
                    copiedKey === 'phone' ? 'contact-item--copied' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="contact-item__main-trigger"
                    onClick={() => handleCopy('phone', formattedPhone, 'Phone number')}
                    aria-label={`Copy phone number ${formattedPhone}`}
                  >
                    <span className="contact-item__icon" aria-hidden="true">
                      <Phone size={18} />
                    </span>
                    <span className="contact-item__body">
                      <span className="contact-item__label">Phone / WhatsApp</span>
                      <span className="contact-item__value contact-item__value--flag">
                        <IndiaFlagBadge />
                        <span>{formattedPhone}</span>
                      </span>
                    </span>
                    <span className="contact-item__feedback" aria-hidden="true">
                      {copiedKey === 'phone' ? (
                        <span className="contact-copied-pill">
                          <Check size={12} />
                          Copied
                        </span>
                      ) : (
                        <Copy size={14} className="contact-item__copy-icon" />
                      )}
                    </span>
                  </button>

                  <div className="contact-quick-actions" aria-label="Quick phone actions">
                    <a
                      href={`tel:+91${rawPhone}`}
                      className="contact-action-chip"
                      aria-label={`Call ${formattedPhone}`}
                    >
                      <Phone size={12} aria-hidden="true" />
                      <span>Call</span>
                    </a>
                    <a
                      href={buildClientWhatsAppUrl(rawPhone, form)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-action-chip contact-action-chip--whatsapp"
                      aria-label={`Chat on WhatsApp with ${formattedPhone}`}
                    >
                      <FaWhatsapp size={13} aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>

                {/* Location */}
                <div className="contact-item contact-item--interactive">
                  <span className="contact-item__icon" aria-hidden="true">
                    <MapPin size={18} />
                  </span>
                  <div className="contact-item__body">
                    <span className="contact-item__label">Location</span>
                    <span className="contact-item__value">{PERSONAL_INFO.location}</span>
                  </div>
                </div>
              </div>

              <div className="contact-socials-block">
                <span className="contact-item__label">Social Profiles</span>
                <div className="social-links">
                  {PERSONAL_INFO.socials.map((social) => {
                    const Icon = SOCIAL_ICON_MAP[social.id] || FaGithub;
                    return (
                      <a
                        key={social.id}
                        href={social.url || '#contact'}
                        target={social.url ? '_blank' : undefined}
                        rel={social.url ? 'noopener noreferrer' : undefined}
                        className="social-link"
                        onClick={(event) => handleSocialClick(event, social)}
                      >
                        <Icon size={15} aria-hidden="true" />
                        <span>{social.label}</span>
                        <ArrowUpRight
                          size={13}
                          className="social-link__ext"
                          aria-hidden="true"
                        />
                      </a>
                    );
                  })}
                </div>
              </div>
            </aside>
          </ScrollReveal>

          {/* Right Card: Backend-Connected Enquiry Form */}
          <ScrollReveal delay={40}>
            <div className="contact-form-card glass-card">
              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                {/* Hidden honeypot field against spam bots */}
                <div className="form-honeypot" aria-hidden="true">
                  <label htmlFor="contact-website">Leave this field empty</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="contact-fullName" className="form-label">
                      Full Name <span className="form-required" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-fullName"
                      name="fullName"
                      type="text"
                      className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
                      placeholder="Your full name"
                      value={form.fullName}
                      onChange={handleChange}
                      autoComplete="name"
                      required
                      aria-invalid={Boolean(errors.fullName)}
                    />
                    {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-email" className="form-label">
                      Email Address <span className="form-required" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                      aria-invalid={Boolean(errors.email)}
                    />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="contact-phone" className="form-label">
                      Phone Number <span className="form-required" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      className={`form-input ${errors.phone ? 'form-input--error' : ''}`}
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={handleChange}
                      autoComplete="tel"
                      required
                      aria-invalid={Boolean(errors.phone)}
                    />
                    {errors.phone && <span className="form-error">{errors.phone}</span>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-company" className="form-label">
                      Company / Business <span className="form-optional">(Optional)</span>
                    </label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      className={`form-input ${errors.company ? 'form-input--error' : ''}`}
                      placeholder="Your company or brand"
                      value={form.company}
                      onChange={handleChange}
                      autoComplete="organization"
                      aria-invalid={Boolean(errors.company)}
                    />
                    {errors.company && <span className="form-error">{errors.company}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="contact-service" className="form-label">
                      Interested Service <span className="form-required" aria-hidden="true">*</span>
                    </label>
                    <select
                      id="contact-service"
                      name="service"
                      className={`form-input form-select ${errors.service ? 'form-input--error' : ''}`}
                      value={form.service}
                      onChange={handleChange}
                      required
                      aria-invalid={Boolean(errors.service)}
                    >
                      <option value="">Select a service...</option>
                      {CONTACT_SERVICES.map((svc) => (
                        <option key={svc} value={svc}>
                          {svc}
                        </option>
                      ))}
                    </select>
                    {errors.service && <span className="form-error">{errors.service}</span>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-budget" className="form-label">
                      Project Budget <span className="form-optional">(Optional)</span>
                    </label>
                    <select
                      id="contact-budget"
                      name="budget"
                      className="form-input form-select"
                      value={form.budget}
                      onChange={handleChange}
                    >
                      <option value="">Select budget range...</option>
                      {CONTACT_BUDGETS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="contact-timeline" className="form-label">
                      Project Timeline <span className="form-optional">(Optional)</span>
                    </label>
                    <select
                      id="contact-timeline"
                      name="timeline"
                      className="form-input form-select"
                      value={form.timeline}
                      onChange={handleChange}
                    >
                      <option value="">Select expected timeline...</option>
                      {CONTACT_TIMELINES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-subject" className="form-label">
                      Subject <span className="form-optional">(Optional)</span>
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      className="form-input"
                      placeholder="Brief title for your enquiry"
                      value={form.subject}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message" className="form-label">
                    Project Description / Message <span className="form-required" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    className={`form-textarea ${errors.message ? 'form-textarea--error' : ''}`}
                    placeholder="Tell me about your project, goals, or requirements..."
                    value={form.message}
                    onChange={handleChange}
                    required
                    aria-invalid={Boolean(errors.message)}
                  />
                  {errors.message && <span className="form-error">{errors.message}</span>}
                </div>

                {status && (
                  <div
                    className={`form-status ${
                      status.type === 'error'
                        ? 'form-status--error'
                        : status.type === 'success'
                          ? 'form-status--success'
                          : status.type === 'partial'
                            ? 'form-status--partial'
                            : ''
                    }`}
                    role="status"
                    aria-live="polite"
                  >
                    {renderStatusIcon()}
                    <div className="form-status__content">
                      <span>{status.message}</span>

                      {status.leadId && (
                        <span className="form-status__ref">
                          Reference ID: <strong>{status.leadId}</strong>
                        </span>
                      )}

                      {status.whatsappUrl && (
                        <div className="form-whatsapp-box">
                          <a
                            href={status.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn--sm btn--whatsapp"
                          >
                            <FaWhatsapp size={16} aria-hidden="true" />
                            <span>Continue on WhatsApp</span>
                          </a>
                          <span className="form-whatsapp-note">
                            Opens WhatsApp with a pre-filled message — review and press Send to start chatting.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  className="btn--full"
                  iconRight={<Send size={16} />}
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  {submitting ? 'Submitting Enquiry...' : 'Send Message'}
                </Button>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </div>

      <EnquirySuccessOverlay
        triggerKey={celebrationKey}
        onDismiss={handleDismissCelebration}
      />
    </section>
  );
}

export default Contact;

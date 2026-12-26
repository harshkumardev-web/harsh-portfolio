import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import Button from '../components/Button';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { ABOUT_DATA, PERSONAL_INFO } from '../data/personalData';

const FIELD_ICON_MAP = {
  Name: User,
  Location: MapPin,
  Role: Briefcase,
  Email: Mail,
  Phone: Phone,
};

function IndiaFlagBadge() {
  return (
    <svg
      className="india-flag"
      viewBox="0 0 24 16"
      width="18"
      height="12"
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

function About({ onNotify }) {
  const [imgError, setImgError] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);
  const timerRef = useRef(null);

  const showImage = Boolean(PERSONAL_INFO.profileImage) && !imgError;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCta = (event) => {
    event.preventDefault();
    const target = document.getElementById(ABOUT_DATA.ctaTarget);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCopyPhone = async (formattedPhone) => {
    try {
      await copyTextSafe(formattedPhone);
      setPhoneCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setPhoneCopied(false), 2000);
      onNotify?.('Phone number copied to clipboard!');
    } catch {
      onNotify?.('Unable to copy phone number. Please copy manually.');
    }
  };

  return (
    <section id="about" className="section section--alt py-10 md:py-14" aria-labelledby="about-heading">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow={ABOUT_DATA.eyebrow}
            title={ABOUT_DATA.heading}
          />
        </ScrollReveal>

        <div className="about-grid">
          <ScrollReveal>
            <div className="about-copy">
              {ABOUT_DATA.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}

              <div className="about-highlights">
                {ABOUT_DATA.highlights.map((item) => (
                  <div key={item} className="about-highlight">
                    <CheckCircle2
                      size={17}
                      className="about-highlight__icon"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <Button
                variant="primary"
                href={`#${ABOUT_DATA.ctaTarget}`}
                className="about-cta"
                iconRight={<ArrowRight size={17} />}
                iconRightClass="btn__icon--arrow"
                onClick={handleCta}
              >
                {ABOUT_DATA.ctaLabel}
              </Button>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={40}>
            <aside className="profile-info-card glass-card" aria-label="Profile information">
              <div className="profile-info-card__header">
                <div className="profile-info-card__avatar">
                  {showImage ? (
                    <img
                      src={PERSONAL_INFO.profileImage}
                      alt={PERSONAL_INFO.profileImageAlt}
                      width="72"
                      height="72"
                      loading="lazy"
                      decoding="async"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <span>{PERSONAL_INFO.brandInitials}</span>
                  )}
                </div>
                <div className="profile-info-card__identity">
                  <span className="profile-status-pill">
                    <span className="profile-status-pill__dot" aria-hidden="true" />
                    <span>Available for Work</span>
                  </span>
                  <h3 id="about-heading" className="profile-info-card__name">
                    {PERSONAL_INFO.name}
                  </h3>
                  <p className="profile-info-card__role">{PERSONAL_INFO.role}</p>
                </div>
              </div>

              <dl className="profile-info-card__list">
                {ABOUT_DATA.profileCardFields.map((field) => {
                  const Icon = FIELD_ICON_MAP[field.label] || User;
                  const isPhone = field.label === 'Phone';
                  const digits = isPhone ? String(field.value).replace(/\D/g, '') : '';
                  const phoneDisplay = isPhone
                    ? digits.startsWith('91') && digits.length === 12
                      ? `+91 ${digits.slice(2)}`
                      : `+91 ${digits}`
                    : '';
                  const telDigits = isPhone
                    ? digits.startsWith('91') && digits.length === 12
                      ? `+${digits}`
                      : `+91${digits}`
                    : '';

                  return (
                    <div key={field.label} className="profile-info-card__row">
                      <dt className="profile-info-card__key-wrap">
                        <span className="profile-info-card__icon" aria-hidden="true">
                          <Icon size={14} />
                        </span>
                        <span className="profile-info-card__key">{field.label}</span>
                      </dt>

                      <dd
                        className={`profile-info-card__val ${
                          field.isPlaceholder ? 'profile-info-card__val--placeholder' : ''
                        }`}
                      >
                        {isPhone ? (
                          <span className="profile-phone-wrap">
                            <a
                              href={`tel:${telDigits}`}
                              className="profile-phone-link"
                              aria-label={`Call ${phoneDisplay}`}
                            >
                              <IndiaFlagBadge />
                              <span>{phoneDisplay}</span>
                            </a>
                            <button
                              type="button"
                              className={`profile-copy-btn ${
                                phoneCopied ? 'profile-copy-btn--copied' : ''
                              }`}
                              onClick={() => handleCopyPhone(phoneDisplay)}
                              aria-label={phoneCopied ? 'Phone number copied' : 'Copy phone number'}
                              title={phoneCopied ? 'Copied!' : 'Copy phone number'}
                            >
                              {phoneCopied ? <Check size={13} /> : <Copy size={13} />}
                            </button>
                          </span>
                        ) : (
                          field.value
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </aside>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export default About;

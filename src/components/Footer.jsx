import { ArrowRight, ArrowUp, Mail, Phone } from 'lucide-react';
import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa6';
import { useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import Button from './Button';
import { NAV_LINKS, PERSONAL_INFO } from '../data/personalData';
import { CORE_SERVICES } from '../data/servicesData';

const SOCIAL_ICON_MAP = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
};

const ROUTE_FOR_SECTION = {
  projects: '/projects',
  services: '/services',
  contact: '/contact',
};

function Footer({ onNotify, onSelectService }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const year = new Date().getFullYear();
  const rawPhone = (PERSONAL_INFO.phone || '9410687559').replace(/\D/g, '');
  const formattedPhone = `+91 ${rawPhone}`;
  const email = PERSONAL_INFO.email || '';

  const footerNavLinks = NAV_LINKS.filter((link) => link.id !== 'services');

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSocialClick = (event, social) => {
    if (!social.url) {
      event.preventDefault();
      onNotify?.(`Add your ${social.label} URL in src/data/personalData.js.`);
    }
  };

  const handleServiceClick = (event, serviceId) => {
    event.preventDefault();
    if (isHome || location.pathname === '/services') {
      const target = document.getElementById('services');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/services');
    }
    if (onSelectService) onSelectService(serviceId);
  };

  const handleNavClick = (event, id) => {
    event.preventDefault();
    if (isHome) {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    if (ROUTE_FOR_SECTION[id]) {
      navigate(ROUTE_FOR_SECTION[id]);
      return;
    }
    if (id === 'home') {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate(`/#${id}`);
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          {/* Column 1: Brand, Intro & Social Icons */}
          <div className="footer__brand-col">
            <a
              href="#home"
              className="navbar__brand"
              aria-label={`${PERSONAL_INFO.name} — ${PERSONAL_INFO.brandTagline}`}
              onClick={(event) => handleNavClick(event, 'home')}
            >
              <BrandLogo size="footer" />
            </a>

            <p className="footer__intro">{PERSONAL_INFO.footerIntro}</p>

            <div className="footer__follow">
              <span className="footer__follow-label">Follow Me</span>
              <div className="footer__socials">
                {PERSONAL_INFO.socials.map((social) => {
                  const Icon = SOCIAL_ICON_MAP[social.id] || FaGithub;
                  return (
                    <a
                      key={social.id}
                      href={social.url || '#contact'}
                      target={social.url ? '_blank' : undefined}
                      rel={social.url ? 'noopener noreferrer' : undefined}
                      className="footer__social-btn"
                      aria-label={social.label}
                      title={social.label}
                      onClick={(event) => handleSocialClick(event, social)}
                    >
                      <Icon size={17} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Columns 2 & 3: Services + Navigation always kept side by side */}
          <div className="footer__links-pair">
            <div className="footer__services-col">
              <h3 className="footer__heading">Services</h3>
              <ul className="footer__bullet-list">
                {CORE_SERVICES.map((service) => (
                  <li key={service.id}>
                    <a
                      href="#services"
                      className="footer__bullet-link"
                      onClick={(event) => handleServiceClick(event, service.id)}
                    >
                      <span className="footer__bullet-dot" aria-hidden="true" />
                      <span>{service.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer__nav-col">
              <h3 className="footer__heading">Navigation</h3>
              <ul className="footer__bullet-list">
                {footerNavLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      className="footer__bullet-link"
                      onClick={(event) => handleNavClick(event, link.id)}
                    >
                      <span className="footer__bullet-dot" aria-hidden="true" />
                      <span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 4: Glassmorphic Quick Contact Card */}
          <div className="footer__cta-card glass-card">
            <h3 className="footer__cta-title">
              Have a project in mind?
              <span>Let&apos;s build it together.</span>
            </h3>

            <div className="footer__cta-contacts">
              <a
                href={`tel:+91${rawPhone}`}
                className="footer__cta-contact"
                aria-label={`Call ${formattedPhone}`}
              >
                <span className="footer__cta-icon" aria-hidden="true">
                  <Phone size={15} />
                </span>
                <span>{formattedPhone}</span>
              </a>

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="footer__cta-contact"
                  aria-label={`Email ${email}`}
                >
                  <span className="footer__cta-icon" aria-hidden="true">
                    <Mail size={15} />
                  </span>
                  <span>{email}</span>
                </a>
              )}
            </div>

            <Button
              variant="primary"
              size="sm"
              href="#contact"
              className="btn--full"
              iconRight={<ArrowRight size={15} />}
              iconRightClass="btn__icon--arrow"
              onClick={(event) => handleNavClick(event, 'contact')}
            >
              Let&apos;s Talk
            </Button>
          </div>
        </div>

        <div className="footer__bottom">
          <p>
            &copy; {year} {PERSONAL_INFO.name}. All rights reserved.
          </p>
          <button
            type="button"
            className="footer__top-btn"
            onClick={handleBackToTop}
            aria-label="Scroll back to top"
          >
            <ArrowUp size={15} />
            Back to Top
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

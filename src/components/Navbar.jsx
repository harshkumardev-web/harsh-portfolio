import { useEffect, useRef, useState } from 'react';
import {
  Atom,
  ChevronDown,
  Factory,
  Globe,
  Layout,
  LayoutGrid,
  Menu,
  MessageSquare,
  Smartphone,
  TrendingUp,
  Warehouse,
  Wrench,
  X,
} from 'lucide-react';
import Button from './Button';
import ThemeToggle from './ThemeToggle';
import { NAV_LINKS, PERSONAL_INFO } from '../data/personalData';
import { CORE_SERVICES } from '../data/servicesData';

const SERVICE_ICON_MAP = {
  layout: Layout,
  atom: Atom,
  smartphone: Smartphone,
  globe: Globe,
  wrench: Wrench,
  factory: Factory,
  trending: TrendingUp,
  warehouse: Warehouse,
};

function Navbar({ theme, onToggleTheme, onSelectService }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);

  const dropdownRef = useRef(null);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('scroll-locked', menuOpen);
    return () => document.body.classList.remove('scroll-locked');
  }, [menuOpen]);

  // Close desktop Services dropdown on outside click or Escape
  useEffect(() => {
    if (!servicesOpen) return undefined;

    const handlePointerDown = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setServicesOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setServicesOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [servicesOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    const handleResize = () => {
      if (window.innerWidth > 1120) setMenuOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleNavClick = (event, id) => {
    setMenuOpen(false);
    setServicesOpen(false);
    const target = document.getElementById(id);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      setActiveId(id);
    }
  };

  const handleServiceSelect = (event, serviceId) => {
    event.preventDefault();
    setServicesOpen(false);
    setMenuOpen(false);
    setMobileServicesOpen(false);
    setActiveId('services');

    const section = document.getElementById('services');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
    if (serviceId && onSelectService) {
      onSelectService(serviceId);
    }
  };

  const handleMouseEnter = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setServicesOpen(true);
  };

  const handleMouseLeave = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setServicesOpen(false);
    }, 150);
  };

  return (
    <>
      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar__inner">
          <a
            href="#home"
            className="navbar__brand"
            onClick={(event) => handleNavClick(event, 'home')}
          >
            <span className="navbar__logo-mark" aria-hidden="true">
              {PERSONAL_INFO.brandInitials}
            </span>
            <span className="navbar__brand-text">
              {PERSONAL_INFO.name}
              <span className="navbar__brand-dot">.</span>
            </span>
          </a>

          <nav className="navbar__links" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              if (link.hasDropdown) {
                const isActive = activeId === link.id || servicesOpen;
                return (
                  <div
                    key={link.id}
                    ref={dropdownRef}
                    className="nav-dropdown"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <button
                      type="button"
                      className={`navbar__link navbar__link--dropdown ${
                        isActive ? 'navbar__link--active' : ''
                      }`}
                      aria-expanded={servicesOpen}
                      aria-haspopup="menu"
                      aria-controls="services-desktop-dropdown"
                      onClick={() => setServicesOpen((prev) => !prev)}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowDown') {
                          event.preventDefault();
                          setServicesOpen(true);
                        }
                      }}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        size={13}
                        className={`nav-dropdown__chevron ${
                          servicesOpen ? 'nav-dropdown__chevron--open' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <div
                      id="services-desktop-dropdown"
                      role="menu"
                      aria-label="Services menu"
                      className={`nav-dropdown__panel ${
                        servicesOpen ? 'nav-dropdown__panel--open' : ''
                      }`}
                    >
                      <a
                        href="#services"
                        role="menuitem"
                        className="nav-dropdown__overview"
                        tabIndex={servicesOpen ? 0 : -1}
                        onClick={(event) => handleServiceSelect(event, null)}
                      >
                        <span className="nav-dropdown__overview-icon" aria-hidden="true">
                          <LayoutGrid size={15} />
                        </span>
                        <span className="nav-dropdown__overview-copy">
                          <span className="nav-dropdown__overview-title">
                            All Services Overview
                          </span>
                          <span className="nav-dropdown__overview-sub">
                            Frontend, React &amp; custom ERP / CRM solutions
                          </span>
                        </span>
                      </a>

                      <div className="nav-dropdown__divider" role="separator" />

                      <div className="nav-dropdown__grid">
                        {CORE_SERVICES.map((service) => {
                          const Icon = SERVICE_ICON_MAP[service.iconKey] || Layout;
                          return (
                            <a
                              key={service.id}
                              href="#services"
                              role="menuitem"
                              className="nav-dropdown__item"
                              tabIndex={servicesOpen ? 0 : -1}
                              onClick={(event) => handleServiceSelect(event, service.id)}
                            >
                              <span className="nav-dropdown__item-icon" aria-hidden="true">
                                <Icon size={15} />
                              </span>
                              <span className="nav-dropdown__item-text">
                                <span className="nav-dropdown__item-title">
                                  {service.title}
                                </span>
                                {service.badge && (
                                  <span className="nav-dropdown__pill">{service.badge}</span>
                                )}
                              </span>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <a
                  key={link.id}
                  href={link.href}
                  className={`navbar__link ${activeId === link.id ? 'navbar__link--active' : ''}`}
                  aria-current={activeId === link.id ? 'page' : undefined}
                  onClick={(event) => handleNavClick(event, link.id)}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="navbar__actions">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <Button
              variant="primary"
              size="sm"
              href="#contact"
              className="navbar__cta"
              iconLeft={<MessageSquare size={15} />}
              onClick={(event) => handleNavClick(event, 'contact')}
            >
              Let&apos;s Talk
            </Button>
            <button
              type="button"
              className="navbar__menu-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-backdrop ${menuOpen ? 'mobile-backdrop--open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="mobile-navigation-drawer"
        className={`mobile-drawer ${menuOpen ? 'mobile-drawer--open' : ''}`}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        <div className="mobile-drawer__header">
          <span className="navbar__brand">
            <span className="navbar__logo-mark" aria-hidden="true">
              {PERSONAL_INFO.brandInitials}
            </span>
            <span className="navbar__brand-text">
              {PERSONAL_INFO.name}
              <span className="navbar__brand-dot">.</span>
            </span>
          </span>
          <button
            type="button"
            className="mobile-drawer__close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="mobile-drawer__links" aria-label="Mobile menu links">
          {NAV_LINKS.map((link) => {
            if (link.hasDropdown) {
              return (
                <div key={link.id} className="mobile-accordion">
                  <button
                    type="button"
                    className={`mobile-drawer__link mobile-accordion__trigger ${
                      activeId === link.id ? 'mobile-drawer__link--active' : ''
                    }`}
                    aria-expanded={mobileServicesOpen}
                    aria-controls="mobile-services-submenu"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={() => setMobileServicesOpen((prev) => !prev)}
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      size={16}
                      className={`nav-dropdown__chevron ${
                        mobileServicesOpen ? 'nav-dropdown__chevron--open' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    id="mobile-services-submenu"
                    className={`mobile-accordion__panel ${
                      mobileServicesOpen ? 'mobile-accordion__panel--open' : ''
                    }`}
                    aria-hidden={!mobileServicesOpen}
                  >
                    <div className="mobile-accordion__inner">
                      <a
                        href="#services"
                        className="mobile-accordion__item mobile-accordion__item--overview"
                        tabIndex={menuOpen && mobileServicesOpen ? 0 : -1}
                        onClick={(event) => handleServiceSelect(event, null)}
                      >
                        <LayoutGrid size={14} aria-hidden="true" />
                        <span>All Services Overview</span>
                      </a>

                      {CORE_SERVICES.map((service) => {
                        const Icon = SERVICE_ICON_MAP[service.iconKey] || Layout;
                        return (
                          <a
                            key={service.id}
                            href="#services"
                            className="mobile-accordion__item"
                            tabIndex={menuOpen && mobileServicesOpen ? 0 : -1}
                            onClick={(event) => handleServiceSelect(event, service.id)}
                          >
                            <Icon size={14} aria-hidden="true" />
                            <span>{service.title}</span>
                            {service.badge && (
                              <span className="nav-dropdown__pill">{service.badge}</span>
                            )}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <a
                key={link.id}
                href={link.href}
                className={`mobile-drawer__link ${
                  activeId === link.id ? 'mobile-drawer__link--active' : ''
                }`}
                tabIndex={menuOpen ? 0 : -1}
                onClick={(event) => handleNavClick(event, link.id)}
              >
                <span>{link.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="mobile-drawer__footer">
          <div className="mobile-drawer__theme-row">
            <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
          <Button
            variant="primary"
            href="#contact"
            iconLeft={<MessageSquare size={16} />}
            onClick={(event) => handleNavClick(event, 'contact')}
            tabIndex={menuOpen ? 0 : -1}
          >
            Let&apos;s Talk
          </Button>
        </div>
      </aside>
    </>
  );
}

export default Navbar;

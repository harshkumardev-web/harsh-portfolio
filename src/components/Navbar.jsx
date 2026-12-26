import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Atom,
  Building2,
  ChevronDown,
  Factory,
  Globe,
  Layers,
  Layout,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  MessageSquare,
  Palette,
  RefreshCw,
  Rocket,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Warehouse,
  Wrench,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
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
  building: Building2,
  layers: Layers,
  shoppingBag: ShoppingBag,
  refresh: RefreshCw,
  rocket: Rocket,
  dashboard: LayoutDashboard,
  palette: Palette,
};

const ROUTE_FOR_SECTION = {
  projects: '/projects',
  services: '/services',
  contact: '/contact',
};

function Navbar({ theme, onToggleTheme, onSelectService }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const dropdownRef = useRef(null);
  const closeTimerRef = useRef(null);
  const navLinksRef = useRef(null);
  const itemRefs = useRef({});

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Deterministic scroll-spy on "/" and route sync on dedicated pages (/projects, /services, /contact)
  useEffect(() => {
    if (!isHome) {
      const routeId = location.pathname.replace(/^\//, '');
      setActiveId(routeId || 'home');
      return undefined;
    }

    const sectionIds = NAV_LINKS.map((link) => link.id);
    let rafId = null;

    const updateActiveSection = () => {
      rafId = null;
      const scrollY = window.scrollY;
      if (scrollY < 90) {
        setActiveId('home');
        return;
      }

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0 && scrollY >= maxScroll - 48) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      const probeY = 128;
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probeY) {
          current = id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isHome, location.pathname]);

  // Measure active desktop nav button/link for GPU-transformed gliding indicator pill
  useEffect(() => {
    const updatePill = () => {
      const container = navLinksRef.current;
      const target = itemRefs.current[activeId];
      if (!container || !target || container.offsetParent === null) {
        setPillStyle((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }));
        return;
      }

      const cRect = container.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const nextLeft = Math.round((tRect.left - cRect.left) * 10) / 10;
      const nextWidth = Math.round(tRect.width * 10) / 10;
      setPillStyle({ left: nextLeft, width: nextWidth, opacity: 1 });
    };

    updatePill();
    const rafId = window.requestAnimationFrame(updatePill);
    window.addEventListener('resize', updatePill, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(updatePill).catch(() => {});
    }
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updatePill);
    };
  }, [activeId]);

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
      if (window.innerWidth > 1180) setMenuOpen(false);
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
    event.preventDefault();
    setMenuOpen(false);
    setServicesOpen(false);

    if (isHome) {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        setActiveId(id);
        return;
      }
    }

    if (ROUTE_FOR_SECTION[id]) {
      navigate(ROUTE_FOR_SECTION[id]);
      setActiveId(id);
      return;
    }

    if (id === 'home') {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveId('home');
      return;
    }

    navigate(`/#${id}`);
    setActiveId(id);
  };

  const handleServiceSelect = (event, serviceId) => {
    event.preventDefault();
    setServicesOpen(false);
    setMenuOpen(false);
    setMobileServicesOpen(false);
    setActiveId('services');

    if (isHome || location.pathname === '/services') {
      const section = document.getElementById('services');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate('/services');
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
            aria-label={`${PERSONAL_INFO.name} — ${PERSONAL_INFO.brandTagline}`}
            onClick={(event) => handleNavClick(event, 'home')}
          >
            <BrandLogo size="header" />
          </a>

          <nav ref={navLinksRef} className="navbar__links" aria-label="Primary navigation">
            <span
              className="navbar__active-pill"
              aria-hidden="true"
              style={{
                width: `${pillStyle.width}px`,
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                opacity: pillStyle.opacity,
              }}
            />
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
                      ref={(el) => {
                        if (el) itemRefs.current[link.id] = el;
                      }}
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
                  ref={(el) => {
                    if (el) itemRefs.current[link.id] = el;
                  }}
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
            <BrandLogo size="header" />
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

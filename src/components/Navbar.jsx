import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, MessageSquare, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import Button from './Button';
import ThemeToggle from './ThemeToggle';
import { NAV_LINKS, PERSONAL_INFO } from '../data/personalData';

const ROUTE_FOR_SECTION = {
  projects: '/projects',
  contact: '/contact',
};

function Navbar({ theme, onToggleTheme }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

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

  // Deterministic scroll-spy on "/" and route sync on dedicated pages (/projects, /contact)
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

  const handleNavClick = (event, id) => {
    event.preventDefault();
    setMenuOpen(false);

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
            {NAV_LINKS.map((link) => (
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
            ))}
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
          {NAV_LINKS.map((link) => (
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
          ))}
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

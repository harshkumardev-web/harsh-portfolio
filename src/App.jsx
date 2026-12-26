import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Footer from './components/Footer';
import GalaxyBackground from './components/GalaxyBackground';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import Toast from './components/Toast';
import About from './sections/About';
import Certificates from './sections/Certificates';
import Collaboration from './sections/Collaboration';
import Contact from './sections/Contact';
import Experience from './sections/Experience';
import Freelance from './sections/Freelance';
import Hero from './sections/Hero';
import Projects from './sections/Projects';
import Services from './sections/Services';
import Skills from './sections/Skills';
import WhyWorkWithMe from './sections/WhyWorkWithMe';
import WorkProcess from './sections/WorkProcess';

const THEME_STORAGE_KEY = 'hk-portfolio-theme';

const ROUTE_TITLES = {
  '/': 'Harsh Kumar | Frontend / React Developer in Ghaziabad, India',
  '/projects': 'Projects | Harsh Kumar — Frontend / React Developer',
  '/services': 'Freelance Services | Harsh Kumar — Web & ERP/CRM UI Developer',
  '/contact': "Let's Talk | Contact Harsh Kumar",
};

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors in private contexts.
  }
  return 'light';
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [theme, setTheme] = useState(getInitialTheme);
  const [toastMessage, setToastMessage] = useState('');
  const [contactPrefill, setContactPrefill] = useState('');
  const [servicePrefill, setServicePrefill] = useState('');
  const [highlightedServiceId, setHighlightedServiceId] = useState('');
  const timerRef = useRef(null);
  const serviceTimerRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#06040f' : '#faf9fe');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors.
    }
  }, [theme]);

  useEffect(() => {
    document.title = ROUTE_TITLES[location.pathname] || ROUTE_TITLES['/'];

    if (location.hash) {
      const targetId = location.hash.slice(1);
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return () => clearTimeout(timer);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
    return undefined;
  }, [location.pathname, location.hash]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (serviceTimerRef.current) clearTimeout(serviceTimerRef.current);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3800);
  }, []);

  const dismissToast = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToastMessage('');
  }, []);

  const navigateToContact = useCallback(
    (subject = '', service = '') => {
      if (subject) setContactPrefill(subject);
      if (service) setServicePrefill(service);

      if (location.pathname === '/' || location.pathname === '/contact') {
        const target = document.getElementById('contact');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      navigate('/contact');
    },
    [location.pathname, navigate]
  );

  const handleHireClick = useCallback(() => {
    navigateToContact('Freelance Website Inquiry', 'Website Development');
  }, [navigateToContact]);

  const handleRequestQuote = useCallback(
    (service) => {
      navigateToContact(
        `Quote Request: ${service.title}`,
        service.contactService || 'Website Development'
      );
    },
    [navigateToContact]
  );

  const clearPrefill = useCallback(() => {
    setContactPrefill('');
    setServicePrefill('');
  }, []);

  const handleSelectService = useCallback((serviceId) => {
    setHighlightedServiceId(serviceId);
    if (serviceTimerRef.current) clearTimeout(serviceTimerRef.current);
    serviceTimerRef.current = setTimeout(() => {
      setHighlightedServiceId('');
    }, 2400);
  }, []);

  const handleHeroNavigate = useCallback(
    (sectionId) => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      navigate(`/#${sectionId}`);
    },
    [navigate]
  );

  return (
    <div className="app-shell">
      <GalaxyBackground />
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectService={handleSelectService}
      />

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Hero onNotify={showToast} onNavigateSection={handleHeroNavigate} />
                <About onNotify={showToast} />
                <Experience />
                <Skills />
                <Projects onNotify={showToast} />
                <Freelance onHireClick={handleHireClick} onNotify={showToast} />
                <Services
                  highlightedServiceId={highlightedServiceId}
                  onRequestQuote={handleRequestQuote}
                />
                <WhyWorkWithMe />
                <WorkProcess />
                <Certificates />
                <Collaboration onStartProject={handleHireClick} />
                <Contact
                  prefillSubject={contactPrefill}
                  prefillService={servicePrefill}
                  onClearPrefill={clearPrefill}
                  onNotify={showToast}
                />
              </>
            }
          />
          <Route
            path="/projects"
            element={
              <div className="pt-[var(--navbar-height)]">
                <Projects onNotify={showToast} defaultShowAll />
                <Freelance onHireClick={handleHireClick} onNotify={showToast} />
                <Collaboration onStartProject={handleHireClick} />
              </div>
            }
          />
          <Route
            path="/services"
            element={
              <div className="pt-[var(--navbar-height)]">
                <Services
                  highlightedServiceId={highlightedServiceId}
                  onRequestQuote={handleRequestQuote}
                />
                <WhyWorkWithMe />
                <WorkProcess />
                <Collaboration onStartProject={handleHireClick} />
              </div>
            }
          />
          <Route
            path="/contact"
            element={
              <div className="pt-[var(--navbar-height)]">
                <Contact
                  prefillSubject={contactPrefill}
                  prefillService={servicePrefill}
                  onClearPrefill={clearPrefill}
                  onNotify={showToast}
                />
              </div>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer onNotify={showToast} onSelectService={handleSelectService} />
      <ScrollToTop />
      <Toast message={toastMessage} onClose={dismissToast} />
    </div>
  );
}

export default App;

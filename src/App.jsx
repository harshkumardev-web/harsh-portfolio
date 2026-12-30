import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Footer from './components/Footer';
import GalaxyBackground from './components/GalaxyBackground';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import Toast from './components/Toast';
import About from './sections/About';
import Certificates from './sections/Certificates';
import Contact from './sections/Contact';
import Experience from './sections/Experience';
import Hero from './sections/Hero';
import Projects from './sections/Projects';
import Skills from './sections/Skills';

const THEME_STORAGE_KEY = 'hk-portfolio-theme';

const ROUTE_TITLES = {
  '/': 'Harsh Kumar | Frontend / React Developer — Ghaziabad Lal Kuan',
  '/projects': 'Projects | Harsh Kumar — Frontend / React Developer',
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
  const timerRef = useRef(null);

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

  const clearPrefill = useCallback(() => {
    setContactPrefill('');
    setServicePrefill('');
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
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Hero onNotify={showToast} onNavigateSection={handleHeroNavigate} />
                <About />
                <Experience />
                <Skills />
                <Projects onNotify={showToast} />
                <Certificates />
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

      <Footer onNotify={showToast} />
      <ScrollToTop />
      <Toast message={toastMessage} onClose={dismissToast} />
    </div>
  );
}

export default App;

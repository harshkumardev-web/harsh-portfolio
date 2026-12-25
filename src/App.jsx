import { useCallback, useEffect, useRef, useState } from 'react';
import Footer from './components/Footer';
import GalaxyBackground from './components/GalaxyBackground';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import Toast from './components/Toast';
import About from './sections/About';
import Certificates from './sections/Certificates';
import Contact from './sections/Contact';
import Experience from './sections/Experience';
import Freelance from './sections/Freelance';
import Hero from './sections/Hero';
import Projects from './sections/Projects';
import Services from './sections/Services';
import Skills from './sections/Skills';

const THEME_STORAGE_KEY = 'hk-portfolio-theme';

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors in private contexts.
  }
  return 'dark';
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [toastMessage, setToastMessage] = useState('');
  const [contactPrefill, setContactPrefill] = useState('');
  const [highlightedServiceId, setHighlightedServiceId] = useState('');
  const timerRef = useRef(null);
  const serviceTimerRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#05030d' : '#faf8ff');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors.
    }
  }, [theme]);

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

  const handleHireClick = useCallback(() => {
    setContactPrefill('Freelance Website Inquiry');
    const target = document.getElementById('contact');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const clearPrefill = useCallback(() => {
    setContactPrefill('');
  }, []);

  const handleSelectService = useCallback((serviceId) => {
    setHighlightedServiceId(serviceId);
    if (serviceTimerRef.current) clearTimeout(serviceTimerRef.current);
    serviceTimerRef.current = setTimeout(() => {
      setHighlightedServiceId('');
    }, 2400);
  }, []);

  return (
    <div className="app-shell">
      <GalaxyBackground />
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectService={handleSelectService}
      />

      <main className="main-content">
        <Hero onNotify={showToast} />
        <About onNotify={showToast} />
        <Skills />
        <Projects onNotify={showToast} />
        <Certificates />
        <Experience />
        <Freelance onHireClick={handleHireClick} onNotify={showToast} />
        <Services highlightedServiceId={highlightedServiceId} />
        <Contact
          prefillSubject={contactPrefill}
          onClearPrefill={clearPrefill}
          onNotify={showToast}
        />
      </main>

      <Footer onNotify={showToast} onSelectService={handleSelectService} />
      <ScrollToTop />
      <Toast message={toastMessage} onClose={dismissToast} />
    </div>
  );
}

export default App;

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  Globe,
  Maximize2,
  Monitor,
  Pause,
  Play,
  Rocket,
  Smartphone,
  Sparkles,
  Tablet,
  X,
  Zap,
} from 'lucide-react';

const AUTO_CYCLE_MS = 6000;

const DEVICE_MODES = [
  { id: 'desktop', label: 'Desktop', width: '780px', icon: Monitor },
  { id: 'tablet', label: 'Tablet', width: '580px', icon: Tablet },
  { id: 'mobile', label: 'Mobile', width: '320px', icon: Smartphone },
];

const SLIDE_VARIANTS = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 48 : -48,
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -48 : 48,
    scale: 0.985,
  }),
};

function InteractiveShowcase({ projects, onNotify }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [device, setDevice] = useState('desktop');
  const [is3D, setIs3D] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [imgErrors, setImgErrors] = useState({});
  const [isInView, setIsInView] = useState(true);

  const wrapperRef = useRef(null);
  const thumbRowRef = useRef(null);
  const stageRef = useRef(null);

  // Smooth spring values for real 3D Device Preview pointer tilt
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 170, damping: 20, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 170, damping: 20, mass: 0.6 });

  const total = projects.length;
  const current = projects[activeIndex] || projects[0];
  const activeDevice = DEVICE_MODES.find((d) => d.id === device) || DEVICE_MODES[0];
  const hasImage = Boolean(current?.image) && !imgErrors[current.id];
  const isPaused = isHovered || !autoPlay || fullscreenOpen || !isInView;

  const goToIndex = useCallback(
    (nextIdx, customDir) => {
      const normalized = (nextIdx + total) % total;
      if (normalized === activeIndex) return;
      setDirection(customDir ?? (normalized > activeIndex ? 1 : -1));
      setActiveIndex(normalized);
    },
    [activeIndex, total]
  );

  const handlePrev = useCallback(() => {
    goToIndex(activeIndex - 1, -1);
  }, [activeIndex, goToIndex]);

  const handleNext = useCallback(() => {
    goToIndex(activeIndex + 1, 1);
  }, [activeIndex, goToIndex]);

  // Auto-cycle every 6s when not hovered, paused, or in lightbox
  useEffect(() => {
    if (isPaused || total <= 1) return undefined;
    const timer = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_CYCLE_MS);
    return () => clearInterval(timer);
  }, [isPaused, total]);

  // Set default isometric pose when toggling 3D mode
  useEffect(() => {
    if (is3D) {
      rawRotateX.set(7);
      rawRotateY.set(-8);
    } else {
      rawRotateX.set(0);
      rawRotateY.set(0);
    }
  }, [is3D, rawRotateX, rawRotateY]);

  // Pause auto-cycle whenever Interactive Client Showcases is scrolled out of view
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  // Keep active thumbnail visible using horizontal-only container scroll (never scrolls window vertically)
  useEffect(() => {
    if (!isInView) return;
    const row = thumbRowRef.current;
    if (!row || row.scrollWidth <= row.clientWidth) return;

    const activeBtn = row.querySelector(`[data-thumb-idx="${activeIndex}"]`);
    if (!activeBtn) return;

    const rowRect = row.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const btnLeft = btnRect.left - rowRect.left + row.scrollLeft;
    const btnRight = btnLeft + btnRect.width;
    const viewLeft = row.scrollLeft;
    const viewRight = viewLeft + row.clientWidth;

    if (btnLeft < viewLeft) {
      row.scrollTo({ left: Math.max(0, btnLeft - 8), behavior: 'smooth' });
    } else if (btnRight > viewRight) {
      row.scrollTo({ left: btnRight - row.clientWidth + 8, behavior: 'smooth' });
    }
  }, [activeIndex, isInView]);

  // Lightbox Escape / keyboard lock
  useEffect(() => {
    if (!fullscreenOpen) return undefined;
    document.body.classList.add('scroll-locked');

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setFullscreenOpen(false);
      if (event.key === 'ArrowRight') handleNext();
      if (event.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('scroll-locked');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [fullscreenOpen, handleNext, handlePrev]);

  const handleStagePointerMove = (event) => {
    if (!is3D || event.pointerType !== 'mouse') return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(px * 16);
    rawRotateX.set(-py * 12);
  };

  const handleStagePointerLeave = () => {
    setIsHovered(false);
    if (is3D) {
      rawRotateX.set(7);
      rawRotateY.set(-8);
    }
  };

  const handleTheaterKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  const handleSourceClick = (event) => {
    if (!current.githubUrl) {
      event.preventDefault();
      onNotify?.(`Source code for "${current.shortTitle || current.title}" is private or not linked yet.`);
    }
  };

  const handleLaunchClick = (event) => {
    if (!current.liveUrl) {
      event.preventDefault();
      if (hasImage) {
        setFullscreenOpen(true);
      } else {
        onNotify?.(`Live URL for "${current.title}" is not added yet.`);
      }
    }
  };

  if (!current) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div ref={wrapperRef} className="showcase-wrapper">
        {/* Header */}
        <div className="showcase-header">
          <span className="showcase-badge">
            <Zap size={13} aria-hidden="true" />
            <span>IMMERSIVE FREELANCE GALLERY</span>
          </span>
          <h3 className="showcase-title">Interactive Client Showcases</h3>
          <p className="showcase-subtitle">
            Explore live interactive previews, responsive views, and production-ready freelance client projects.
          </p>
        </div>

        {/* Central Theater View */}
        <div
          ref={stageRef}
          className={`showcase-stage ${is3D ? 'showcase-stage--3d' : ''}`}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Interactive client project showcase"
          onKeyDown={handleTheaterKeyDown}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleStagePointerLeave}
          onPointerMove={handleStagePointerMove}
        >
          <div className="showcase-ambient" aria-hidden="true" />

          {/* Floating Prev / Next Glass Arrows */}
          {total > 1 && (
            <>
              <button
                type="button"
                className="showcase-arrow showcase-arrow--prev"
                onClick={handlePrev}
                aria-label="Previous client project"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                className="showcase-arrow showcase-arrow--next"
                onClick={handleNext}
                aria-label="Next client project"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}

          {/* Browser / Device Mockup Frame (with animated responsive width + 3D perspective) */}
          <motion.div
            className="showcase-theater-tilt"
            style={{
              rotateX,
              rotateY,
              transformPerspective: 1500,
              transformStyle: 'preserve-3d',
            }}
          >
            <motion.div
              className={`showcase-browser glass-card ${is3D ? 'showcase-browser--3d' : ''}`}
              animate={{
                maxWidth: activeDevice.width,
              }}
              transition={{ type: 'spring', stiffness: 210, damping: 28 }}
            >
              {/* Browser Top Bar */}
              <div className="showcase-topbar">
                <div className="showcase-topbar__left">
                  <div className="showcase-dots" aria-hidden="true">
                    <span className="showcase-dot showcase-dot--red" />
                    <span className="showcase-dot showcase-dot--yellow" />
                    <span className="showcase-dot showcase-dot--green" />
                  </div>
                  <span className="showcase-tab">Live Website Preview</span>
                </div>

                {/* Dynamic Live URL Pill */}
                <div className="showcase-url" title={current.liveUrl || 'Local preview'}>
                  <Globe size={13} aria-hidden="true" />
                  <span className="showcase-url__text">
                    {current.liveUrl || 'https://client.portfolio-demo.com'}
                  </span>
                </div>

                {/* Device View Switcher + Live Status */}
                <div className="showcase-topbar__right">
                  <div
                    className="showcase-device-toggle"
                    role="group"
                    aria-label="Preview device size"
                  >
                    {DEVICE_MODES.map((mode) => {
                      const ModeIcon = mode.icon;
                      const isActive = device === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          className={`showcase-device-btn ${
                            isActive ? 'showcase-device-btn--active' : ''
                          }`}
                          onClick={() => setDevice(mode.id)}
                          aria-pressed={isActive}
                          aria-label={`${mode.label} view`}
                          title={`${mode.label} view`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="showcaseDevicePill"
                              className="showcase-device-btn__bg"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            />
                          )}
                          <ModeIcon size={14} className="showcase-device-btn__icon" />
                        </button>
                      );
                    })}
                  </div>

                  <span className="showcase-live-badge">
                    <span className="showcase-live-dot" aria-hidden="true" />
                    <span>Interactive Live View</span>
                  </span>
                </div>
              </div>

              {/* Central Viewport */}
              <div className={`showcase-viewport showcase-viewport--${device}`}>
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={current.id}
                    custom={direction}
                    variants={SLIDE_VARIANTS}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="showcase-slide"
                  >
                    {hasImage ? (
                      <div className="showcase-media">
                        <img
                          src={current.image}
                          alt={`${current.title} preview`}
                          loading="lazy"
                          decoding="async"
                          className="showcase-media__img"
                          onError={() =>
                            setImgErrors((prev) => ({ ...prev, [current.id]: true }))
                          }
                        />
                        <button
                          type="button"
                          className="showcase-expand-btn"
                          onClick={() => setFullscreenOpen(true)}
                          aria-label={`Open full preview of ${current.title}`}
                          title="Full-screen preview"
                        >
                          <Maximize2 size={15} />
                        </button>
                      </div>
                    ) : (
                      <div className="showcase-fallback">
                        <Globe size={34} />
                        <span>Preview image unavailable</span>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom Info Panel */}
              <div className="showcase-info">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`info-${current.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="showcase-info__copy"
                  >
                    <div className="showcase-info__meta">
                      <span className="showcase-counter">
                        CLIENT PROJECT &bull; {activeIndex + 1} OF {total}
                      </span>
                      {current.badge && (
                        <span className="showcase-info__badge">{current.badge}</span>
                      )}
                    </div>

                    <h4 className="showcase-info__title">{current.title}</h4>
                    <p className="showcase-info__desc">{current.description}</p>

                    <div className="tech-tags" aria-label="Technologies used">
                      {current.techStack.map((tech) => (
                        <span key={tech} className="tech-tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="showcase-actions">
                  <a
                    href={current.liveUrl || '#freelance'}
                    target={current.liveUrl ? '_blank' : undefined}
                    rel={current.liveUrl ? 'noopener noreferrer' : undefined}
                    className="btn btn--primary btn--sm"
                    onClick={handleLaunchClick}
                  >
                    <Rocket size={15} aria-hidden="true" />
                    <span>Launch Live Demo</span>
                  </a>

                  <a
                    href={current.githubUrl || '#freelance'}
                    target={current.githubUrl ? '_blank' : undefined}
                    rel={current.githubUrl ? 'noopener noreferrer' : undefined}
                    className="btn btn--secondary btn--sm"
                    onClick={handleSourceClick}
                  >
                    <Code2 size={15} aria-hidden="true" />
                    <span>View Source Code</span>
                  </a>

                  <button
                    type="button"
                    className={`showcase-3d-btn ${is3D ? 'showcase-3d-btn--active' : ''}`}
                    onClick={() => setIs3D((prev) => !prev)}
                    aria-pressed={is3D}
                  >
                    <Sparkles size={15} aria-hidden="true" />
                    <span>{is3D ? 'Exit 3D View' : '3D Device Preview'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Horizontal Thumbnail Ribbon */}
        <div className="showcase-ribbon-head">
          <span className="showcase-ribbon-label">
            Select a project preview
          </span>
          <button
            type="button"
            className="showcase-autoplay-btn"
            onClick={() => setAutoPlay((prev) => !prev)}
            aria-label={autoPlay ? 'Pause auto-slide' : 'Resume auto-slide'}
          >
            {autoPlay ? <Pause size={13} /> : <Play size={13} />}
            <span>{autoPlay ? (isHovered ? 'Paused on Hover' : 'Auto-Cycle On') : 'Auto-Cycle Off'}</span>
          </button>
        </div>

        <div
          ref={thumbRowRef}
          className="showcase-thumbs"
          role="tablist"
          aria-label="Client project thumbnails"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {projects.map((project, idx) => {
            const isActive = idx === activeIndex;
            const thumbOk = Boolean(project.image) && !imgErrors[project.id];
            return (
              <button
                key={project.id}
                type="button"
                role="tab"
                data-thumb-idx={idx}
                aria-selected={isActive}
                className={`showcase-thumb ${isActive ? 'showcase-thumb--active' : ''}`}
                onClick={() => goToIndex(idx)}
              >
                <div className="showcase-thumb__media">
                  {thumbOk ? (
                    <img
                      src={project.image}
                      alt={project.shortTitle || project.title}
                      loading="lazy"
                      decoding="async"
                      className="showcase-thumb__img"
                    />
                  ) : (
                    <div className="showcase-thumb__fallback">
                      <Globe size={18} />
                    </div>
                  )}
                  {project.badge && (
                    <span className="showcase-thumb__badge">{project.badge}</span>
                  )}
                </div>

                <div className="showcase-thumb__body">
                  <span className="showcase-thumb__title">
                    {project.shortTitle || project.title}
                  </span>
                  {project.subtitle && (
                    <span className="showcase-thumb__sub">{project.subtitle}</span>
                  )}
                </div>

                {isActive && !isPaused && total > 1 && (
                  <motion.span
                    key={`progress-${activeIndex}`}
                    className="showcase-thumb__progress"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: AUTO_CYCLE_MS / 1000, ease: 'linear' }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Full-Screen Screenshot Lightbox */}
        <AnimatePresence>
          {fullscreenOpen && hasImage && (
            <motion.div
              className="modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="showcase-fullscreen-title"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFullscreenOpen(false)}
            >
              <motion.div
                className="modal-dialog"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                onClick={(event) => event.stopPropagation()}
              >
                <div className="modal-header">
                  <div>
                    <h3 id="showcase-fullscreen-title" className="modal-title">
                      {current.title}
                    </h3>
                    <p className="modal-subtitle">
                      {current.liveUrl || current.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="modal-close"
                    onClick={() => setFullscreenOpen(false)}
                    aria-label="Close full-screen preview"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="modal-stage">
                  {total > 1 && (
                    <button
                      type="button"
                      className="modal-nav-btn modal-nav-btn--prev"
                      onClick={handlePrev}
                      aria-label="Previous project preview"
                    >
                      <ChevronLeft size={20} />
                    </button>
                  )}

                  <img
                    src={current.image}
                    alt={`${current.title} full screen screenshot`}
                    decoding="async"
                    className="modal-stage__img"
                  />

                  {total > 1 && (
                    <button
                      type="button"
                      className="modal-nav-btn modal-nav-btn--next"
                      onClick={handleNext}
                      aria-label="Next project preview"
                    >
                      <ChevronRight size={20} />
                    </button>
                  )}
                </div>

                <div className="modal-footer">
                  <span>{current.subtitle}</span>
                  <span>
                    {activeIndex + 1} / {total}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default InteractiveShowcase;

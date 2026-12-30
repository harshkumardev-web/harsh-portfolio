import { lazy, Suspense, useCallback, useState } from 'react';
import { Eye, Pause, Play } from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import { CERTIFICATES_DATA } from '../data/certificatesData';

const CertificateModal = lazy(() => import('../components/CertificateModal'));

// Offset Row 2 order so identical certificates never stack directly above each other
const ROW_TOP = CERTIFICATES_DATA;
const ROW_BOTTOM = [
  ...CERTIFICATES_DATA.slice(Math.ceil(CERTIFICATES_DATA.length / 2)),
  ...CERTIFICATES_DATA.slice(0, Math.ceil(CERTIFICATES_DATA.length / 2)),
];

const TILE_ACCENTS = ['#7c3aed', '#6366f1', '#8b5cf6', '#9333ea', '#6d28d9', '#a855f7'];

function CertMarqueeRow({ items, direction = 'forward', paused = false, onOpen, label }) {
  const renderGroup = (isDuplicate = false) => (
    <div className="cert-marquee__group" aria-hidden={isDuplicate ? 'true' : undefined}>
      {items.map((certificate, idx) => {
        const accent = TILE_ACCENTS[idx % TILE_ACCENTS.length];
        return (
          <button
            key={`${isDuplicate ? 'dup' : 'orig'}-${certificate.id}`}
            type="button"
            className="cert-tile"
            style={{ '--cert-accent': accent }}
            onClick={() => onOpen(certificate)}
            tabIndex={isDuplicate ? -1 : undefined}
            aria-label={isDuplicate ? undefined : `View ${certificate.title}`}
            title={certificate.title}
          >
            <img
              src={certificate.image}
              alt={isDuplicate ? '' : `${certificate.title} certificate`}
              className="cert-tile__img"
              loading="lazy"
              decoding="async"
            />
            <span className="cert-tile__overlay" aria-hidden="true">
              <span className="cert-tile__caption">{certificate.title}</span>
              <span className="cert-tile__zoom">
                <Eye size={13} />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className={`cert-marquee ${paused ? 'cert-marquee--paused' : ''}`.trim()}
      aria-label={label}
    >
      <div
        className={`cert-marquee__track ${
          direction === 'reverse' ? 'cert-marquee__track--reverse' : 'cert-marquee__track--forward'
        }`}
      >
        {renderGroup(false)}
        {renderGroup(true)}
      </div>
    </div>
  );
}

function Certificates() {
  const [activeIndex, setActiveIndex] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  const handleOpen = useCallback((certificate) => {
    const idx = CERTIFICATES_DATA.findIndex((item) => item.id === certificate.id);
    if (idx !== -1) setActiveIndex(idx);
  }, []);

  const handleClose = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const effectivePaused = isPaused || activeIndex !== null;

  return (
    <section id="certificates" className="section py-8 md:py-11" aria-label="Certificates and achievements">
      <div className="container">
        <ScrollReveal>
          <div className="flex flex-col items-center text-center mb-4 md:mb-5">
            <span className="section-eyebrow inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-2 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
              Credentials
            </span>
            <h2 className="font-display text-[clamp(1.42rem,2.2vw,1.82rem)] font-bold leading-tight tracking-[-0.025em] gradient-text">
              Certificates &amp; Achievements
            </h2>
            <span
              className="mt-1.5 h-[3px] w-14 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
            <p className="mt-2 max-w-[540px] text-[0.76rem] md:text-[0.82rem] leading-[1.42] text-[var(--text-secondary)]">
              Hover to pause or tap any certificate to view it full size.
            </p>
          </div>
        </ScrollReveal>

        <div className="cert-marquee-stack">
          <ScrollReveal direction="left" delay={40}>
            <CertMarqueeRow
              items={ROW_TOP}
              direction="forward"
              paused={effectivePaused}
              onOpen={handleOpen}
              label="Certificates row scrolling left"
            />
          </ScrollReveal>
          <ScrollReveal direction="right" delay={110}>
            <CertMarqueeRow
              items={ROW_BOTTOM}
              direction="reverse"
              paused={effectivePaused}
              onOpen={handleOpen}
              label="Certificates row scrolling right"
            />
          </ScrollReveal>
        </div>

        <ScrollReveal direction="up" delay={140}>
          <div className="cert-marquee-controls">
            <button
              type="button"
              className="cert-marquee-btn"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
            >
              {isPaused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
              <span>{isPaused ? 'Resume Auto-Scroll' : 'Pause Auto-Scroll'}</span>
            </button>
            <span className="cert-marquee-count">
              {CERTIFICATES_DATA.length} Certificates
            </span>
          </div>
        </ScrollReveal>
      </div>

      {activeIndex !== null && (
        <Suspense fallback={null}>
          <CertificateModal
            certificates={CERTIFICATES_DATA}
            activeIndex={activeIndex}
            onClose={handleClose}
            onNavigate={setActiveIndex}
          />
        </Suspense>
      )}
    </section>
  );
}

export default Certificates;

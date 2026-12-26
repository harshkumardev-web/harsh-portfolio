import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import '../styles/success-celebration.css';

const POPUP_VISIBLE_MS = 4500;
const POPUP_FADE_MS = 320;

const CONFETTI_PARTICLES = [
  { color: '#ec4899', dx: -148, dy: -112, rot: 260, w: 8, h: 5, delay: 0, dur: 1.85, circle: false },
  { color: '#8b5cf6', dx: -118, dy: -145, rot: -220, w: 7, h: 7, delay: 30, dur: 1.9, circle: true },
  { color: '#3b82f6', dx: -82, dy: -162, rot: 310, w: 9, h: 4, delay: 15, dur: 2.0, circle: false },
  { color: '#facc15', dx: -44, dy: -176, rot: -290, w: 6, h: 6, delay: 50, dur: 1.75, circle: true },
  { color: '#10b981', dx: 12, dy: -182, rot: 240, w: 8, h: 5, delay: 20, dur: 1.95, circle: false },
  { color: '#f472b6', dx: 56, dy: -170, rot: -340, w: 7, h: 7, delay: 40, dur: 1.85, circle: true },
  { color: '#06b6d4', dx: 96, dy: -152, rot: 280, w: 9, h: 4, delay: 10, dur: 2.05, circle: false },
  { color: '#a855f7', dx: 132, dy: -124, rot: -250, w: 7, h: 5, delay: 35, dur: 1.9, circle: false },
  { color: '#fb923c', dx: 162, dy: -88, rot: 330, w: 6, h: 6, delay: 25, dur: 1.8, circle: true },
  { color: '#ec4899', dx: -170, dy: -68, rot: -270, w: 7, h: 5, delay: 55, dur: 2.0, circle: false },
  { color: '#38bdf8', dx: -156, dy: -24, rot: 210, w: 6, h: 6, delay: 45, dur: 1.75, circle: true },
  { color: '#facc15', dx: -128, dy: -94, rot: 350, w: 8, h: 4, delay: 70, dur: 1.95, circle: false },
  { color: '#c084fc', dx: -68, dy: -118, rot: -180, w: 6, h: 6, delay: 60, dur: 1.8, circle: true },
  { color: '#22c55e', dx: 38, dy: -126, rot: 220, w: 8, h: 4, delay: 55, dur: 1.9, circle: false },
  { color: '#f43f5e', dx: 82, dy: -110, rot: -310, w: 7, h: 7, delay: 65, dur: 2.0, circle: true },
  { color: '#6366f1', dx: 124, dy: -74, rot: 270, w: 9, h: 4, delay: 50, dur: 1.85, circle: false },
  { color: '#fde047', dx: 168, dy: -32, rot: -230, w: 7, h: 5, delay: 75, dur: 1.8, circle: false },
  { color: '#06b6d4', dx: -140, dy: -128, rot: 290, w: 6, h: 6, delay: 80, dur: 2.1, circle: true },
  { color: '#ec4899', dx: -95, dy: -156, rot: -320, w: 8, h: 4, delay: 90, dur: 1.9, circle: false },
  { color: '#a855f7', dx: -20, dy: -142, rot: 260, w: 7, h: 5, delay: 85, dur: 1.95, circle: false },
  { color: '#3b82f6', dx: 26, dy: -154, rot: -240, w: 6, h: 6, delay: 95, dur: 2.05, circle: true },
  { color: '#f59e0b', dx: 74, dy: -140, rot: 300, w: 8, h: 4, delay: 70, dur: 1.85, circle: false },
  { color: '#14b8a6', dx: 112, dy: -102, rot: -280, w: 6, h: 6, delay: 100, dur: 2.0, circle: true },
  { color: '#d946ef', dx: 146, dy: -56, rot: 250, w: 8, h: 5, delay: 85, dur: 1.9, circle: false },
  { color: '#60a5fa', dx: -112, dy: -58, rot: -210, w: 6, h: 6, delay: 110, dur: 1.8, circle: true },
  { color: '#fb7185', dx: 106, dy: -46, rot: 230, w: 7, h: 5, delay: 105, dur: 1.85, circle: false },
];

function EnquirySuccessOverlay({ triggerKey, onDismiss }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!triggerKey) return undefined;
    setLeaving(false);

    const fadeTimer = setTimeout(() => {
      setLeaving(true);
    }, POPUP_VISIBLE_MS - POPUP_FADE_MS);

    const closeTimer = setTimeout(() => {
      onDismiss?.();
    }, POPUP_VISIBLE_MS);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(closeTimer);
    };
  }, [triggerKey, onDismiss]);

  if (!triggerKey) return null;

  const handleClose = () => {
    setLeaving(true);
    setTimeout(() => {
      onDismiss?.();
    }, POPUP_FADE_MS);
  };

  return (
    <div className="enquiry-celebration" aria-live="polite" aria-atomic="true">
      <div className="enquiry-celebration__confetti" aria-hidden="true">
        {CONFETTI_PARTICLES.map((p, idx) => (
          <span
            key={`${triggerKey}-${idx}`}
            className={`enquiry-confetti-piece ${p.circle ? 'enquiry-confetti-piece--circle' : ''}`}
            style={{
              '--c-color': p.color,
              '--c-dx': `${p.dx}px`,
              '--c-dy': `${p.dy}px`,
              '--c-rot': `${p.rot}deg`,
              '--c-w': `${p.w}px`,
              '--c-h': `${p.h}px`,
              '--c-delay': `${p.delay}ms`,
              '--c-dur': `${p.dur}s`,
            }}
          />
        ))}
      </div>

      <div
        className={`enquiry-popup ${leaving ? 'enquiry-popup--leaving' : ''}`}
        role="status"
      >
        <button
          type="button"
          className="enquiry-popup__close"
          onClick={handleClose}
          aria-label="Close thank you message"
        >
          <X size={15} aria-hidden="true" />
        </button>

        <div className="enquiry-popup__icon" aria-hidden="true">
          <CheckCircle2 size={26} />
        </div>

        <h3 className="enquiry-popup__title">Thank You for Reaching Out!</h3>
        <p className="enquiry-popup__body">
          Your enquiry has been received successfully. Thank you for your interest in working with me. I&apos;ll get back to you soon.
        </p>
        <p className="enquiry-popup__tagline">Let&apos;s Connect &amp; Build Something Great!</p>
        <p className="enquiry-popup__sign">&mdash; Harsh Kumar</p>
      </div>
    </div>
  );
}

export default EnquirySuccessOverlay;

import { useEffect, useRef, useState } from 'react';
import { Code2 } from 'lucide-react';
import FloatingTechCard from './FloatingTechCard';
import { HERO_DATA, PERSONAL_INFO } from '../data/personalData';

function DeveloperVisual() {
  const containerRef = useRef(null);
  const frameRef = useRef(null);
  const [imgError, setImgError] = useState(false);

  const showImage = Boolean(PERSONAL_INFO.profileImage) && !imgError;

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const element = containerRef.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    if (frameRef.current) cancelAnimationFrame(frameRef.current);

    frameRef.current = requestAnimationFrame(() => {
      element.style.setProperty('--px', x.toFixed(3));
      element.style.setProperty('--py', y.toFixed(3));
    });
  };

  const handlePointerLeave = () => {
    const element = containerRef.current;
    if (!element) return;

    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    element.style.setProperty('--px', '0');
    element.style.setProperty('--py', '0');
  };

  return (
    <div
      ref={containerRef}
      className="dev-visual"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Developer visual surrounded by HTML5, CSS3, JavaScript, and React.js floating cards"
    >
      <div className="dev-visual__stage">
        <div className="dev-visual__aura" aria-hidden="true" />

        <div className="dev-visual__orbit dev-visual__orbit--outer" aria-hidden="true">
          <span className="dev-visual__orbit-dot dev-visual__orbit-dot--a" />
          <span className="dev-visual__orbit-dot dev-visual__orbit-dot--b" />
        </div>

        <div className="dev-visual__orbit dev-visual__orbit--mid" aria-hidden="true">
          <span className="dev-visual__orbit-dot dev-visual__orbit-dot--c" />
        </div>

        <div className="dev-visual__frame-shell">
          <div className="dev-visual__frame-inner">
            {showImage ? (
              <img
                src={PERSONAL_INFO.profileImage}
                alt={PERSONAL_INFO.profileImageAlt}
                width="720"
                height="720"
                fetchPriority="high"
                decoding="async"
                className="dev-visual__photo"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="dev-placeholder">
                <div className="dev-placeholder__grid" aria-hidden="true" />
                <div className="dev-placeholder__avatar">
                  <span className="dev-placeholder__monogram">
                    {PERSONAL_INFO.brandInitials}
                  </span>
                  <span className="dev-placeholder__icon-badge" aria-hidden="true">
                    <Code2 size={15} />
                  </span>
                </div>
                <div className="dev-placeholder__caption">
                  <span className="dev-placeholder__title">
                    {HERO_DATA.placeholderTitle}
                  </span>
                  <span className="dev-placeholder__hint">
                    {HERO_DATA.placeholderHint}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="dev-visual__cards">
        {HERO_DATA.floatingTech.map((tech) => (
          <FloatingTechCard key={tech.id} tech={tech} />
        ))}
      </div>
    </div>
  );
}

export default DeveloperVisual;

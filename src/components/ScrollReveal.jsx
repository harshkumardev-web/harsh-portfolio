import { useEffect, useRef, useState } from 'react';

function ScrollReveal({ children, className = '', delay = 0, direction = 'up' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return undefined;
    }

    // Reveal items already above or inside the current viewport immediately
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.94) {
          setVisible(true);
          observer.unobserve(element);
        }
      },
      { threshold: 0, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const cappedDelay = Math.min(delay, 220);
  const dirClass =
    direction === 'left' || direction === 'right' || direction === 'zoom'
      ? `reveal--${direction}`
      : 'reveal--up';

  return (
    <div
      ref={ref}
      className={`reveal ${dirClass} ${visible ? 'reveal--visible' : ''} ${className}`.trim()}
      style={{ '--reveal-delay': `${cappedDelay}ms` }}
    >
      {children}
    </div>
  );
}

export default ScrollReveal;

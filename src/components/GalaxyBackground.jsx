import { useMemo } from 'react';

// Deterministic pseudo-random helper so star positions stay stable across renders.
function seededValue(seed) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

const STAR_COUNT = 46;

function GalaxyBackground() {
  const stars = useMemo(() => {
    return Array.from({ length: STAR_COUNT }, (_, index) => {
      const top = seededValue(index + 1) * 100;
      const left = seededValue(index + 101) * 100;
      const size = 1.2 + seededValue(index + 201) * 2.1;
      const duration = 2.8 + seededValue(index + 301) * 4.5;
      const delay = seededValue(index + 401) * 5;

      return {
        id: index,
        style: {
          top: `${top.toFixed(2)}%`,
          left: `${left.toFixed(2)}%`,
          width: `${size.toFixed(2)}px`,
          height: `${size.toFixed(2)}px`,
          animationDuration: `${duration.toFixed(2)}s`,
          animationDelay: `-${delay.toFixed(2)}s`,
        },
      };
    });
  }, []);

  return (
    <div className="galaxy-bg" aria-hidden="true">
      <div className="galaxy-nebula galaxy-nebula--one" />
      <div className="galaxy-nebula galaxy-nebula--two" />
      <div className="galaxy-nebula galaxy-nebula--three" />
      <div className="galaxy-grid" />
      <div className="galaxy-stars">
        {stars.map((star) => (
          <span key={star.id} className="galaxy-star" style={star.style} />
        ))}
      </div>
      <span className="galaxy-streak galaxy-streak--one" />
      <span className="galaxy-streak galaxy-streak--two" />
    </div>
  );
}

export default GalaxyBackground;

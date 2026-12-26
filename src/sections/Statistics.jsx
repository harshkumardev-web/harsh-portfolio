import { useEffect, useRef, useState } from 'react';
import { Briefcase, Flame, FolderKanban, Users } from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import { STATISTICS_DATA } from '../data/personalData';

const STAT_ICON_MAP = {
  briefcase: Briefcase,
  folder: FolderKanban,
  users: Users,
  flame: Flame,
};

function AnimatedStatValue({ numericValue, suffix = '', placeholder }) {
  const [displayValue, setDisplayValue] = useState(
    numericValue === null ? placeholder : `0${suffix}`
  );
  const ref = useRef(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (numericValue === null || numericValue === undefined) {
      setDisplayValue(placeholder);
      return undefined;
    }

    const element = ref.current;
    if (!element) return undefined;

    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplayValue(`${numericValue}${suffix}`);
      return undefined;
    }

    const runCountUp = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const duration = 1200;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * numericValue);
        setDisplayValue(`${current}${suffix}`);
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          runCountUp();
          observer.unobserve(element);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [numericValue, suffix, placeholder]);

  return (
    <span ref={ref} className="stat-card__value gradient-text">
      {displayValue}
    </span>
  );
}

function Statistics() {
  return (
    <section id="statistics" className="stats-section" aria-label="Statistics">
      <div className="container">
        <div className="stats-grid">
          {STATISTICS_DATA.map((stat, index) => {
            const Icon = STAT_ICON_MAP[stat.iconKey] || Briefcase;
            return (
              <ScrollReveal key={stat.id} delay={index * 70}>
                <article className="stat-card glass-card glass-card--interactive">
                  <div className="stat-card__icon" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <AnimatedStatValue
                    numericValue={stat.numericValue}
                    suffix={stat.suffix}
                    placeholder={stat.placeholder}
                  />
                  <h3 className="stat-card__label">{stat.label}</h3>
                  {stat.numericValue === null && (
                    <span className="stat-card__helper">{stat.helper}</span>
                  )}
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Statistics;

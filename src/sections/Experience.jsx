import { useState } from 'react';
import { Briefcase, Clock, Layers, MapPin } from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import { EXPERIENCE_DATA } from '../data/experienceData';

function ExperienceCard({ item }) {
  const [logoError, setLogoError] = useState(false);
  const showLogo = Boolean(item.logo) && !logoError;

  return (
    <article
      className="exp-compact-card glass-card"
      style={{
        '--exp-accent': item.accent || '#7c3aed',
        '--exp-accent-to': item.accentTo || '#a855f7',
      }}
      tabIndex={0}
    >
      {/* Top Row: Company Logo + Duration Badge */}
      <div className="exp-compact-card__top">
        <div className="exp-compact-card__logo-wrap">
          {showLogo ? (
            <img
              src={item.logo}
              alt={`${item.company} logo`}
              loading="lazy"
              decoding="async"
              className={`exp-compact-card__logo ${
                item.logoSquare ? 'exp-compact-card__logo--square' : ''
              }`.trim()}
              onError={() => setLogoError(true)}
            />
          ) : (
            <span className="exp-compact-card__logo-fallback">
              <Briefcase size={15} aria-hidden="true" />
              {item.company}
            </span>
          )}
        </div>

        <span className="exp-compact-card__duration">
          <Clock size={12} aria-hidden="true" />
          <span>{item.duration}</span>
        </span>
      </div>

      {/* Role, Company & Location */}
      <div className="exp-compact-card__head">
        <h3 className="exp-compact-card__role">{item.designation}</h3>
        <div className="exp-compact-card__meta">
          <span className="exp-compact-card__company">{item.company}</span>
          {item.location && (
            <span className="exp-compact-card__location">
              <MapPin size={12} aria-hidden="true" />
              {item.location}
            </span>
          )}
        </div>
        {item.fullAddress && (
          <p className="exp-compact-card__address">{item.fullAddress}</p>
        )}
      </div>

      {/* Overview */}
      {item.overview && (
        <p className="exp-compact-card__overview">{item.overview}</p>
      )}

      {/* Domains & Tech Stack pinned neatly at bottom */}
      <div className="exp-compact-card__footer">
        {item.projectDomains?.length > 0 && (
          <div className="exp-compact-card__group">
            <span className="exp-compact-card__label">
              <Layers size={11} aria-hidden="true" />
              {item.domainsLabel || 'Project Domains'}
            </span>
            <div className="exp-compact-card__tags">
              {item.projectDomains.map((domain) => (
                <span key={domain} className="exp-tag exp-tag--domain">
                  {domain}
                </span>
              ))}
            </div>
          </div>
        )}

        {item.techStack?.length > 0 && (
          <div className="exp-compact-card__group">
            <span className="exp-compact-card__label">Technologies &amp; Tools</span>
            <div className="exp-compact-card__tags" aria-label="Technologies used">
              {item.techStack.map((tech) => (
                <span key={tech} className="exp-tag exp-tag--tech">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

function Experience() {
  return (
    <section id="experience" className="section section--alt py-8 md:py-11" aria-label="Work experience">
      <div className="container">
        <ScrollReveal>
          <div className="flex flex-col items-center text-center mb-5 md:mb-6">
            <span className="section-eyebrow inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-2 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
              Career Journey
            </span>
            <h2 className="font-display text-[clamp(1.42rem,2.2vw,1.82rem)] font-bold leading-tight tracking-[-0.025em] gradient-text">
              Work Experience
            </h2>
            <span
              className="mt-1.5 h-[3px] w-14 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
          </div>
        </ScrollReveal>

        <div className="exp-compact-grid">
          {EXPERIENCE_DATA.map((item, index) => (
            <ScrollReveal
              key={item.id}
              direction={index % 2 === 0 ? 'left' : 'right'}
              delay={index * 100}
            >
              <ExperienceCard item={item} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Experience;

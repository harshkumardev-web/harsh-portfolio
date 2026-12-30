import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ChevronUp,
  GraduationCap,
  MapPin,
  School,
  Sparkles,
} from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import { ABOUT_DATA } from '../data/personalData';

const EDU_ICON_MAP = {
  graduation: GraduationCap,
  award: Award,
  school: School,
  book: BookOpen,
};

function About() {
  const [expandedId, setExpandedId] = useState(null);
  const { currentEducation, educationJourney } = ABOUT_DATA;

  const toggleItem = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="about"
      className="section section--alt py-8 md:py-11"
      aria-labelledby="about-heading"
    >
      <div className="container">
        {/* Main Heading */}
        <ScrollReveal>
          <div className="flex flex-col items-center text-center mb-5 md:mb-6">
            <h2
              id="about-heading"
              className="font-display text-[clamp(1.42rem,2.2vw,1.82rem)] font-bold leading-tight tracking-[-0.025em] gradient-text"
            >
              {ABOUT_DATA.heading}
            </h2>
            <span
              className="mt-1.5 h-[3px] w-14 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
          </div>
        </ScrollReveal>

        {/* Top Stacked Cards (Matching Reference Layout) */}
        <div className="about-v2-stack">
          <ScrollReveal direction="left">
            <article className="about-v2-card glass-card">
              <div className="about-v2-card__head">
                <span className="about-v2-card__icon" aria-hidden="true">
                  <Sparkles size={16} />
                </span>
                <h3 className="about-v2-card__title">{ABOUT_DATA.roleHeading}</h3>
              </div>
              <p className="about-v2-card__text">{ABOUT_DATA.summary}</p>
            </article>
          </ScrollReveal>

          <ScrollReveal direction="right" delay={90}>
            <article className="about-v2-card glass-card">
              <div className="about-v2-card__head">
                <span className="about-v2-card__icon" aria-hidden="true">
                  <GraduationCap size={17} />
                </span>
                <h3 className="about-v2-card__title">Education</h3>
              </div>

              <div className="about-v2-edu-highlight">
                <span className="about-v2-edu-dot" aria-hidden="true" />
                <div className="about-v2-edu-content">
                  <span className="about-v2-pill">{currentEducation.badge}</span>
                  <h4 className="about-v2-edu-degree">{currentEducation.degree}</h4>
                  <p className="about-v2-edu-inst">{currentEducation.institution}</p>
                  <p className="about-v2-edu-meta">
                    <span>{currentEducation.period}</span>
                    <span aria-hidden="true">•</span>
                    <span>{currentEducation.detail}</span>
                  </p>
                </div>
              </div>
            </article>
          </ScrollReveal>
        </div>

        {/* Education Journey Sub-Heading */}
        <ScrollReveal direction="zoom" delay={40}>
          <div className="flex flex-col items-center text-center mt-8 mb-5 md:mt-10 md:mb-7">
            <h3 className="font-display text-[clamp(1.26rem,2vw,1.62rem)] font-bold leading-tight tracking-[-0.02em] gradient-text">
              {ABOUT_DATA.journeyTitle}
            </h3>
            <span
              className="mt-1.5 h-[3px] w-12 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
          </div>
        </ScrollReveal>

        {/* Alternating Center Vertical Timeline (Single-Rail on Mobile) */}
        <div className="edu-timeline" role="list" aria-label="Education journey timeline">
          <div className="edu-timeline__line" aria-hidden="true" />

          {educationJourney.map((item, index) => {
            const Icon = EDU_ICON_MAP[item.iconKey] || GraduationCap;
            const sideClass = index % 2 === 0 ? 'edu-timeline__item--right' : 'edu-timeline__item--left';
            const isExpanded = expandedId === item.id;

            return (
              <div
                key={item.id}
                role="listitem"
                className={`edu-timeline__item ${sideClass}`}
              >
                <span
                  className={`edu-timeline__node ${isExpanded ? 'edu-timeline__node--active' : ''}`}
                  aria-hidden="true"
                />

                <ScrollReveal
                  direction={index % 2 === 0 ? 'right' : 'left'}
                  delay={(index % 4) * 65}
                  className="edu-timeline__reveal"
                >
                  <button
                    type="button"
                    className={`edu-card glass-card ${isExpanded ? 'edu-card--expanded' : ''}`}
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`edu-detail-${item.id}`}
                  >
                    <div className="edu-card__head">
                      <span className="edu-card__icon" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <div className="edu-card__titles">
                        <h4 className="edu-card__title">{item.degree}</h4>
                        <p className="edu-card__inst">{item.institution}</p>
                      </div>
                    </div>

                    <div className="edu-card__meta">
                      <span className="edu-card__meta-item">
                        <Calendar size={11} aria-hidden="true" />
                        <span>{item.period}</span>
                      </span>
                      <span className="edu-card__status">{item.status}</span>
                    </div>

                    <p className="edu-card__summary">{item.summary}</p>

                    {isExpanded && (
                      <div id={`edu-detail-${item.id}`} className="edu-card__details">
                        <div className="edu-card__detail-row">
                          <MapPin size={12} aria-hidden="true" />
                          <span>{item.fullInstitution}</span>
                        </div>
                        <ul className="edu-card__list">
                          {item.highlights.map((hl) => (
                            <li key={hl}>{hl}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <span className="edu-card__cue">
                      <span>{isExpanded ? 'Hide Details' : 'Click to view details'}</span>
                      {isExpanded ? (
                        <ChevronUp size={12} aria-hidden="true" />
                      ) : (
                        <ArrowRight size={12} aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </ScrollReveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default About;

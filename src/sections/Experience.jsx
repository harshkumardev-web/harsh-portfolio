import { useState } from 'react';
import {
  Briefcase,
  Clock,
  Info,
  Layers,
  MapPin,
} from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { EXPERIENCE_DATA } from '../data/experienceData';

function ExperienceCard({ item }) {
  const [logoError, setLogoError] = useState(false);
  const showLogo = Boolean(item.logo) && !logoError;

  return (
    <article className="timeline-item">
      <span className="timeline-item__dot" aria-hidden="true" />
      <div className="timeline-card glass-card glass-card--interactive">
        {/* Top Row: Company Logo + Duration Badge */}
        <div className="timeline-card__top">
          <div className="timeline-card__logo-box">
            {showLogo ? (
              <img
                src={item.logo}
                alt={`${item.company} logo`}
                loading="lazy"
                decoding="async"
                className={`timeline-card__logo ${item.logoSquare ? 'timeline-card__logo--square' : ''}`.trim()}
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="timeline-card__logo-fallback">
                <Briefcase size={18} aria-hidden="true" />
                {item.company}
              </span>
            )}
          </div>

          <span className="timeline-card__duration-badge">
            <Clock size={14} aria-hidden="true" />
            {item.duration || `${item.startDate} — ${item.endDate}`}
          </span>
        </div>

        {/* Heading & Location */}
        <div className="timeline-card__heading">
          <h3 className="timeline-card__role">{item.designation}</h3>
          <div className="timeline-card__meta">
            <span className="timeline-card__company">{item.company}</span>
            {item.location && (
              <span className="timeline-card__location">
                <MapPin size={14} aria-hidden="true" />
                {item.location}
              </span>
            )}
          </div>
          {item.fullAddress && (
            <p className="timeline-card__address">{item.fullAddress}</p>
          )}
        </div>

        {item.isPlaceholder && (
          <div className="timeline-card__note">
            <Info size={14} aria-hidden="true" />
            <span>
              Editable template — replace with your actual company and dates in src/data/experienceData.js.
            </span>
          </div>
        )}

        {/* Professional Overview */}
        {item.overview && (
          <p className="timeline-card__overview">{item.overview}</p>
        )}

        {/* Project Domains */}
        {item.projectDomains?.length > 0 && (
          <div className="timeline-card__group">
            <span className="timeline-card__group-label">
              <Layers size={13} aria-hidden="true" />
              {item.domainsLabel || 'Project Domains'}
            </span>
            <div className="timeline-card__domains">
              {item.projectDomains.map((domain) => (
                <span key={domain} className="domain-tag">
                  {domain}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Technologies & Tools */}
        {item.techStack?.length > 0 && (
          <div className="timeline-card__group">
            <span className="timeline-card__group-label">Technologies &amp; Tools</span>
            <div className="tech-tags" aria-label="Technologies used">
              {item.techStack.map((tech) => (
                <span key={tech} className="tech-tag">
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
    <section id="experience" className="section section--alt py-10 md:py-14" aria-label="Work experience">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Career Journey"
            title="Work Experience"
            subtitle="Hands-on frontend development experience building responsive business web applications, ERP systems, and admin dashboards."
          />
        </ScrollReveal>

        <div className="timeline">
          {EXPERIENCE_DATA.map((item, index) => (
            <ScrollReveal key={item.id} delay={index * 30}>
              <ExperienceCard item={item} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Experience;

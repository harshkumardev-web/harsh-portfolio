import { useState } from 'react';
import {
  ArrowRight,
  Atom,
  Building2,
  Check,
  ChevronDown,
  Factory,
  Globe,
  Layers,
  Layout,
  LayoutDashboard,
  Palette,
  RefreshCw,
  Rocket,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Warehouse,
  Wrench,
} from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import { CORE_SERVICES } from '../data/servicesData';

const SERVICE_ICON_MAP = {
  layout: Layout,
  atom: Atom,
  smartphone: Smartphone,
  globe: Globe,
  wrench: Wrench,
  factory: Factory,
  trending: TrendingUp,
  warehouse: Warehouse,
  building: Building2,
  layers: Layers,
  shoppingBag: ShoppingBag,
  refresh: RefreshCw,
  rocket: Rocket,
  dashboard: LayoutDashboard,
  palette: Palette,
};

function Services({ highlightedServiceId = '', onRequestQuote }) {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <section id="services" className="section section--alt py-8 md:py-11" aria-label="Services">
      <div className="container">
        <ScrollReveal>
          <div className="flex flex-col items-center text-center mb-5 md:mb-6">
            <span className="section-eyebrow inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-2 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
              Freelance Services
            </span>
            <h2 className="font-display text-[clamp(1.42rem,2.2vw,1.82rem)] font-bold leading-tight tracking-[-0.025em] gradient-text">
              Services
            </h2>
            <span
              className="mt-1.5 h-[3px] w-14 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
          </div>
        </ScrollReveal>

        <div className="svc-compact-grid">
          {CORE_SERVICES.map((service, index) => {
            const Icon = SERVICE_ICON_MAP[service.iconKey] || Layout;
            const isHighlighted = highlightedServiceId === service.id;
            const isExpanded = expandedId === service.id;
            return (
              <ScrollReveal
                key={service.id}
                delay={(index % 4) * 15}
                className={`service-card-wrap ${isExpanded ? 'svc-compact-wrap--expanded' : ''}`.trim()}
              >
                <article
                  id={`service-card-${service.id}`}
                  className={`svc-compact-card glass-card ${
                    isHighlighted ? 'service-card--highlighted' : ''
                  } ${isExpanded ? 'svc-compact-card--expanded' : ''}`}
                  style={{ '--svc-accent': service.accent || '#7c3aed' }}
                >
                  <div className="svc-compact-card__top">
                    <span className="svc-compact-card__icon" aria-hidden="true">
                      <Icon size={16} />
                    </span>
                    <div className="svc-compact-card__top-right">
                      {service.badge && (
                        <span className="svc-compact-card__badge">{service.badge}</span>
                      )}
                      <button
                        type="button"
                        className="svc-more-btn"
                        aria-expanded={isExpanded}
                        aria-controls={`service-details-${service.id}`}
                        onClick={() => setExpandedId(isExpanded ? null : service.id)}
                      >
                        <span>{isExpanded ? 'Less' : 'Details'}</span>
                        <ChevronDown
                          size={12}
                          className={`svc-more-btn__chev ${isExpanded ? 'svc-more-btn__chev--open' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  <h3 className="svc-compact-card__title">{service.title}</h3>
                  <p className="svc-compact-card__desc">{service.description}</p>

                  {/* Always shown on tablet/desktop; tap-to-expand on narrow phones to halve scroll height */}
                  <div
                    id={`service-details-${service.id}`}
                    className="svc-compact-card__extras"
                  >
                    {service.deliverables?.length > 0 && (
                      <ul className="svc-compact-card__list">
                        {service.deliverables.map((item) => (
                          <li key={item} className="svc-compact-card__li">
                            <Check size={11} className="svc-compact-card__check" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {service.tech?.length > 0 && (
                      <div className="svc-compact-card__tags">
                        {service.tech.map((t) => (
                          <span key={t} className="svc-compact-card__tag">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="svc-compact-card__actions">
                    <button
                      type="button"
                      className="svc-quote-btn"
                      onClick={() => onRequestQuote?.(service)}
                    >
                      <span>Get a Quote</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Services;

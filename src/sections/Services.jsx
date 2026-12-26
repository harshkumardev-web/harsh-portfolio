import {
  ArrowRight,
  Atom,
  Building2,
  Check,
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
import Button from '../components/Button';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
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
  return (
    <section id="services" className="section section--alt py-10 md:py-14" aria-label="Services">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Freelance Services"
            title="Services"
            subtitle="End-to-end frontend engineering, responsive business websites, WordPress builds, and ERP/CRM/IMS interfaces — request a custom quote tailored to your scope."
          />
        </ScrollReveal>

        <div className="services-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {CORE_SERVICES.map((service, index) => {
            const Icon = SERVICE_ICON_MAP[service.iconKey] || Layout;
            const isHighlighted = highlightedServiceId === service.id;
            return (
              <ScrollReveal
                key={service.id}
                delay={(index % 3) * 20}
                className="service-card-wrap"
              >
                <article
                  id={`service-card-${service.id}`}
                  className={`service-card glass-card glass-card--interactive flex flex-col h-full ${
                    isHighlighted ? 'service-card--highlighted' : ''
                  }`}
                >
                  <div className="service-card__top">
                    <div className="service-card__icon" aria-hidden="true">
                      <Icon size={19} />
                    </div>
                    {service.badge && (
                      <span className="service-card__badge">{service.badge}</span>
                    )}
                  </div>

                  <h3 className="service-card__title">{service.title}</h3>
                  <p className="service-card__desc">{service.description}</p>

                  {service.deliverables?.length > 0 && (
                    <ul className="mt-2.5 flex flex-col gap-1 text-[0.75rem] text-[var(--text-secondary)]">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-1.5 leading-snug">
                          <Check
                            size={13}
                            className="shrink-0 mt-0.5 text-[var(--accent-primary)]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {service.tech?.length > 0 && (
                    <div className="tech-tags mt-3">
                      {service.tech.map((t) => (
                        <span key={t} className="tech-tag">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-3">
                    <Button
                      variant="secondary"
                      size="xs"
                      iconRight={<ArrowRight size={13} />}
                      iconRightClass="btn__icon--arrow"
                      onClick={() => onRequestQuote?.(service)}
                    >
                      Get a Quote
                    </Button>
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

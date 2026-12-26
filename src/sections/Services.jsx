import {
  Atom,
  Factory,
  Globe,
  Layout,
  Smartphone,
  TrendingUp,
  Warehouse,
  Wrench,
} from 'lucide-react';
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
};

function Services({ highlightedServiceId = '' }) {
  return (
    <section id="services" className="section section--alt py-10 md:py-14" aria-label="Services">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="What I Offer"
            title="Services"
            subtitle="End-to-end frontend engineering and custom ERP/CRM web solutions focused on clean architecture, responsive design, and scalable business workflows."
          />
        </ScrollReveal>

        <div className="services-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {CORE_SERVICES.map((service, index) => {
            const Icon = SERVICE_ICON_MAP[service.iconKey] || Layout;
            const isHighlighted = highlightedServiceId === service.id;
            return (
              <ScrollReveal
                key={service.id}
                delay={(index % 4) * 20}
                className="service-card-wrap"
              >
                <article
                  id={`service-card-${service.id}`}
                  className={`service-card glass-card glass-card--interactive ${
                    isHighlighted ? 'service-card--highlighted' : ''
                  }`}
                >
                  <div className="service-card__top">
                    <div className="service-card__icon" aria-hidden="true">
                      <Icon size={24} />
                    </div>
                    {service.badge && (
                      <span className="service-card__badge">{service.badge}</span>
                    )}
                  </div>
                  <h3 className="service-card__title">{service.title}</h3>
                  <p className="service-card__desc">{service.description}</p>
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

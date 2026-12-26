import { lazy, Suspense } from 'react';
import {
  ArrowRight,
  Building2,
  Code2,
  RefreshCw,
  ShoppingBag,
  Smartphone,
  UserSquare2,
} from 'lucide-react';
import Button from '../components/Button';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { FREELANCE_PROJECTS } from '../data/projectsData';
import { FREELANCE_SERVICES } from '../data/servicesData';

const InteractiveShowcase = lazy(() => import('../components/InteractiveShowcase'));

const FREELANCE_ICON_MAP = {
  building: Building2,
  userSquare: UserSquare2,
  shoppingBag: ShoppingBag,
  smartphone: Smartphone,
  code: Code2,
  refresh: RefreshCw,
};

function Freelance({ onHireClick, onNotify }) {
  return (
    <section id="freelance" className="section py-10 md:py-14" aria-label="Freelance website development">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Independent Work"
            title="Freelance Website Development"
            subtitle="I also work as a freelance website developer, creating modern and responsive websites for businesses and individuals."
          />
        </ScrollReveal>

        <ScrollReveal delay={30}>
          <div className="freelance-showcase">
            <div className="freelance-services-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {FREELANCE_SERVICES.map((service) => {
                const Icon = FREELANCE_ICON_MAP[service.iconKey] || Code2;
                return (
                  <article
                    key={service.id}
                    className="freelance-service-card glass-card glass-card--interactive"
                  >
                    <div className="freelance-service-card__icon" aria-hidden="true">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="freelance-service-card__title">{service.title}</h3>
                      <p className="freelance-service-card__desc">{service.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="freelance-cta-banner">
              <div>
                <h3 className="freelance-cta-banner__title">
                  Have a website idea? Let&apos;s build it together.
                </h3>
                <p className="freelance-cta-banner__sub">
                  Responsive design, clean React code, and modern UI tailored to your goals.
                </p>
              </div>
              <Button
                variant="primary"
                href="#contact"
                iconRight={<ArrowRight size={17} />}
                iconRightClass="btn__icon--arrow"
                onClick={(event) => {
                  event.preventDefault();
                  onHireClick();
                }}
              >
                Hire Me
              </Button>
            </div>

            <Suspense
              fallback={
                <div
                  className="showcase-wrapper showcase-loading"
                  aria-live="polite"
                  aria-busy="true"
                >
                  Loading interactive showcase…
                </div>
              }
            >
              <InteractiveShowcase projects={FREELANCE_PROJECTS} onNotify={onNotify} />
            </Suspense>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default Freelance;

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
    <section id="freelance" className="section py-8 md:py-11" aria-label="Freelance website development">
      <div className="container">
        <ScrollReveal>
          <div className="flex flex-col items-center text-center mb-5 md:mb-6">
            <span className="section-eyebrow inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-2 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
              Independent Work
            </span>
            <h2 className="font-display text-[clamp(1.42rem,2.2vw,1.82rem)] font-bold leading-tight tracking-[-0.025em] gradient-text">
              Freelance Website Development
            </h2>
            <span
              className="mt-1.5 h-[3px] w-14 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
          </div>
        </ScrollReveal>

        <ScrollReveal delay={20}>
          <div className="freelance-showcase freelance-showcase--compact">
            <div className="freelance-services-grid freelance-services-compact">
              {FREELANCE_SERVICES.map((service) => {
                const Icon = FREELANCE_ICON_MAP[service.iconKey] || Code2;
                return (
                  <article
                    key={service.id}
                    className="freelance-mini-card glass-card"
                    style={{ '--fl-accent': service.accent || '#a855f7' }}
                    tabIndex={0}
                  >
                    <span className="freelance-mini-card__icon" aria-hidden="true">
                      <Icon size={16} />
                    </span>
                    <div className="freelance-mini-card__body">
                      <h3 className="freelance-mini-card__title">{service.title}</h3>
                      <p className="freelance-mini-card__desc">{service.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="freelance-cta-banner freelance-cta-compact">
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
                size="xs"
                href="#contact"
                iconRight={<ArrowRight size={14} />}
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

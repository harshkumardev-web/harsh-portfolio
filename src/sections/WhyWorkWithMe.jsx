import {
  Code2,
  Layers,
  Layout,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Target,
} from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import { WHY_WORK_WITH_ME } from '../data/servicesData';

const ICON_MAP = {
  smartphone: Smartphone,
  code: Code2,
  layout: Layout,
  layers: Layers,
  target: Target,
  message: MessageSquare,
  shield: ShieldCheck,
};

function WhyWorkWithMe() {
  return (
    <section id="why-me" className="section py-8 md:py-11" aria-label="Why work with me">
      <div className="container">
        <ScrollReveal>
          <div className="flex flex-col items-center text-center mb-5 md:mb-6">
            <span className="section-eyebrow inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-2 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
              Value Proposition
            </span>
            <h2 className="font-display text-[clamp(1.42rem,2.2vw,1.82rem)] font-bold leading-tight tracking-[-0.025em] gradient-text">
              Why Work With Me
            </h2>
            <span
              className="mt-1.5 h-[3px] w-14 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
            <p className="mt-2 max-w-[540px] text-[0.78rem] md:text-[0.83rem] leading-[1.45] text-[var(--text-secondary)]">
              Focused engineering standards, clear communication, and interfaces built for real usability — without bloated promises.
            </p>
          </div>
        </ScrollReveal>

        <div className="why-compact-grid">
          {WHY_WORK_WITH_ME.map((item, index) => {
            const Icon = ICON_MAP[item.iconKey] || Code2;
            const isLast = index === WHY_WORK_WITH_ME.length - 1;
            return (
              <ScrollReveal
                key={item.id}
                delay={(index % 4) * 15}
                className={`why-compact-wrap ${isLast ? 'why-compact-wrap--wide' : ''}`.trim()}
              >
                <article
                  className={`why-compact-card glass-card ${isLast ? 'why-compact-card--wide' : ''}`.trim()}
                  style={{ '--why-accent': item.accent || '#7c3aed' }}
                >
                  <div className="why-compact-card__icon" aria-hidden="true">
                    <Icon size={16} />
                  </div>
                  <div className="why-compact-card__body">
                    <h3 className="why-compact-card__title">{item.title}</h3>
                    <p className="why-compact-card__desc">{item.description}</p>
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

export default WhyWorkWithMe;

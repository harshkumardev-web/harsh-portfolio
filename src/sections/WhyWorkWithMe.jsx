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
import SectionHeading from '../components/SectionHeading';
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
    <section id="why-me" className="section py-10 md:py-14" aria-label="Why work with me">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Value Proposition"
            title="Why Work With Me"
            subtitle="Focused engineering standards, clear communication, and interfaces built for real usability — without bloated promises."
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {WHY_WORK_WITH_ME.map((item, index) => {
            const Icon = ICON_MAP[item.iconKey] || Code2;
            return (
              <ScrollReveal key={item.id} delay={(index % 4) * 20}>
                <article className="glass-card glass-card--interactive h-full rounded-[var(--radius-md)] p-4 flex flex-col gap-2">
                  <div className="w-9 h-9 rounded-[10px] grid place-items-center bg-[var(--bg-pill)] border border-[var(--border-glass)] text-[var(--accent-primary)]">
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-[0.94rem] font-semibold text-[var(--text-primary)] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[0.79rem] leading-[1.48] text-[var(--text-secondary)]">
                    {item.description}
                  </p>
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

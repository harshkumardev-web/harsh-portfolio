import {
  ClipboardList,
  Code2,
  MessageSquare,
  PenTool,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import { WORK_PROCESS_STEPS } from '../data/servicesData';

const STEP_ICON_MAP = {
  message: MessageSquare,
  clipboard: ClipboardList,
  pen: PenTool,
  code: Code2,
  shield: ShieldCheck,
  rocket: Rocket,
};

function WorkProcess() {
  return (
    <section id="process" className="section section--alt py-8 md:py-11" aria-label="Work process">
      <div className="container">
        <ScrollReveal>
          <div className="flex flex-col items-center text-center mb-5 md:mb-6">
            <span className="section-eyebrow inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-2 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
              Workflow
            </span>
            <h2 className="font-display text-[clamp(1.42rem,2.2vw,1.82rem)] font-bold leading-tight tracking-[-0.025em] gradient-text">
              Work Process
            </h2>
            <span
              className="mt-1.5 h-[3px] w-14 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
            <p className="mt-2 max-w-[520px] text-[0.78rem] md:text-[0.83rem] leading-[1.45] text-[var(--text-secondary)]">
              A clear, structured 6-step process from first conversation to production delivery.
            </p>
          </div>
        </ScrollReveal>

        <ol className="proc-compact-grid">
          {WORK_PROCESS_STEPS.map((item, index) => {
            const Icon = STEP_ICON_MAP[item.iconKey] || Code2;
            return (
              <li key={item.step} className="proc-compact-item">
                <ScrollReveal delay={(index % 3) * 15} className="h-full">
                  <article
                    className="proc-compact-card glass-card"
                    style={{ '--proc-accent': item.accent || '#7c3aed' }}
                  >
                    <div className="proc-compact-card__top">
                      <span className="proc-compact-card__icon" aria-hidden="true">
                        <Icon size={15} />
                      </span>
                      <span className="proc-compact-card__badge">Step {item.step}</span>
                    </div>

                    <h3 className="proc-compact-card__title">{item.title}</h3>
                    <p className="proc-compact-card__desc">{item.description}</p>

                    <span className="proc-compact-card__watermark" aria-hidden="true">
                      {item.step}
                    </span>
                  </article>
                </ScrollReveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default WorkProcess;

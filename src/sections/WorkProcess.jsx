import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { WORK_PROCESS_STEPS } from '../data/servicesData';

function WorkProcess() {
  return (
    <section id="process" className="section section--alt py-10 md:py-14" aria-label="Work process">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Workflow"
            title="Work Process"
            subtitle="A clear, structured 6-step process from first conversation to production delivery."
          />
        </ScrollReveal>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {WORK_PROCESS_STEPS.map((item, index) => (
            <ScrollReveal key={item.step} delay={(index % 3) * 20}>
              <li className="glass-card glass-card--interactive h-full rounded-[var(--radius-md)] p-4 flex flex-col gap-1.5">
                <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[var(--text-accent)] bg-[var(--bg-pill)] border border-[var(--border-glass)] rounded-full px-2.5 py-0.5 w-fit">
                  Step {item.step}
                </span>
                <h3 className="font-display text-[0.96rem] font-semibold text-[var(--text-primary)] mt-0.5">
                  {item.title}
                </h3>
                <p className="text-[0.8rem] leading-[1.5] text-[var(--text-secondary)]">
                  {item.description}
                </p>
              </li>
            </ScrollReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default WorkProcess;

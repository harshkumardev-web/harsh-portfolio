import { ArrowRight, Handshake } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import Button from '../components/Button';
import ScrollReveal from '../components/ScrollReveal';
import { PERSONAL_INFO } from '../data/personalData';

function Collaboration({ onStartProject }) {
  const rawPhone = String(PERSONAL_INFO.phone || '').replace(/\D/g, '');
  const waHref = rawPhone
    ? `https://wa.me/91${rawPhone}?text=${encodeURIComponent(
        "Hi Harsh, I'd like to discuss collaborating on a web project."
      )}`
    : '';

  return (
    <section
      id="collaboration"
      className="section py-10 md:py-14"
      aria-label="Project collaboration invitation"
    >
      <div className="container">
        <ScrollReveal>
          <div className="glass-card rounded-[var(--radius-lg)] p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 border border-[var(--border-bright)]">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-accent)] bg-[var(--bg-pill)] border border-[var(--border-glass)] rounded-full px-2.5 py-0.5 w-fit">
                <Handshake size={12} aria-hidden="true" />
                Open for Collaboration
              </span>
              <h2 className="font-display text-[clamp(1.3rem,2.3vw,1.75rem)] font-bold tracking-[-0.02em] text-[var(--text-primary)] leading-tight">
                Looking to build a website, React app, or business dashboard?
              </h2>
              <p className="text-[0.86rem] leading-[1.55] text-[var(--text-secondary)]">
                I don&apos;t publish fabricated testimonials or ratings. Reach out directly to discuss your goals, see relevant live work, and collaborate on a clean, reliable solution tailored to your project.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button
                variant="primary"
                size="sm"
                href="#contact"
                iconRight={<ArrowRight size={15} />}
                iconRightClass="btn__icon--arrow"
                onClick={(event) => {
                  if (onStartProject) {
                    event.preventDefault();
                    onStartProject();
                  }
                }}
              >
                Start a Project
              </Button>
              {waHref && (
                <Button
                  variant="secondary"
                  size="sm"
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  iconLeft={<FaWhatsapp size={15} />}
                >
                  Chat on WhatsApp
                </Button>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default Collaboration;

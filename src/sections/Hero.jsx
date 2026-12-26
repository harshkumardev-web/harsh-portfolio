import { ArrowRight, Download, MessageSquare } from 'lucide-react';
import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa6';
import Button from '../components/Button';
import DeveloperVisual from '../components/DeveloperVisual';
import { HERO_DATA, PERSONAL_INFO } from '../data/personalData';

const SOCIAL_ICON_MAP = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
};

function Hero({ onNotify, onNavigateSection }) {
  const handleSectionJump = (event, sectionId) => {
    event.preventDefault();
    if (onNavigateSection) {
      onNavigateSection(sectionId);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDownloadCv = () => {
    if (PERSONAL_INFO.resumePath) {
      const link = document.createElement('a');
      link.href = PERSONAL_INFO.resumePath;
      link.download = 'Harsh_Kumar_CV.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    onNotify('Add your CV PDF inside public/resume/ and set resumePath in src/data/personalData.js.');
  };

  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div className="container hero__inner">
        <div className="hero__content">
          <div className="hero__badge">
            <span className="hero__badge-dot" aria-hidden="true" />
            <span>{PERSONAL_INFO.availabilityText}</span>
          </div>

          <h1 className="hero__title">
            <span className="hero__greeting">{HERO_DATA.greeting}</span>
            <span className="hero__name gradient-text">{HERO_DATA.name}</span>
          </h1>

          <h2 className="hero__role">
            <span className="hero__role-marker" aria-hidden="true">
              &lt;/&gt;
            </span>
            <span>{HERO_DATA.role}</span>
          </h2>

          {HERO_DATA.roleTags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5 justify-center md:justify-start" aria-label="Specializations">
              {HERO_DATA.roleTags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-[var(--bg-pill)] border border-[var(--border-glass)] text-[var(--text-accent)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <p className="hero__description">{HERO_DATA.description}</p>

          <div className="hero__actions flex-wrap">
            <Button
              variant="primary"
              size="sm"
              href="#projects"
              onClick={(event) => handleSectionJump(event, 'projects')}
              iconRight={<ArrowRight size={15} />}
              iconRightClass="btn__icon--arrow"
            >
              {HERO_DATA.primaryCta}
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownloadCv}
              iconLeft={<Download size={15} />}
              className="btn--download"
            >
              {HERO_DATA.secondaryCta}
            </Button>

            <Button
              variant="secondary"
              size="sm"
              href="#contact"
              onClick={(event) => handleSectionJump(event, 'contact')}
              iconLeft={<MessageSquare size={14} />}
            >
              {HERO_DATA.tertiaryCta || "Let's Talk"}
            </Button>
          </div>

          <div className="flex items-center gap-2 mt-4 justify-center md:justify-start" aria-label="Social media profiles">
            {PERSONAL_INFO.socials.map((social) => {
              const Icon = SOCIAL_ICON_MAP[social.id] || FaGithub;
              return (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  title={social.label}
                  className="w-9 h-9 rounded-[10px] grid place-items-center bg-[var(--bg-glass)] border border-[var(--border-glass)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-bright)] transition-colors"
                >
                  <Icon size={16} aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        <DeveloperVisual />
      </div>

      <a
        href="#about"
        className="hero__scroll-cue"
        onClick={(event) => handleSectionJump(event, 'about')}
        aria-label="Scroll to about section"
      >
        <span className="hero__mouse" aria-hidden="true">
          <span className="hero__mouse-wheel" />
        </span>
        <span>Scroll</span>
      </a>
    </section>
  );
}

export default Hero;

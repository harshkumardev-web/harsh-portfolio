import { ArrowRight, Download } from 'lucide-react';
import Button from '../components/Button';
import DeveloperVisual from '../components/DeveloperVisual';
import { HERO_DATA, PERSONAL_INFO } from '../data/personalData';

function Hero({ onNotify }) {
  const handleExploreClick = (event) => {
    event.preventDefault();
    const target = document.getElementById('projects');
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

  const handleScrollCue = (event) => {
    event.preventDefault();
    const nextSection = document.getElementById('about');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    }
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

          <p className="hero__description">{HERO_DATA.description}</p>

          <div className="hero__actions">
            <Button
              variant="primary"
              href="#projects"
              onClick={handleExploreClick}
              iconRight={<ArrowRight size={17} />}
              iconRightClass="btn__icon--arrow"
            >
              {HERO_DATA.primaryCta}
            </Button>

            <Button
              variant="secondary"
              onClick={handleDownloadCv}
              iconLeft={<Download size={17} />}
              className="btn--download"
            >
              {HERO_DATA.secondaryCta}
            </Button>
          </div>
        </div>

        <DeveloperVisual />
      </div>

      <a
        href="#about"
        className="hero__scroll-cue"
        onClick={handleScrollCue}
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

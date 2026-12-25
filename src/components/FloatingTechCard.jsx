import { FaCss3Alt, FaHtml5, FaJs, FaReact } from 'react-icons/fa6';

const ICON_MAP = {
  html5: FaHtml5,
  css3: FaCss3Alt,
  javascript: FaJs,
  react: FaReact,
};

function FloatingTechCard({ tech }) {
  const Icon = ICON_MAP[tech.iconKey] || FaReact;

  return (
    <div className={`tech-card-anchor ${tech.positionClass}`}>
      <div
        className="tech-card glass-card"
        style={{
          '--tech-accent': tech.accent,
          '--tech-glow': tech.accentGlow,
          animationDelay: tech.floatDelay,
          animationDuration: tech.floatDuration,
        }}
      >
        <div
          className={`tech-card__icon tech-card__icon--${tech.iconKey}`}
          aria-hidden="true"
        >
          <Icon />
        </div>
        <div className="tech-card__body">
          <span className="tech-card__name">{tech.name}</span>
          <span className="tech-card__subtitle">{tech.subtitle}</span>
        </div>
      </div>
    </div>
  );
}

export default FloatingTechCard;

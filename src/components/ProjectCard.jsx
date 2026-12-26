import { useState } from 'react';
import {
  Boxes,
  Calculator,
  ExternalLink,
  Globe,
  Layers,
  LayoutDashboard,
  Monitor,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import Button from './Button';

const PROJECT_ICON_MAP = {
  sparkles: Sparkles,
  shopping: ShoppingBag,
  boxes: Boxes,
  calculator: Calculator,
  layout: LayoutDashboard,
  globe: Globe,
  monitor: Monitor,
  layers: Layers,
};

function ProjectCard({
  project,
  placeholderFolder = 'public/images/projects/',
  onPreviewImage,
  onNotify,
}) {
  const [imgError, setImgError] = useState(false);
  const Icon = PROJECT_ICON_MAP[project.iconKey] || Sparkles;
  const hasImage = Boolean(project.image) && !imgError;

  const handleLinkClick = (event, url, label) => {
    if (!url) {
      event.preventDefault();
      if (hasImage && onPreviewImage) {
        onPreviewImage(project);
        return;
      }
      onNotify(`${label} link for "${project.title}" is not added yet — update src/data/projectsData.js.`);
    }
  };

  return (
    <article
      className="project-card glass-card glass-card--interactive"
      style={{ '--proj-accent': project.accent || '#a855f7' }}
    >
      <div className="project-card__media">
        {hasImage ? (
          <img
            src={project.image}
            alt={`${project.title} screenshot`}
            width="960"
            height="440"
            loading="lazy"
            decoding="async"
            className="project-card__img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="project-card__placeholder">
            <div className="project-card__ph-icon" aria-hidden="true">
              <Icon size={24} />
            </div>
            <span className="project-card__ph-label">
              Screenshot: {placeholderFolder}
            </span>
          </div>
        )}
        {project.category && !hasImage && (
          <span className="project-card__badge">{project.category}</span>
        )}
      </div>

      <div className="project-card__body">
        <h3 className="project-card__title">{project.title}</h3>
        <p className="project-card__desc">{project.description}</p>

        <div className="tech-tags" aria-label="Technologies used">
          {project.techStack.map((tech) => (
            <span key={tech} className="tech-tag">
              {tech}
            </span>
          ))}
        </div>

        <div className="project-card__actions">
          <Button
            variant="primary"
            size="xs"
            href={project.liveUrl || '#projects'}
            target={project.liveUrl ? '_blank' : undefined}
            rel={project.liveUrl ? 'noopener noreferrer' : undefined}
            iconLeft={<ExternalLink size={14} />}
            onClick={(event) => handleLinkClick(event, project.liveUrl, 'Live Demo')}
          >
            Live Demo
          </Button>
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;

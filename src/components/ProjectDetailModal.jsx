import { useEffect } from 'react';
import { ExternalLink, Globe, X } from 'lucide-react';
import Button from './Button';

function ProjectDetailModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    document.body.classList.add('scroll-locked');

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('scroll-locked');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      onClick={onClose}
    >
      <div
        className="modal-dialog max-w-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3 id="project-detail-title" className="modal-title">
              {project.title}
            </h3>
            {project.techStack?.length > 0 && (
              <p className="modal-subtitle">{project.techStack.join(' · ')}</p>
            )}
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close project details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-5 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
          <div className="w-full aspect-[16/8.4] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-cert-mat)] flex items-center justify-center">
            {project.image ? (
              <img
                src={project.image}
                alt={`${project.title} screenshot`}
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[var(--text-muted)] text-xs font-mono">
                <Globe size={28} aria-hidden="true" />
                <span>{project.liveUrl ? 'Live website preview available' : 'Screenshot coming soon'}</span>
              </div>
            )}
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {project.description}
          </p>

          <div>
            <span className="block text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--text-muted)] mb-2">
              Technologies Used
            </span>
            <div className="tech-tags">
              {project.techStack.map((tech) => (
                <span key={tech} className="tech-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer flex-wrap gap-2">
          <span className="text-xs text-[var(--text-muted)]">
            Verified project details
          </span>
          <div className="flex items-center gap-2">
            {project.liveUrl && (
              <Button
                variant="primary"
                size="xs"
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                iconLeft={<ExternalLink size={13} />}
              >
                View Live Website
              </Button>
            )}
            <Button variant="secondary" size="xs" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectDetailModal;

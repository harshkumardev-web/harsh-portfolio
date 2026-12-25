import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

function CertificateModal({ certificates, activeIndex, onClose, onNavigate }) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < certificates.length;
  const certificate = isOpen ? certificates[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;

    document.body.classList.add('scroll-locked');

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onNavigate((activeIndex + 1) % certificates.length);
      if (event.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + certificates.length) % certificates.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('scroll-locked');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeIndex, certificates.length, onClose, onNavigate]);

  if (!isOpen || !certificate) return null;

  const handlePrev = () => {
    onNavigate((activeIndex - 1 + certificates.length) % certificates.length);
  };

  const handleNext = () => {
    onNavigate((activeIndex + 1) % certificates.length);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
      onClick={onClose}
    >
      <div className="modal-dialog" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="certificate-modal-title" className="modal-title">
              {certificate.title}
            </h3>
            <p className="modal-subtitle">
              {certificate.organization} · {certificate.date}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close certificate preview"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-stage">
          {certificates.length > 1 && (
            <button
              type="button"
              className="modal-nav-btn modal-nav-btn--prev"
              onClick={handlePrev}
              aria-label="Previous certificate"
            >
              <ChevronLeft size={20} />
            </button>
          )}

          <img
            src={certificate.image}
            alt={`${certificate.title} full size certificate`}
            className="modal-stage__img"
          />

          {certificates.length > 1 && (
            <button
              type="button"
              className="modal-nav-btn modal-nav-btn--next"
              onClick={handleNext}
              aria-label="Next certificate"
            >
              <ChevronRight size={20} />
            </button>
          )}
        </div>

        <div className="modal-footer">
          <span>{certificate.note}</span>
          <span>
            {activeIndex + 1} / {certificates.length}
          </span>
        </div>
      </div>
    </div>
  );
}

export default CertificateModal;

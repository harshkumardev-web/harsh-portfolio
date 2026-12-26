import { useState } from 'react';
import { Award, Building2, Calendar, Eye, Maximize2 } from 'lucide-react';
import Button from './Button';

function CertificateCard({ certificate, onView }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="cert-card glass-card glass-card--interactive">
      <div
        className="cert-card__media"
        role="button"
        tabIndex={0}
        onClick={() => onView(certificate)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onView(certificate);
          }
        }}
        aria-label={`Preview ${certificate.title} in full size`}
      >
        {!imgError ? (
          <>
            <img
              src={certificate.image}
              alt={`${certificate.title} certificate issued by ${certificate.organization}`}
              loading="lazy"
              decoding="async"
              className="cert-card__img"
              onError={() => setImgError(true)}
            />
            <div className="cert-card__overlay" aria-hidden="true">
              <span className="cert-card__overlay-pill">
                <Maximize2 size={14} />
                Preview
              </span>
            </div>
          </>
        ) : (
          <div className="cert-card__fallback">
            <Award size={32} />
            <span>Certificate image unavailable</span>
          </div>
        )}
      </div>

      <div className="cert-card__body">
        <h3 className="cert-card__title">{certificate.title}</h3>
        <div className="cert-card__meta">
          <span className="cert-card__meta-row">
            <Building2 size={14} className="cert-card__meta-icon" aria-hidden="true" />
            <span>{certificate.organization}</span>
          </span>
          <span className="cert-card__meta-row">
            <Calendar size={14} className="cert-card__meta-icon" aria-hidden="true" />
            <span>{certificate.date}</span>
          </span>
        </div>

        <Button
          variant="secondary"
          size="xs"
          className="cert-card__action"
          iconLeft={<Eye size={14} />}
          onClick={() => onView(certificate)}
        >
          View Certificate
        </Button>
      </div>
    </article>
  );
}

export default CertificateCard;

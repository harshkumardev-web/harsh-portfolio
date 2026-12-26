import { useState } from 'react';
import { PERSONAL_INFO } from '../data/personalData';

function BrandLogo({ size = 'header' }) {
  const [imgError, setImgError] = useState(false);
  const showLogo = Boolean(PERSONAL_INFO.logoImage) && !imgError;

  return (
    <span className={`brand-lockup brand-lockup--${size}`}>
      {showLogo ? (
        <img
          src={PERSONAL_INFO.logoImage}
          alt=""
          width={size === 'footer' ? 48 : 42}
          height={size === 'footer' ? 48 : 42}
          decoding="async"
          className="brand-lockup__emblem"
          aria-hidden="true"
          onError={() => setImgError(true)}
        />
      ) : (
        <span className="navbar__logo-mark" aria-hidden="true">
          {PERSONAL_INFO.brandInitials}
        </span>
      )}

      <span className="brand-lockup__text">
        <span className="brand-lockup__name">{PERSONAL_INFO.name}</span>
        <span className="brand-lockup__tagline">{PERSONAL_INFO.brandTagline}</span>
      </span>
    </span>
  );
}

export default BrandLogo;

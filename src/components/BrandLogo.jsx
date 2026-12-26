import { useState } from 'react';
import { PERSONAL_INFO } from '../data/personalData';

function BrandLogo() {
  const [imgError, setImgError] = useState(false);
  const showLogo = Boolean(PERSONAL_INFO.logoImage) && !imgError;

  return (
    <span
      className={`navbar__logo-mark ${showLogo ? 'navbar__logo-mark--img' : ''}`}
      aria-hidden="true"
    >
      {showLogo ? (
        <img
          src={PERSONAL_INFO.logoImage}
          alt=""
          width="40"
          height="40"
          decoding="async"
          className="navbar__logo-img"
          onError={() => setImgError(true)}
        />
      ) : (
        PERSONAL_INFO.brandInitials
      )}
    </span>
  );
}

export default BrandLogo;

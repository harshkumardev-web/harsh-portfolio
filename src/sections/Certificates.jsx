import { lazy, Suspense, useCallback, useState } from 'react';
import CertificateCard from '../components/CertificateCard';
import Gallery3DCarousel from '../components/Gallery3DCarousel';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { CERTIFICATES_DATA } from '../data/certificatesData';

const CertificateModal = lazy(() => import('../components/CertificateModal'));

function Certificates() {
  const [activeIndex, setActiveIndex] = useState(null);

  const handleOpen = useCallback((certificate) => {
    const idx = CERTIFICATES_DATA.findIndex((item) => item.id === certificate.id);
    if (idx !== -1) setActiveIndex(idx);
  }, []);

  const handleClose = useCallback(() => {
    setActiveIndex(null);
  }, []);

  return (
    <section id="certificates" className="section py-8 md:py-12" aria-label="Certificates and achievements">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Credentials"
            title="Certificates & Achievements"
            subtitle="Original certificates displayed uncropped from public/images/certificates/. Click any card to inspect it at full size."
          />
        </ScrollReveal>

        <ScrollReveal delay={20}>
          <Gallery3DCarousel
            items={CERTIFICATES_DATA}
            variant="certificates"
            ariaLabel="Certificates 3D gallery carousel"
            autoIntervalMs={4800}
            reverse
            renderItem={(certificate) => (
              <CertificateCard certificate={certificate} onView={handleOpen} />
            )}
          />
        </ScrollReveal>
      </div>

      {activeIndex !== null && (
        <Suspense fallback={null}>
          <CertificateModal
            certificates={CERTIFICATES_DATA}
            activeIndex={activeIndex}
            onClose={handleClose}
            onNavigate={setActiveIndex}
          />
        </Suspense>
      )}
    </section>
  );
}

export default Certificates;

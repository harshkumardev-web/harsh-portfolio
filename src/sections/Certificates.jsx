import { lazy, Suspense, useCallback, useState } from 'react';
import CertificateCard from '../components/CertificateCard';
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
    <section id="certificates" className="section py-10 md:py-14" aria-label="Certificates and achievements">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Credentials"
            title="Certificates & Achievements"
            subtitle="Original certificates displayed uncropped from public/images/certificates/. Click any card to inspect it at full size."
          />
        </ScrollReveal>

        <div className="certs-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CERTIFICATES_DATA.map((certificate, index) => (
            <ScrollReveal key={certificate.id} delay={(index % 3) * 25}>
              <CertificateCard certificate={certificate} onView={handleOpen} />
            </ScrollReveal>
          ))}
        </div>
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

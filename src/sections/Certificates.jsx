import { useCallback, useState } from 'react';
import CertificateCard from '../components/CertificateCard';
import CertificateModal from '../components/CertificateModal';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { CERTIFICATES_DATA } from '../data/certificatesData';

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
    <section id="certificates" className="section" aria-label="Certificates and achievements">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Credentials"
            title="Certificates & Achievements"
            subtitle="Original certificates displayed uncropped from public/images/certificates/. Click any card to inspect it at full size."
          />
        </ScrollReveal>

        <div className="certs-grid">
          {CERTIFICATES_DATA.map((certificate, index) => (
            <ScrollReveal key={certificate.id} delay={(index % 3) * 70}>
              <CertificateCard certificate={certificate} onView={handleOpen} />
            </ScrollReveal>
          ))}
        </div>
      </div>

      <CertificateModal
        certificates={CERTIFICATES_DATA}
        activeIndex={activeIndex}
        onClose={handleClose}
        onNavigate={setActiveIndex}
      />
    </section>
  );
}

export default Certificates;

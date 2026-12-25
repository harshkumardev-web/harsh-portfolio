function SectionHeading({ eyebrow, title, subtitle, align = 'center' }) {
  return (
    <div
      className={`section-heading ${align === 'left' ? 'section-heading--left' : ''}`}
    >
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
  );
}

export default SectionHeading;

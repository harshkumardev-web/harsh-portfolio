function SectionHeading({ eyebrow, title, subtitle, align = 'center' }) {
  return (
    <div
      className={`section-heading flex flex-col mb-5 md:mb-7 ${
        align === 'left'
          ? 'section-heading--left items-start text-left mx-0'
          : 'items-center text-center mx-auto max-w-2xl'
      }`}
    >
      {eyebrow && (
        <span className="section-eyebrow inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-2 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
          {eyebrow}
        </span>
      )}
      <h2 className="section-title font-display text-[clamp(1.45rem,2.6vw,2rem)] font-bold leading-[1.15] tracking-[-0.025em]">
        {title}
      </h2>
      {subtitle && (
        <p className="section-subtitle mt-1.5 text-[0.875rem] md:text-[0.925rem] leading-[1.55] max-w-[62ch]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default SectionHeading;

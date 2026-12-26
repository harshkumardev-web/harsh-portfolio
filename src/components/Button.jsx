function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  onClick,
  type = 'button',
  className = '',
  iconLeft,
  iconRight,
  iconRightClass = '',
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'xs' ? 'btn--xs' : size === 'sm' ? 'btn--sm' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {iconLeft && (
        <span className="btn__icon" aria-hidden="true">
          {iconLeft}
        </span>
      )}
      <span>{children}</span>
      {iconRight && (
        <span
          className={`btn__icon ${iconRightClass}`.trim()}
          aria-hidden="true"
        >
          {iconRight}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <a href={href} onClick={onClick} className={classes} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes} {...rest}>
      {content}
    </button>
  );
}

export default Button;

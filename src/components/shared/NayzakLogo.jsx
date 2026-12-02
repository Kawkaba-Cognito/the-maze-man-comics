import React from 'react';

/**
 * NayzakLogo — Block Blast! style glossy 4-cube emblem & arcade wordmark.
 */
export default function NayzakLogo({
  variant = 'compact',
  size = 38,
  showMascot = true,
  className = '',
  style = {},
}) {
  const cubes = (
    <span className="bb-logo-cubes" aria-hidden="true">
      <span className="bb-logo-cube" style={{ background: '#FF4A5B' }} />
      <span className="bb-logo-cube" style={{ background: '#FFD43B' }} />
      <span className="bb-logo-cube" style={{ background: '#22C8FF' }} />
      <span className="bb-logo-cube" style={{ background: '#2CE66B' }} />
    </span>
  );

  if (variant === 'emblem') {
    return (
      <div
        className={`bb-logo-lockup nayzak-logo-lockup--emblem ${className}`}
        style={{ display: 'inline-flex', alignItems: 'center', width: size, height: size, ...style }}
      >
        {cubes}
      </div>
    );
  }

  return (
    <div
      className={`bb-logo-lockup nayzak-logo-lockup--${variant} ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: variant === 'full' ? 12 : 9,
        userSelect: 'none',
        ...style,
      }}
      dir="ltr"
    >
      {showMascot && cubes}
      <span className="nayzak-brand-wordmark">
        <span
          className="bb-logo-word"
          style={variant === 'full' ? { fontSize: 22 } : undefined}
        >
          NAYZAK
        </span>
        <span className="bb-logo-sub">GAMES</span>
      </span>
    </div>
  );
}

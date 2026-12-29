import React from 'react';

interface BrandMarkProps {
  size?: number;
  showWordmark?: boolean;
  showTagline?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 32,
  showWordmark = true,
  showTagline = false,
}) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="var(--nb-primary)" />
      {/* Ascending band-step mark */}
      <rect x="8" y="21" width="5" height="7" rx="1.5" fill="var(--nb-primary-ink)" fillOpacity="0.65" />
      <rect x="15.5" y="15" width="5" height="13" rx="1.5" fill="var(--nb-primary-ink)" fillOpacity="0.85" />
      <rect x="23" y="8" width="5" height="20" rx="1.5" fill="var(--nb-primary-ink)" />
    </svg>
    {showWordmark && (
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span
          style={{
            fontWeight: 800,
            fontSize: size >= 36 ? '1.35rem' : '1.08rem',
            letterSpacing: '-0.025em',
            color: 'var(--nb-ink)',
          }}
        >
          Next<span style={{ color: 'var(--nb-primary)' }}>Band</span>
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 500,
              color: 'var(--nb-muted)',
              marginTop: 2,
            }}
          >
            Your Next IELTS Band Starts Here.
          </span>
        )}
      </div>
    )}
  </div>
);

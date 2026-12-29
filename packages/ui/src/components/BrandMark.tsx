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
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* 3 ascending emerald-teal bars matching the NextBand UI Kit */}
      <rect x="4" y="19" width="7.2" height="12" rx="3" fill="#4ADEB5" />
      <rect x="14.4" y="12.5" width="7.2" height="18.5" rx="3" fill="#1AB88F" />
      <rect x="24.8" y="5" width="7.2" height="26" rx="3" fill="#06846F" />
    </svg>
    {showWordmark && (
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.12 }}>
        <span
          style={{
            fontWeight: 800,
            fontSize: size >= 34 ? '1.3rem' : '1.12rem',
            letterSpacing: '-0.03em',
            color: 'var(--nb-ink)',
          }}
        >
          NextBand
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: '0.7rem',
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

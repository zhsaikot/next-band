import React from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div className="nb-segmented" role="group" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className="nb-segmented-btn"
          aria-pressed={opt.value === value}
          onClick={() => onChange(opt.value)}
        >
          {opt.icon}
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export interface BilingualBlockProps {
  en: string;
  bn?: string;
  showBn: boolean;
}

export const BilingualBlock: React.FC<BilingualBlockProps> = ({ en, bn, showBn }) => (
  <div className="nb-bilingual">
    <p>{en}</p>
    {showBn && bn && (
      <p className="nb-bilingual-bn nb-bn" lang="bn">
        {bn}
      </p>
    )}
  </div>
);

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="nb-empty">
    <div className="nb-empty-icon">{icon}</div>
    <h3>{title}</h3>
    <p style={{ maxWidth: 420, fontSize: '0.92rem' }}>{description}</p>
    {action && <div style={{ marginTop: 6 }}>{action}</div>}
  </div>
);

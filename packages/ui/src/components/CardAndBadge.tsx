import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: 'default' | 'muted' | 'hero';
}

export const Card: React.FC<CardProps> = ({
  tone = 'default',
  className = '',
  ...rest
}) => {
  const toneClass =
    tone === 'muted' ? 'nb-card-muted' : tone === 'hero' ? 'nb-card-hero' : '';
  return <div className={['nb-card', toneClass, className].filter(Boolean).join(' ')} {...rest} />;
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?:
    | 'neutral'
    | 'primary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'skill-listening'
    | 'skill-reading'
    | 'skill-writing'
    | 'skill-speaking';
}

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  className = '',
  ...rest
}) => (
  <span
    className={['nb-badge', `nb-badge-${tone}`, className].filter(Boolean).join(' ')}
    {...rest}
  />
);

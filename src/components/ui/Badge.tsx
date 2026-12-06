import type { ReactNode } from 'react';
import './Badge.css';

export type BadgeVariant = 'ok' | 'off' | 'warn' | 'amber' | 'neutral';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  withDot?: boolean;
  className?: string;
}

export function Badge({
  children,
  variant = 'neutral',
  withDot = false,
  className = '',
}: BadgeProps) {
  return (
    <span className={`sp-badge sp-badge--${variant} ${className}`.trim()}>
      {withDot && <span className="sp-badge__dot" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

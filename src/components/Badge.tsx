import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'danger' | 'neutral';
}

/**
 * Figma: px-12, rounded 8px, text 14px medium.
 * Danger variant: bg #f1baba, text #982020.
 */
export function Badge({ children, variant = 'neutral' }: BadgeProps) {
  const variants = {
    danger: 'bg-badge-danger-bg text-badge-danger-text',
    neutral: 'bg-tab-active text-primary',
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1.5 rounded-badge text-sm font-medium leading-[21px] tracking-[0.14px] ${variants[variant]}`}
    >
      {children}
    </span>
  );
}

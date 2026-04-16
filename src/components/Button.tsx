import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { layout, spacing } from '../tokens';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
}

export function Button({ children, variant = 'primary', className = '', ...rest }: ButtonProps) {
  const variantClass = variant === 'primary' ? 'btn-primary' : 'btn-secondary';

  return (
    <button
      className={`${variantClass} ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.tight,
        padding: `${layout.buttonPaddingY}px ${layout.buttonPaddingX}px`,
        borderRadius: 16,
        fontFamily: "'Hanken Grotesk', sans-serif",
        fontWeight: 500,
        fontSize: 14,
        lineHeight: '21px',
        letterSpacing: '0.14px',
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

import type { CSSProperties, ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  verticalCenter?: boolean;
  style?: CSSProperties;
}

export function Card({ children, className = '', verticalCenter, style }: CardProps) {
  return (
    <div
      className={`card ${className}`}
      style={{
        display: verticalCenter ? 'flex' : undefined,
        alignItems: verticalCenter ? 'center' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

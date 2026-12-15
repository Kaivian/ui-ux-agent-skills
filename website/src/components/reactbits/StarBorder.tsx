import type { ReactNode } from 'react';

interface StarBorderProps {
  className?: string;
  children: ReactNode;
}

export function StarBorder({ className = '', children }: StarBorderProps) {
  return (
    <div className={`star-border ${className}`.trim()}>
      <span className="star-border__glow star-border__glow--top" aria-hidden="true" />
      <span className="star-border__glow star-border__glow--bottom" aria-hidden="true" />
      {children}
    </div>
  );
}

import React from 'react';
import { cn } from '../../utils/cn';

export interface ResponsiveGridProps {
  columns?: 1 | 2 | 3 | 4;
  children: React.ReactNode;
  className?: string;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  columns = 3,
  children,
  className,
}) => {
  return (
    <div className={cn('tc-grid', `tc-grid--cols-${columns}`, className)}>
      {children}
    </div>
  );
};

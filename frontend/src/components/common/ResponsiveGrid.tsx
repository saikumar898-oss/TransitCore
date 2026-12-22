import React from 'react';
import { cn } from '../../utils/cn';
import { StaggerIndexContext } from '../visuals/stagger';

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
  const items = React.Children.toArray(children);
  return (
    <div className={cn('tc-grid', `tc-grid--cols-${columns}`, className)}>
      {items.map((child, index) => (
        <StaggerIndexContext.Provider key={(child as React.ReactElement)?.key ?? index} value={index}>
          {child}
        </StaggerIndexContext.Provider>
      ))}
    </div>
  );
};

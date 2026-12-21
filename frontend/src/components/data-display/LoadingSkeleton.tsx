import React from 'react';
import { cn } from '../../utils/cn';

export interface LoadingSkeletonProps {
  width?: string;
  height?: string;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  width = '100%',
  height = '16px',
  className,
}) => {
  return (
    <div
      className={cn('tc-skeleton tc-skeleton-pulse', className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
};
